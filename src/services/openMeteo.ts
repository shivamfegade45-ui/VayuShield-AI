import { CityPreset, GeocodingResult, LiveCityReading, PollutantBase } from '../types/vayu';
import { calculateIndianNaqi } from '../utils/aqiLogic';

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
    typeof r.latitude === 'number' &&
    Number.isFinite(r.latitude) &&
    typeof r.longitude === 'number' &&
    Number.isFinite(r.longitude)
  );
}

/**
 * Queries the keyless Open-Meteo Geocoding API for Indian cities matching the user's
 * search term, deduplicating city/state pairs and capping results at 6 entries.
 */
export async function searchIndianCities(
  query: string,
  signal?: AbortSignal,
): Promise<GeocodingResult[]> {
  const trimmed = query.trim().slice(0, 80);
  if (trimmed.length < 2) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed,
  )}&count=12&language=en&format=json`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Geocoding lookup failed (${response.status})`);
  }

  const data = (await response.json()) as OpenMeteoGeoResponse;
  const rawResults = Array.isArray(data?.results) ? data.results.filter(isValidGeoItem) : [];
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
    if (deduped.length >= 6) break;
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
  const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.latitude}&longitude=${city.longitude}&current=pm10,pm2_5,nitrogen_dioxide,sulphur_dioxide,ozone&hourly=pm10,pm2_5,nitrogen_dioxide,sulphur_dioxide,ozone&timezone=Asia%2FKolkata&forecast_days=1`;
  const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=Asia%2FKolkata`;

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

  const aqData = aqResult.value;
  if (!aqData || typeof aqData !== 'object') {
    throw new Error('Open-Meteo returned an invalid JSON payload.');
  }

  const current = aqData.current;
  const hasValidPm25 = typeof current?.pm2_5 === 'number' && Number.isFinite(current.pm2_5);
  const hasValidPm10 = typeof current?.pm10 === 'number' && Number.isFinite(current.pm10);
  if (!current || (!hasValidPm25 && !hasValidPm10)) {
    throw new Error('Open-Meteo returned incomplete current particulate data.');
  }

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

    if (hPm25 == null && hPm10 == null) {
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
