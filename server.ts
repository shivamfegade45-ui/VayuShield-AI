import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildCopilotPrompt,
  buildHealthPlanPrompt,
  getFriendlyGeminiError,
  isValidHealthPlanStructure,
  validateCopilotPayload,
  validateHealthPlanPayload,
} from './src/utils/geminiPrompt';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is missing or unconfigured in server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err);
  return (
    raw.includes('503') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('high demand') ||
    raw.includes('429') ||
    raw.includes('RESOURCE_EXHAUSTED')
  );
}

async function generateWithResilience(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0],
) {
  const modelsToTry = [params.model, 'gemini-3.1-flash-lite'];
  let lastErr: unknown;

  for (let mIdx = 0; mIdx < modelsToTry.length; mIdx++) {
    const model = modelsToTry[mIdx];
    const maxAttempts = 2;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const nextConfig =
          model === 'gemini-3.1-flash-lite' && params.config?.thinkingConfig
            ? {
                ...params.config,
                thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
              }
            : params.config;
        return await ai.models.generateContent({
          ...params,
          model,
          config: nextConfig,
        });
      } catch (err) {
        lastErr = err;
        if (!isTransientError(err)) {
          throw err;
        }
        const delayMs = 500 * attempt;
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'VayuShield AI' });
  });

  app.post('/api/health-plan', async (req, res) => {
    try {
      const payload = validateHealthPlanPayload(req.body);
      if (!payload) {
        res.status(400).json({ error: 'Missing required city, AQI, or family profile context.' });
        return;
      }

      const ai = createGeminiClient();
      const { prompt, systemInstruction } = buildHealthPlanPrompt(payload);

      const pillarSchema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Short clear title for this protection pillar.' },
          recommendation: {
            type: Type.STRING,
            description: 'Concise 1-2 sentence primary medical/practical directive.',
          },
          actionSteps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Exactly 3 short, specific action bullet points.',
          },
          priority: {
            type: Type.STRING,
            description: 'Strictly one of: Essential, High, Recommended',
          },
        },
        required: ['title', 'recommendation', 'actionSteps', 'priority'],
      };

      const response = await generateWithResilience(ai, {
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: 'A calm, clear 1-line action summary tailored to the city AQI and profile.',
              },
              clinicalRationale: {
                type: Type.STRING,
                description: '2 concise sentences explaining why this AQI affects this specific profile.',
              },
              maskGuidance: pillarSchema,
              outdoorActivity: pillarSchema,
              indoorAirCare: pillarSchema,
              dietHydration: pillarSchema,
            },
            required: [
              'headline',
              'clinicalRationale',
              'maskGuidance',
              'outdoorActivity',
              'indoorAirCare',
              'dietHydration',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Empty response received from Gemini.');
      }

      const parsed: unknown = JSON.parse(rawText);
      if (!isValidHealthPlanStructure(parsed)) {
        throw new Error('Incomplete health plan structure received from Gemini.');
      }

      res.json({
        ...parsed,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const { status, message } = getFriendlyGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/copilot', async (req, res) => {
    try {
      const validated = validateCopilotPayload(req.body);
      if (!validated.ok) {
        res.status(400).json({ error: validated.error });
        return;
      }

      const ai = createGeminiClient();
      const { contents, systemInstruction } = buildCopilotPrompt(validated.data);

      const response = await generateWithResilience(ai, {
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        throw new Error('Empty response received from Gemini.');
      }

      res.json({
        reply,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      const { status, message } = getFriendlyGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    process.stdout.write(`VayuShield AI server running at http://localhost:${PORT}\n`);
  });
}

startServer();
