/** @module types/vayu — Shared TypeScript domain interfaces for NAQI telemetry, health plans, and auth. */
export type AppLanguage = 'en' | 'hi' | 'mr';

export type CityId =
  | 'delhi'
  | 'mumbai'
  | 'pune'
  | 'bengaluru'
  | 'kolkata'
  | 'lucknow'
  | 'ahmedabad'
  | (string & {});

export type FamilyProfileId =
  | 'child'
  | 'senior'
  | 'asthma'
  | 'pregnant'
  | 'athlete'
  | 'adult';

export type AqiCategoryName =
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe';

export interface PollutantBase {
  pm25: number; // µg/m³
  pm10: number; // µg/m³
  no2: number;  // µg/m³
  so2: number;  // µg/m³
  o3: number;   // µg/m³
}

export interface CityPreset {
  id: CityId;
  name: string;
  state: string;
  station: string;
  latitude: number;
  longitude: number;
  baseAqi: number;
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  dominantPollutant: 'PM2.5' | 'PM10' | 'NO2' | 'SO2' | 'O3';
  smogNote: string;
  pollutants: PollutantBase;
  /** 24 hourly multipliers relative to baseAqi (hour 0..23) reflecting winter inversion & afternoon dispersion */
  hourlyMultipliers: number[];
  isCustomCity?: boolean;
}

export interface GeocodingResult {
  id: number;
  name: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
}

export type DataSourceStatus = 'loading' | 'live' | 'fallback';

export interface LiveCityReading {
  cityId: string;
  aqi: number;
  dominantPollutant: 'PM2.5' | 'PM10' | 'NO2' | 'SO2' | 'O3';
  pollutants: PollutantBase;
  hourlyAqis: number[]; // 24 hourly Indian NAQI values (00:00..23:00 IST)
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  updatedAt: string; // ISO timestamp
  observationTime: string;
}

export interface FamilyProfile {
  id: FamilyProfileId;
  label: string;
  shortLabel: string;
  vulnerabilityTier: 'Critical' | 'High' | 'Elevated' | 'Standard';
  clinicalFocus: string;
  safeThresholdAqi: number;
}

export interface AqiCategoryInfo {
  name: AqiCategoryName;
  rangeLabel: string;
  riskSummary: string;
  isEmergency: boolean;
  accentHex: string;
  badgeTextClass: string;
  badgeBgClass: string;
  borderClass: string;
  gaugeStrokeClass: string;
}

export interface PollutantMetric {
  key: keyof PollutantBase;
  symbol: string;
  name: string;
  value: number;
  unit: string;
  whoLimit: number;
  cpcbLimit: number;
  whoRatio: number;
  cpcbRatio: number;
  status: 'Within WHO' | 'Above WHO' | 'Exceeds CPCB' | 'Critical';
  healthImpact: string;
}

export interface HourlyForecastPoint {
  hour: number;
  label: string;
  shortLabel: string;
  aqi: number;
  category: AqiCategoryName;
  isSafestWindow: boolean;
  isPeakSmog: boolean;
}

export interface ForecastSummary {
  points: HourlyForecastPoint[];
  safestWindowLabel: string;
  safestWindowAvgAqi: number;
  peakWindowLabel: string;
  peakWindowMaxAqi: number;
  minAqi: number;
  maxAqi: number;
}

export interface HealthPlanPillar {
  title: string;
  recommendation: string;
  actionSteps: string[];
  priority: 'Essential' | 'High' | 'Recommended';
}

export interface PersonalizedHealthPlan {
  headline: string;
  clinicalRationale: string;
  maskGuidance: HealthPlanPillar;
  outdoorActivity: HealthPlanPillar;
  indoorAirCare: HealthPlanPillar;
  dietHydration: HealthPlanPillar;
  generatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  error?: boolean;
}

export interface ChecklistItem {
  id: string;
  category: 'Commute' | 'School & Family' | 'Emergency Kit';
  text: string;
  detail: string;
  critical: boolean;
}

export type VentilationTier = 'open-freely' | 'timed-window' | 'keep-shut';

export interface VentilationAdvice {
  tier: VentilationTier;
  aqi: number;
  safestWindowLabel: string;
  allowCrossVentilation: boolean;
}

export interface HomePurificationItem {
  id: string;
  text: string;
  detail: string;
  costLabel: string;
}

export interface AirPurifyingPlant {
  id: string;
  name: string;
  botanicalName: string;
  pollutants: string[];
  careTip: string;
  lightLevel: string;
}

export type AuthErrorCode =
  | 'invalid_name'
  | 'invalid_email'
  | 'invalid_password'
  | 'email_exists'
  | 'invalid_credentials';

export interface StoredUserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  defaultCityId: CityId;
  defaultProfileId: FamilyProfileId;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  name: string;
  email: string;
  defaultCityId: CityId;
  defaultProfileId: FamilyProfileId;
  isGuest: boolean;
  loggedInAt: string;
}

