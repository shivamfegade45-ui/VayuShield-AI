import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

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

function extractCleanErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const jsonStart = raw.indexOf('{');
    if (jsonStart !== -1) {
      const parsed = JSON.parse(raw.slice(jsonStart));
      if (parsed?.error?.message) {
        return String(parsed.error.message);
      }
    }
  } catch {
    // fall through to raw string
  }
  return raw;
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
    const maxAttempts = mIdx === 0 ? 2 : 2;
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

function getFriendlyGeminiError(err: unknown): { status: number; message: string } {
  const raw = extractCleanErrorMessage(err);
  if (raw.includes('GEMINI_API_KEY is missing')) {
    return {
      status: 500,
      message: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API key permission denied or invalid. Check your key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  if (raw.includes('high demand') || raw.includes('UNAVAILABLE') || raw.includes('503')) {
    return {
      status: 503,
      message: 'Gemini AI is experiencing a brief demand spike. Please click Retry in a few seconds.',
    };
  }
  return {
    status: 500,
    message: `Unable to reach Gemini medical guidance engine: ${raw}`,
  };
}

function getLanguageInstruction(language: unknown): {
  name: string;
  directive: string;
} {
  if (language === 'hi') {
    return {
      name: 'Hindi (हिंदी)',
      directive:
        'Respond ENTIRELY in natural, clear, empathetic Hindi using Devanagari script (हिंदी). Keep standard scientific abbreviations like AQI, PM2.5, PM10, N95, N99, HEPA, and µg/m³ readable as-is, and tailor household examples for Indian families (e.g., तुलसी-अदरक, भाप, गीला पोंछा, खिड़की सील करना).',
    };
  }
  if (language === 'mr') {
    return {
      name: 'Marathi (मराठी)',
      directive:
        'Respond ENTIRELY in natural, clear, empathetic Marathi using Devanagari script (मराठी). Keep standard scientific abbreviations like AQI, PM2.5, PM10, N95, N99, HEPA, and µg/m³ readable as-is, and tailor household examples for Indian families (e.g., तुळस-आले, वाफ घेणे, ओला पुसारा, खिडक्या बंद करणे).',
    };
  }
  return {
    name: 'English',
    directive:
      'Respond in clear, empathetic English tailored to Indian urban conditions and household staples.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'VayuShield AI' });
  });

  app.post('/api/health-plan', async (req, res) => {
    try {
      const {
        cityName,
        aqi,
        categoryName,
        dominantPollutant,
        pm25,
        pm10,
        profileLabel,
        clinicalFocus,
        safestWindowLabel,
        language,
      } = req.body ?? {};

      if (!cityName || typeof aqi !== 'number' || !profileLabel) {
        res.status(400).json({ error: 'Missing required city, AQI, or family profile context.' });
        return;
      }

      const ai = createGeminiClient();
      const langSpec = getLanguageInstruction(language);

      const prompt = [
        `Generate a practical, medically-grounded daily air quality protection plan for an Indian household.`,
        `Output Language: ${langSpec.name}`,
        `City: ${cityName}`,
        `Current AQI (Indian NAQI): ${aqi} (${categoryName || 'Unknown'})`,
        `Dominant Pollutant: ${dominantPollutant || 'PM2.5'} (PM2.5: ${pm25 ?? 'N/A'} µg/m³, PM10: ${pm10 ?? 'N/A'} µg/m³)`,
        `Vulnerable Family Profile: ${profileLabel}`,
        `Clinical Focus: ${clinicalFocus || 'General respiratory protection'}`,
        `Safest Outdoor Window today: ${safestWindowLabel || '1:00 PM – 4:00 PM'}`,
        `Tailor every single recommendation specifically to Indian urban conditions (winter smog, traffic corridors, Indian household ventilation, accessible Indian dietary staples like turmeric/ginger/amla/tulsi/jaggery where clinically supportive for hydration and antioxidant support, and realistic N95/N99 respirator standards).`,
        langSpec.directive,
        `IMPORTANT: Keep JSON property keys in English as defined in the schema, and keep the "priority" field strictly one of the English enum strings "Essential", "High", or "Recommended". Write all human-facing text values (headline, clinicalRationale, title, recommendation, actionSteps) natively in ${langSpec.name}.`,
      ].join('\n');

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
          systemInstruction:
            `You are VayuShield AI, a clinical public-health air quality specialist for Indian cities. Provide accurate, calm, empathetic, evidence-based protection guidance tailored to Indian NAQI levels and vulnerable family groups. Never invent fake statistics. ${langSpec.directive}`,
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

      const parsed = JSON.parse(rawText);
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
      const { message, history, context, language } = req.body ?? {};
      if (!message || typeof message !== 'string') {
        res.status(400).json({ error: 'Please enter a question for VayuShield AI.' });
        return;
      }

      const ai = createGeminiClient();
      const langSpec = getLanguageInstruction(language);

      const contextLine = context
        ? `Active User Context — City: ${context.cityName}, AQI: ${context.aqi} (${context.categoryName}), PM2.5: ${context.pm25} µg/m³, PM10: ${context.pm10} µg/m³, Family Profile: ${context.profileLabel}, Safest Window: ${context.safestWindowLabel}.`
        : 'Active User Context — Indian urban winter air quality advisory.';

      const recentHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map((m: { role?: string; content?: string }) =>
              `${m.role === 'user' ? 'User' : 'VayuShield'}: ${m.content ?? ''}`,
            )
            .join('\n')
        : '';

      const fullPrompt = [
        `Preferred Response Language: ${langSpec.name}`,
        contextLine,
        recentHistory ? `Recent Conversation:\n${recentHistory}` : '',
        `Current Question: ${message}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await generateWithResilience(ai, {
        model: 'gemini-4-hydrogen',
        contents: fullPrompt,
        config: {
          systemInstruction:
            `You are "Ask VayuShield", an empathetic, medically-grounded air quality health copilot for Indian families dealing with winter smog and urban air pollution. Give direct, practical, reassuring answers grounded in WHO/CPCB air quality science and Indian daily life (morning walks, school buses, windows, HEPA purifiers, indoor plants reality-check, saline rinses, N95/N99 masks). Use clean plain prose with short bullet points (using "-" dashes) when listing steps, max ~150 words unless deeper medical nuance is needed. Include a brief reminder to seek urgent care if experiencing wheezing, chest tightness, or persistent breathlessness when AQI is severe. ${langSpec.directive}`,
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
    console.log(`VayuShield AI server running at http://localhost:${PORT}`);
  });
}

startServer();
