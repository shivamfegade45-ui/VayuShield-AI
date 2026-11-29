/** @module constants/config — Centralized endpoints, CPCB breakpoints, validation limits, and city presets. */
import type { CityPreset, FamilyProfile, PollutantBase } from '../types/vayu';

/**
 * External Open-Meteo and internal Express proxy endpoint URLs.
 */
export const API_CONFIG = {
  openMeteoAirQualityUrl: 'https://air-quality-api.open-meteo.com/v1/air-quality',
  openMeteoWeatherUrl: 'https://api.open-meteo.com/v1/forecast',
  openMeteoGeocodingUrl: 'https://geocoding-api.open-meteo.com/v1/search',
  allowedExternalHosts: [
    'air-quality-api.open-meteo.com',
    'api.open-meteo.com',
    'geocoding-api.open-meteo.com',
  ] as readonly string[],
  healthPlanEndpoint: '/api/health-plan',
  copilotEndpoint: '/api/copilot',
  liveTelemetryTimeoutMs: 7000,
  healthPlanDebounceMs: 550,
  citySearchDebounceMs: 300,
  timezone: 'Asia/Kolkata',
} as const;

/**
 * Strict input bounds and payload validation limits enforced across UI and server.
 */
export const INPUT_LIMITS = {
  maxCitySearchLength: 80,
  minCitySearchLength: 2,
  maxGeocodingResults: 6,
  maxCopilotMessageLength: 500,
  maxHistoryItemLength: 600,
  maxHistoryTurns: 6,
  maxContextFieldLength: 100,
  maxNameLength: 80,
  maxEmailLength: 120,
  maxPasswordLength: 128,
} as const;

/**
 * Browser `localStorage` persistence keys used across preferences, checklists, and auth.
 */
export const STORAGE_KEYS = {
  theme: 'vayushield_theme_v1',
  language: 'vayushield_lang_v1',
  checklist: 'vayushield_checklist_v1',
  homeGuide: 'vayushield_home_guide_v1',
  authUsers: 'vayushield_users_v1',
  authSession: 'vayushield_session_v1',
} as const;

/**
 * Indian National Air Quality Index (NAQI) boundary constants and simulation bounds.
 */
export const AQI_THRESHOLDS = {
  min: 0,
  max: 500,
  sliderMin: 10,
  goodMax: 50,
  satisfactoryMax: 100,
  moderateMax: 200,
  poorMax: 300,
  veryPoorMax: 400,
  emergencyTrigger: 300,
  severeTrigger: 400,
  defaultDelhiAqi: 368,
} as const;

/** WHO 2021 24-hour / short-term air quality guideline thresholds (µg/m³). */
export const WHO_24H_LIMITS: Readonly<Record<keyof PollutantBase, number>> = {
  pm25: 15,
  pm10: 45,
  no2: 25,
  so2: 40,
  o3: 100,
} as const;

/** India CPCB National Ambient Air Quality Standards (24-hour limits, µg/m³). */
export const CPCB_24H_LIMITS: Readonly<Record<keyof PollutantBase, number>> = {
  pm25: 60,
  pm10: 100,
  no2: 80,
  so2: 80,
  o3: 100,
} as const;

/** Breakpoint interval definition for India CPCB linear sub-index interpolation. */
export interface NaqiBreakpoint {
  readonly cLow: number;
  readonly cHigh: number;
  readonly iLow: number;
  readonly iHigh: number;
}

/**
 * Official India CPCB National Air Quality Index (NAQI) continuous breakpoints.
 */
export const CPCB_NAQI_BREAKPOINTS: Readonly<Record<keyof PollutantBase, readonly NaqiBreakpoint[]>> = {
  pm25: [
    { cLow: 0, cHigh: 30, iLow: 0, iHigh: 50 },
    { cLow: 30, cHigh: 60, iLow: 51, iHigh: 100 },
    { cLow: 60, cHigh: 90, iLow: 101, iHigh: 200 },
    { cLow: 90, cHigh: 120, iLow: 201, iHigh: 300 },
    { cLow: 120, cHigh: 250, iLow: 301, iHigh: 400 },
    { cLow: 250, cHigh: 380, iLow: 401, iHigh: 500 },
  ],
  pm10: [
    { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
    { cLow: 50, cHigh: 100, iLow: 51, iHigh: 100 },
    { cLow: 100, cHigh: 250, iLow: 101, iHigh: 200 },
    { cLow: 250, cHigh: 350, iLow: 201, iHigh: 300 },
    { cLow: 350, cHigh: 430, iLow: 301, iHigh: 400 },
    { cLow: 430, cHigh: 600, iLow: 401, iHigh: 500 },
  ],
  no2: [
    { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
    { cLow: 40, cHigh: 80, iLow: 51, iHigh: 100 },
    { cLow: 80, cHigh: 180, iLow: 101, iHigh: 200 },
    { cLow: 180, cHigh: 280, iLow: 201, iHigh: 300 },
    { cLow: 280, cHigh: 400, iLow: 301, iHigh: 400 },
    { cLow: 400, cHigh: 520, iLow: 401, iHigh: 500 },
  ],
  so2: [
    { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
    { cLow: 40, cHigh: 80, iLow: 51, iHigh: 100 },
    { cLow: 80, cHigh: 380, iLow: 101, iHigh: 200 },
    { cLow: 380, cHigh: 800, iLow: 201, iHigh: 300 },
    { cLow: 800, cHigh: 1600, iLow: 301, iHigh: 400 },
    { cLow: 1600, cHigh: 2400, iLow: 401, iHigh: 500 },
  ],
  o3: [
    { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
    { cLow: 50, cHigh: 100, iLow: 51, iHigh: 100 },
    { cLow: 100, cHigh: 168, iLow: 101, iHigh: 200 },
    { cLow: 168, cHigh: 208, iLow: 201, iHigh: 300 },
    { cLow: 208, cHigh: 748, iLow: 301, iHigh: 400 },
    { cLow: 748, cHigh: 1000, iLow: 401, iHigh: 500 },
  ],
} as const;

/** Default 24-hour winter inversion diurnal AQI multipliers for searched Indian cities. */
export const DEFAULT_HOURLY_MULTIPLIERS: readonly number[] = [
  1.08, 1.1, 1.12, 1.14, 1.16, 1.19,
  1.22, 1.18, 1.09, 0.98, 0.88, 0.79,
  0.72, 0.68, 0.69, 0.74, 0.84, 0.95,
  1.06, 1.14, 1.18, 1.17, 1.13, 1.1,
] as const;

/** Major Indian city baseline presets used for quick switching and offline resilience. */
export const INDIAN_CITY_PRESETS: readonly CityPreset[] = [
  {
    id: 'delhi',
    name: 'Delhi',
    state: 'NCT Delhi',
    station: 'Open-Meteo CAMS · Delhi NCR',
    latitude: 28.6139,
    longitude: 77.209,
    baseAqi: 368,
    temperatureC: 14,
    humidityPct: 76,
    windKmh: 5,
    dominantPollutant: 'PM2.5',
    smogNote: 'Severe winter boundary-layer inversion trapping vehicular & biomass particulate plumes.',
    pollutants: {
      pm25: 218,
      pm10: 364,
      no2: 96,
      so2: 24,
      o3: 48,
    },
    hourlyMultipliers: [
      1.12, 1.14, 1.15, 1.16, 1.18, 1.22,
      1.26, 1.24, 1.16, 1.04, 0.92, 0.84,
      0.76, 0.71, 0.69, 0.73, 0.82, 0.94,
      1.05, 1.14, 1.21, 1.24, 1.19, 1.15,
    ],
  },
  {
    id: 'lucknow',
    name: 'Lucknow',
    state: 'Uttar Pradesh',
    station: 'Open-Meteo CAMS · Lucknow',
    latitude: 26.8467,
    longitude: 80.9462,
    baseAqi: 312,
    temperatureC: 15,
    humidityPct: 74,
    windKmh: 6,
    dominantPollutant: 'PM2.5',
    smogNote: 'Dense Gangetic plain winter mist combined with fine particulate accumulation.',
    pollutants: {
      pm25: 176,
      pm10: 298,
      no2: 74,
      so2: 19,
      o3: 44,
    },
    hourlyMultipliers: [
      1.10, 1.12, 1.14, 1.15, 1.18, 1.21,
      1.24, 1.20, 1.12, 1.01, 0.89, 0.80,
      0.73, 0.68, 0.67, 0.71, 0.81, 0.93,
      1.06, 1.15, 1.19, 1.20, 1.16, 1.12,
    ],
  },
  {
    id: 'kolkata',
    name: 'Kolkata',
    state: 'West Bengal',
    station: 'Open-Meteo CAMS · Kolkata',
    latitude: 22.5726,
    longitude: 88.3639,
    baseAqi: 246,
    temperatureC: 19,
    humidityPct: 71,
    windKmh: 8,
    dominantPollutant: 'PM2.5',
    smogNote: 'Calm winter winds slowing coastal dispersion across urban traffic corridors.',
    pollutants: {
      pm25: 124,
      pm10: 228,
      no2: 68,
      so2: 18,
      o3: 54,
    },
    hourlyMultipliers: [
      1.08, 1.10, 1.12, 1.14, 1.16, 1.19,
      1.22, 1.18, 1.09, 0.98, 0.88, 0.79,
      0.72, 0.68, 0.69, 0.74, 0.84, 0.95,
      1.06, 1.14, 1.18, 1.17, 1.13, 1.10,
    ],
  },
  {
    id: 'ahmedabad',
    name: 'Ahmedabad',
    state: 'Gujarat',
    station: 'Open-Meteo CAMS · Ahmedabad',
    latitude: 23.0225,
    longitude: 72.5714,
    baseAqi: 214,
    temperatureC: 21,
    humidityPct: 48,
    windKmh: 10,
    dominantPollutant: 'PM10',
    smogNote: 'Elevated coarse dust and industrial particulates during cool morning hours.',
    pollutants: {
      pm25: 98,
      pm10: 212,
      no2: 61,
      so2: 28,
      o3: 66,
    },
    hourlyMultipliers: [
      1.06, 1.08, 1.10, 1.12, 1.15, 1.18,
      1.20, 1.16, 1.06, 0.95, 0.86, 0.78,
      0.74, 0.71, 0.72, 0.77, 0.86, 0.96,
      1.05, 1.12, 1.15, 1.13, 1.10, 1.08,
    ],
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    state: 'Maharashtra',
    station: 'Open-Meteo CAMS · Mumbai',
    latitude: 19.076,
    longitude: 72.8777,
    baseAqi: 164,
    temperatureC: 26,
    humidityPct: 68,
    windKmh: 14,
    dominantPollutant: 'PM10',
    smogNote: 'Coastal haze mixed with construction dust; afternoon sea breeze improves clearance.',
    pollutants: {
      pm25: 74,
      pm10: 168,
      no2: 52,
      so2: 16,
      o3: 58,
    },
    hourlyMultipliers: [
      1.05, 1.07, 1.09, 1.11, 1.14, 1.17,
      1.19, 1.15, 1.05, 0.94, 0.84, 0.76,
      0.70, 0.67, 0.66, 0.71, 0.80, 0.91,
      1.02, 1.10, 1.14, 1.13, 1.09, 1.06,
    ],
  },
  {
    id: 'pune',
    name: 'Pune',
    state: 'Maharashtra',
    station: 'Open-Meteo CAMS · Pune',
    latitude: 18.5204,
    longitude: 73.8567,
    baseAqi: 132,
    temperatureC: 22,
    humidityPct: 56,
    windKmh: 12,
    dominantPollutant: 'PM2.5',
    smogNote: 'Moderate morning valley mist with clear afternoon thermal mixing.',
    pollutants: {
      pm25: 58,
      pm10: 134,
      no2: 44,
      so2: 12,
      o3: 52,
    },
    hourlyMultipliers: [
      1.04, 1.06, 1.08, 1.10, 1.13, 1.16,
      1.18, 1.13, 1.03, 0.93, 0.85, 0.77,
      0.72, 0.68, 0.69, 0.73, 0.82, 0.92,
      1.02, 1.09, 1.12, 1.11, 1.07, 1.05,
    ],
  },
  {
    id: 'bengaluru',
    name: 'Bengaluru',
    state: 'Karnataka',
    station: 'Open-Meteo CAMS · Bengaluru',
    latitude: 12.9716,
    longitude: 77.5946,
    baseAqi: 78,
    temperatureC: 21,
    humidityPct: 62,
    windKmh: 16,
    dominantPollutant: 'PM10',
    smogNote: 'Favorable plateau wind ventilation keeps particulate concentrations relatively controlled.',
    pollutants: {
      pm25: 32,
      pm10: 76,
      no2: 34,
      so2: 9,
      o3: 41,
    },
    hourlyMultipliers: [
      1.02, 1.04, 1.06, 1.08, 1.10, 1.13,
      1.16, 1.14, 1.06, 0.96, 0.88, 0.81,
      0.76, 0.72, 0.73, 0.77, 0.85, 0.94,
      1.03, 1.08, 1.10, 1.08, 1.05, 1.03,
    ],
  },
] as const;

/** Vulnerable household clinical profiles supported across guidance and checklists. */
export const FAMILY_PROFILE_PRESETS: readonly FamilyProfile[] = [
  {
    id: 'asthma',
    label: 'Asthma / Respiratory Patient',
    shortLabel: 'Asthma / COPD',
    vulnerabilityTier: 'Critical',
    clinicalFocus: 'Airway hyper-reactivity, bronchospasm prevention, and rescue inhaler readiness.',
    safeThresholdAqi: 100,
  },
  {
    id: 'child',
    label: 'Child (Under 12)',
    shortLabel: 'Child (<12 yrs)',
    vulnerabilityTier: 'High',
    clinicalFocus: 'Developing alveoli, higher minute ventilation per kg, and school commute shielding.',
    safeThresholdAqi: 100,
  },
  {
    id: 'senior',
    label: 'Senior Citizen (60+)',
    shortLabel: 'Senior (60+)',
    vulnerabilityTier: 'High',
    clinicalFocus: 'Cardiopulmonary strain, morning walk timing adjustments, and blood pressure monitoring.',
    safeThresholdAqi: 100,
  },
  {
    id: 'pregnant',
    label: 'Pregnant Woman',
    shortLabel: 'Pregnant',
    vulnerabilityTier: 'High',
    clinicalFocus: 'Minimizing ultrafine PM2.5 systemic inflammation and indoor air filtration.',
    safeThresholdAqi: 100,
  },
  {
    id: 'athlete',
    label: 'Outdoor Athlete',
    shortLabel: 'Athlete',
    vulnerabilityTier: 'Elevated',
    clinicalFocus: 'High tidal volume inhalation risks during aerobic training and VO2 session rescheduling.',
    safeThresholdAqi: 150,
  },
  {
    id: 'adult',
    label: 'Healthy Adult',
    shortLabel: 'Healthy Adult',
    vulnerabilityTier: 'Standard',
    clinicalFocus: 'Commute filtration, office ventilation management, and cumulative PM2.5 reduction.',
    safeThresholdAqi: 200,
  },
] as const;
