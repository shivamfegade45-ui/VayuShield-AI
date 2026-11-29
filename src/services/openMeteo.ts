/** @module services/openMeteo — Keyless Open-Meteo Air Quality, Weather, and Indian Geocoding telemetry client. */
import { API_CONFIG, INPUT_LIMITS } from '../constants/config';
import { CityPreset, GeocodingResult, LiveCityReading, PollutantBase } from '../types/vayu';
import { calculateIndianNaqi } from '../utils/aqiLogic';
import {
  isSafeCoordinate,
  isSafeHttpsUrl,
  isValidOpenMeteoAirQualityPayload,
  isValidOpenMeteoGeocodingPayload,
  validateCityQuery,
} from '../utils/security';

interface OpenMeteoAirQualityResponse {
  current?: {
    time?: string;
    pm10?: number | null;
    pm2_5?: number | null;
    nitrogen_dioxide?: number | null;
    sulphur_dioxide?: number | null;
    ozone?: number | null;
  };
  hourly?: {
    time?: string[];
    pm10?: Array<number | null>;
    pm2_5?: Array<number | null>;
    nitrogen_dioxide?: Array<number | null>;
    sulphur_dioxide?: Array<number | null>;
    ozone?: Array<number | null>;
  };
}

interface OpenMeteoWeatherResponse {
  current?: {
    temperature_2m?: number | null;
    relative_humidity_2m?: number | null;
    wind_speed_10m?: number | null;
  };
}

interface OpenMeteoGeoResponse {
  results?: Array<{
    id: number;
    name: string;
    admin1?: string;
    country?: string;
    country_code?: string;
    latitude: number;
    longitude: number;
  }>;
}

/**
 * Coerces a potentially null/undefined telemetry number into a safe non-negative
 * finite reading, substituting the supplied baseline fallback when invalid.
 */
function safeNum(val: number | null | undefined, fallback: number): number {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0 ? val : fallback;
}

/**
 * Validates that a geocoding API candidate contains valid coordinates and name.
 */
function isValidGeoItem(item: unknown): item is NonNullable<OpenMeteoGeoResponse['results']>[number] {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === 'number' &&
    Number.isFinite(r.id) &&
    typeof r.name === 'string' &&
    r.name.trim().length > 0 &&
    isSafeCoordinate(r.latitude, r.longitude)
  );
}

/**
 * Queries the keyless Open-Meteo Geocoding API for Indian cities matching the user's
 * sanitized search term, deduplicating city/state pairs and capping results at 6 entries.
 */
export async function searchIndianCities(
  query: string,
  signal?: AbortSignal,
): Promise<GeocodingResult[]> {
  const sanitized = validateCityQuery(query);
  if (!sanitized) return [];

  const url = `${API_CONFIG.openMeteoGeocodingUrl}?name=${encodeURIComponent(
    sanitized,
  )}&count=12&language=en&format=json`;
  if (!isSafeHttpsUrl(url)) {
    throw new Error('Blocked unsafe geocoding request URL.');
  }

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Geocoding lookup failed (${response.status})`);
  }

  const rawJson: unknown = await response.json();
  if (!isValidOpenMeteoGeocodingPayload(rawJson)) {
    throw new Error('Open-Meteo geocoding returned an invalid payload.');
  }
  const data = rawJson as OpenMeteoGeoResponse;
  const rawResults = Array.isArray(data.results) ? data.results.filter(isValidGeoItem) : [];
  const indianOnly = rawResults.filter((r) => r.country_code === 'IN');
  const pool = indianOnly.length > 0 ? indianOnly : rawResults;

  const seen = new Set<string>();
  const deduped: GeocodingResult[] = [];
  for (const item of pool) {
    const state = item.admin1 || item.country || 'India';
    const key = `${item.name.toLowerCase()}::${state.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push({
      id: item.id,
      name: item.name,
      state,
      country: item.country || 'India',
      latitude: item.latitude,
      longitude: item.longitude,
    });
    if (deduped.length >= INPUT_LIMITS.maxGeocodingResults) break;
  }

  return deduped;
}

/**
 * Fetches live Open-Meteo Air Quality (`PM2.5`, `PM10`, `NO₂`, `SO₂`, `O₃` + 24h forecast)
 * and current surface meteorology in parallel for an Indian city, converting raw readings
 * into official Indian CPCB NAQI scores. Throws if air quality telemetry is unavailable or incomplete.
 */
export async function fetchLiveCityAirQuality(
  city: CityPreset,
  signal?: AbortSignal,
): Promise<LiveCityReading> {
  if (!isSafeCoordinate(city.latitude, city.longitude)) {
    throw new Error('Invalid geographic coordinates for city.');
  }

  const tz = encodeURIComponent(API_CONFIG.timezone);
  const aqUrl = `${API_CONFIG.openMeteoAirQualityUrl}?latitude=${city.latitude}&longitude=${city.longitude}&current=pm10,pm2_5,nitrogen_dioxide,sulphur_dioxide,ozone&hourly=pm10,pm2_5,nitrogen_dioxide,sulphur_dioxide,ozone&timezone=${tz}&forecast_days=1`;
  const wxUrl = `${API_CONFIG.openMeteoWeatherUrl}?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=${tz}`;

  if (!isSafeHttpsUrl(aqUrl) || !isSafeHttpsUrl(wxUrl)) {
    throw new Error('Blocked unsafe telemetry request URL.');
  }

  const [aqResult, wxResult] = await Promise.allSettled([
    fetch(aqUrl, { signal }).then(async (res) => {
      if (!res.ok) throw new Error(`Open-Meteo Air Quality error (${res.status})`);
      return (await res.json()) as OpenMeteoAirQualityResponse;
    }),
    fetch(wxUrl, { signal }).then(async (res) => {
      if (!res.ok) throw new Error(`Open-Meteo Weather error (${res.status})`);
      return (await res.json()) as OpenMeteoWeatherResponse;
    }),
  ]);

  if (aqResult.status === 'rejected') {
    throw aqResult.reason;
  }

  const aqRaw: unknown = aqResult.value;
  if (!isValidOpenMeteoAirQualityPayload(aqRaw)) {
    throw new Error('Open-Meteo returned incomplete current particulate data.');
  }

  const aqData = aqRaw as OpenMeteoAirQualityResponse;
  const current = aqData.current!;

  const pollutants: PollutantBase = {
    pm25: Math.round(safeNum(current.pm2_5, city.pollutants.pm25) * 10) / 10,
    pm10: Math.round(safeNum(current.pm10, city.pollutants.pm10) * 10) / 10,
    no2: Math.round(safeNum(current.nitrogen_dioxide, city.pollutants.no2) * 10) / 10,
    so2: Math.round(safeNum(current.sulphur_dioxide, city.pollutants.so2) * 10) / 10,
    o3: Math.round(safeNum(current.ozone, city.pollutants.o3) * 10) / 10,
  };

  const naqi = calculateIndianNaqi(pollutants);

  const hourly = aqData.hourly;
  const hourlyAqis: number[] = Array.from({ length: 24 }, (_, hr) => {
    const hPm25 = hourly?.pm2_5?.[hr];
    const hPm10 = hourly?.pm10?.[hr];
    const hNo2 = hourly?.nitrogen_dioxide?.[hr];
    const hSo2 = hourly?.sulphur_dioxide?.[hr];
    const hO3 = hourly?.ozone?.[hr];

    if ((hPm25 === null || hPm25 === undefined) && (hPm10 === null || hPm10 === undefined)) {
      return naqi.aqi;
    }

    return calculateIndianNaqi({
      pm25: safeNum(hPm25, pollutants.pm25),
      pm10: safeNum(hPm10, pollutants.pm10),
      no2: safeNum(hNo2, pollutants.no2),
      so2: safeNum(hSo2, pollutants.so2),
      o3: safeNum(hO3, pollutants.o3),
    }).aqi;
  });

  const wxCurrent = wxResult.status === 'fulfilled' ? wxResult.value?.current : undefined;

  return {
    cityId: city.id,
    aqi: naqi.aqi,
    dominantPollutant: naqi.dominantPollutant,
    pollutants,
    hourlyAqis,
    temperatureC: Math.round(safeNum(wxCurrent?.temperature_2m, city.temperatureC)),
    humidityPct: Math.round(safeNum(wxCurrent?.relative_humidity_2m, city.humidityPct)),
    windKmh: Math.round(safeNum(wxCurrent?.wind_speed_10m, city.windKmh)),
    updatedAt: new Date().toISOString(),
    observationTime: current.time ?? new Date().toISOString(),
  };
}
