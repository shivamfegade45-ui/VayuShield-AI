# VayuShield AI — Urban Air Quality & Family Health Protection Assistant

**VayuShield AI** is a minimalist, clinical-grade web platform built for Indian urban households navigating winter smog, particulate spikes, and hazardous air quality. It combines live atmospheric telemetry from Open-Meteo, official India Central Pollution Control Board (CPCB) National Air Quality Index (NAQI) computation, 24-hour diurnal smog forecasting, low-cost indoor air purification guidance, and language-aware Gemini AI health guidance across **English**, **हिंदी (Hindi)**, and **मराठी (Marathi)**.

- **Live Shared App URL**: [https://ais-pre-hhbvky7gv5htfhoe7u3pz7-1046912528.asia-southeast1.run.app](https://ais-pre-hhbvky7gv5htfhoe7u3pz7-1046912528.asia-southeast1.run.app)
- **Development Preview URL**: [https://ais-dev-hhbvky7gv5htfhoe7u3pz7-1046912528.asia-southeast1.run.app](https://ais-dev-hhbvky7gv5htfhoe7u3pz7-1046912528.asia-southeast1.run.app)

---

## 1. Chosen Vertical

**Urban Health & Environmental Protection — Air Quality & Vulnerable Family Safety Assistant for Indian Cities.**

Indian metropolitan corridors face severe seasonal PM2.5 and PM10 episodes driven by winter boundary-layer temperature inversions, vehicular emissions, and regional biomass burning. Generic global AQI apps report raw numbers without accounting for India's CPCB breakpoints or clinical differences across household members (children under 12, pregnant women, seniors 60+, and asthma/COPD patients). VayuShield AI bridges environmental telemetry and personalized family preventive action in English, Hindi, and Marathi.

---

## 2. Approach and Logic

### A. Official Indian CPCB NAQI Computation (`src/utils/aqiLogic.ts`)
- Converts raw hourly and current pollutant concentrations (`PM2.5`, `PM10`, `NO₂`, `SO₂`, `O₃` in `µg/m³`) into sub-indices using India's 6-band linear interpolation formula across official CPCB breakpoints (`0–50` Good, `51–100` Satisfactory, `101–200` Moderate, `201–300` Poor, `301–400` Very Poor, `401–500` Severe).
- Selects the maximum pollutant sub-index (`max(I_p)`) as the headline Indian NAQI and identifies the dominant driver pollutant (`PM2.5`, `PM10`, `NO₂`, `SO₂`, or `O₃`).
- Benchmarks every pollutant simultaneously against stricter **WHO 2021 24-hour guidelines** and **India CPCB NAAQS limits**, labeling each as `Within WHO`, `Above WHO`, `Exceeds CPCB`, or `Critical`.

### B. Live Open-Meteo Telemetry Pipeline & Deterministic Fallback (`src/services/openMeteo.ts`)
- Fetches real-time particulate/gaseous readings and 24-hour hourly projections in IST (`Asia/Kolkata`) from the keyless Open-Meteo Air Quality API, paired in parallel (`Promise.allSettled`) with Open-Meteo Weather telemetry (temperature, relative humidity, wind speed).
- Supports dynamic search across any Indian town or city via the Open-Meteo Geocoding API (prioritizing `country_code === 'IN'` and deduplicating results).
- **Graceful Fallback**: If the external telemetry endpoint times out (`7s` AbortController guard), returns non-200 status, or emits incomplete particulate fields, the dashboard automatically switches to verified baseline Indian city presets (`Delhi`, `Mumbai`, `Pune`, `Bengaluru`, `Kolkata`, `Lucknow`, `Ahmedabad`), surfaces an explicit fallback status badge, and keeps all forecasting and AI workflows operational.
- **Simulation Mode**: Includes a `Custom AQI Test` slider (`10–500`) and quick-severity presets (`Good`, `Moderate`, `Poor`, `Severe`) that scale pollutant concentrations proportionally via pollutant-specific power-law exponents for demonstration and emergency testing.

### C. Context-Aware Gemini AI Prompt Engineering & Security (`src/utils/geminiPrompt.ts`, `server.ts`)
- All Gemini calls run strictly **server-side** through Express proxy routes (`/api/health-plan` and `/api/copilot`) using `@google/genai` (`gemini-4-hydrogen` with resilient retry and `gemini-3.1-flash-lite` fallback on transient 429/503 spikes).
- **Structured Health Plan**: Generates a 4-pillar structured JSON action plan (`maskGuidance`, `outdoorActivity`, `indoorAirCare`, `dietHydration`) tailored to city AQI, dominant pollutant, vulnerable family profile, midday safest outdoor window, and active UI language.
- **Prompt Security & Sanitization**: Strips ASCII control bytes, neutralizes role-spoof headers and XML delimiter tags, enforces strict `500`-character message bounds and bounded 6-turn history, isolates user questions in explicit prompt delimiters, and validates both request payloads and returned Gemini JSON structures before rendering.

### D. Multilingual Localization Architecture (`src/i18n/translations.ts`)
- Complete UI, AQI band descriptions, pollutant impacts, commute/school checklists, household air purification tips, NASA indoor plant cards, and authentication screens are translated natively into **English (`en`)**, **Hindi (`hi`)**, and **Marathi (`mr`)** using Devanagari script while keeping numerical metrics and scientific units (`µg/m³`, `N95`, `AQI`) clean.
- Selected language is persisted in `localStorage` (`vayushield_lang_v1`), synced to `<html lang="...">`, and passed to Gemini API endpoints so AI plans and Copilot answers generate natively in the chosen language.

---

## 3. How the Solution Works

### System Architecture & Data Flow

```mermaid
flowchart LR
    User["Family / User (EN / हिंदी / मराठी)"] --> UI["React + Tailwind Dashboard<br/>(ErrorBoundary + Staggered Motion)"]
    UI -->|City / Search Query| Geo["Open-Meteo Geocoding API"]
    UI -->|Coordinates| AQ["Open-Meteo Air Quality & Weather APIs"]
    AQ -->|Raw PM2.5, PM10, NO2, SO2, O3| NAQI["CPCB NAQI Engine & 24h Forecast<br/>(aqiLogic.ts)"]
    AQ -.->|Timeout / Offline Fallback| Presets["Indian City Baseline Presets<br/>(indianCities.ts)"]
    Presets --> NAQI
    NAQI -->|Active AQI, Safest Window, Profile| UI
    UI -->|POST /api/health-plan & /api/copilot| Server["Express API Server (server.ts)<br/>Sanitizer + Validator (geminiPrompt.ts)"]
    Server -->|GEMINI_API_KEY via process.env| Gemini["Gemini AI (gemini-4-hydrogen)"]
    Gemini -->|Structured JSON / Clinical Prose| Server --> UI
    UI <-->|Persisted Profile, Checklists, Auth| Storage["Browser localStorage"]
```

### Step-by-Step Workflow
1. **City & Vulnerable Group Selection**: User selects a major Indian city, searches any Indian locality via Open-Meteo Geocoding, or switches to `Custom AQI Test`, then chooses one of 6 vulnerable family profiles (`Asthma / COPD`, `Child <12`, `Senior 60+`, `Pregnant Woman`, `Outdoor Athlete`, `Healthy Adult`).
2. **Live Ingestion & NAQI Scoring**: `openMeteo.ts` fetches current and 24-hour hourly pollutants, computes CPCB sub-indices, identifies the dominant pollutant, and evaluates emergency threshold (`AQI > 300`).
3. **Diurnal Forecast & Safest Window Detection**: Scans hourly projections to detect the lowest-AQI 4-hour daylight window (`9 AM – 6 PM`) vs. morning/evening smog inversion peak hours.
4. **AI Synthesis & Domestic Guidance**: Server-side Gemini endpoints synthesize a 4-pillar daily action plan and interactive Copilot Q&A in the user's selected language, paired with an interactive **Low-Cost Home Air Purification Guide** (dynamic window ventilation timer + 5 zero-cost household actions + 4 NASA-studied indoor plants) and **Commute & School Readiness** checklist.

---

## 4. Assumptions Made

1. **CPCB Breakpoint & Short-Term Equivalency**: Instantaneous/hourly Open-Meteo `PM2.5`, `PM10`, `NO₂`, `SO₂`, and `O₃` readings are mapped directly against 24-hour India CPCB NAQI concentration breakpoints for responsive real-time risk signaling (consistent with standard real-time consumer AQI reporting).
2. **Zero-Friction Client Authentication**: User sign-up, login preferences, and 1-click Guest Demo Mode persist in browser `localStorage` with salted hashing so judges and families can test personalized defaults immediately without external database provisioning; this is intentionally designed for client demo convenience rather than multi-device enterprise SSO.
3. **Resilient Offline / API Degradation**: When Open-Meteo is unreachable or returns partial fields, deterministic Indian city winter-smog baselines and diurnal curves ensure uninterrupted usability, clearly marked via the UI status badge.
4. **Clinical Disclaimer**: Generated health plans, dietary tips, and Ask VayuShield responses provide preventive public-health guidance grounded in WHO/CPCB standards and supplement—never replace—licensed medical advice or emergency respiratory care.
5. **Key Security Boundary**: `GEMINI_API_KEY` is read exclusively from server-side `process.env` inside `server.ts` and is never exposed in client bundles or browser storage.

---

## 5. Security & Accessibility Practices

### Security Architecture (`src/utils/security.ts`, `index.html`, `server.ts`)
- **Zero-Trust Input Sanitization**: `sanitizeTextInput` strips `<script>`/`<style>` blocks, HTML tags, ASCII control characters, and role-spoof prompt patterns while enforcing centralized bounds (`INPUT_LIMITS` in `src/constants/config.ts`). `validateCityQuery` filters geocoding queries before URL construction.
- **External Request Validation**: `isSafeHttpsUrl` enforces HTTPS-only transport, blocks private/loopback/link-local hostnames, and restricts external telemetry calls strictly to allowlisted Open-Meteo domains (`API_CONFIG.allowedExternalHosts`), paired with coordinate range validation (`isSafeCoordinate`).
- **Guarded Persistence**: `safeJsonParse` paired with `isBooleanRecord` and account/session runtime type guards prevents malformed storage entries and rejects prototype-pollution keys (`__proto__`, `constructor`, `prototype`).
- **Server-Side Secret Isolation & CSP**: `GEMINI_API_KEY` is consumed solely in `server.ts` via `process.env`; `.env*` secrets are excluded in `.gitignore`. `index.html` applies strict `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin` headers.

### Accessibility (WCAG AA)
- **Keyboard & Focus Navigation**: Includes a skip-to-content link (`#main-content`), explicit `focus-visible` teal rings (`#0D9488`) on every button, preset pill, `<input>`, `<select>`, and checkbox, plus `Escape` key dismissal on modals.
- **Screen-Reader Semantics & Live Updates**: Every control has explicit `aria-label` or bound `<label>`, stateful tabs/toggles expose `aria-selected` / `aria-pressed` / `aria-expanded`, and dynamic telemetry/AI panels announce updates via `aria-live="polite"` and `aria-busy`.
- **Motion & Contrast**: Uses high-contrast slate typography (`#0F172A` / `#475569` on `#F8FAFC` and `#FFFFFF`) and honors `prefers-reduced-motion` across count-ups and staggered transitions.

---

## 6. Testing & Setup Instructions

### Tech Stack
- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons
- **Backend Proxy**: Node.js, Express 4, `@google/genai` SDK (`gemini-4-hydrogen` + resilient fallback)
- **External Data**: Open-Meteo Air Quality API, Open-Meteo Weather Forecast API, Open-Meteo Geocoding API
- **Testing & Quality**: Vitest, Testing Library (`@testing-library/react`), `jsdom`, ESLint (`@typescript-eslint/no-explicit-any`, `no-unused-vars`), Prettier, GitHub Actions (Node 20)

### Local Setup, Verification & CI Commands
```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (copy .env.example to .env and add GEMINI_API_KEY)
cp .env.example .env

# 3. Start local full-stack development server (http://localhost:3000)
npm run dev

# 4. Run strict TypeScript check, ESLint, Vitest unit/hook suite, and production build
npx tsc --noEmit
npm run lint
npm test
npm run build
```

All pull requests and pushes to `main` automatically run strict TypeScript checking (`npx tsc --noEmit`), full deterministic Vitest tests (`npm test`), and the Vite production bundle (`npm run build`) on Node.js 20 via `.github/workflows/ci.yml`.

