/** @module services/openMeteo.test — Unit tests for Open-Meteo telemetry ingestion and geocoding filters. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { INDIAN_CITIES } from '../data/indianCities';
import { fetchLiveCityAirQuality, searchIndianCities } from './openMeteo';

describe('openMeteo service', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches live air quality + weather, computes Indian NAQI, and formats 24h hourly series', async () => {
    const delhi = INDIAN_CITIES.find((c) => c.id === 'delhi')!;

    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('air-quality-api.open-meteo.com')) {
        return new Response(
          JSON.stringify({
            current: {
              time: '2026-11-29T08:00',
              pm2_5: 123.9,
              pm10: 124.3,
              nitrogen_dioxide: 33.9,
              sulphur_dioxide: 66.0,
              ozone: 143.0,
            },
            hourly: {
              pm2_5: Array.from({ length: 24 }, (_, hr) => (hr >= 12 && hr <= 15 ? 45 : 130)),
              pm10: Array.from({ length: 24 }, () => 110),
              nitrogen_dioxide: Array.from({ length: 24 }, () => 30),
              sulphur_dioxide: Array.from({ length: 24 }, () => 20),
              ozone: Array.from({ length: 24 }, () => 50),
            },
          }),
          { status: 200 },
        );
      }
      return new Response(
        JSON.stringify({
          current: {
            temperature_2m: 16.4,
            relative_humidity_2m: 68.2,
            wind_speed_10m: 9.7,
          },
        }),
        { status: 200 },
      );
    });

    vi.stubGlobal('fetch', mockFetch);

    const reading = await fetchLiveCityAirQuality(delhi);
    expect(reading.cityId).toBe('delhi');
    expect(reading.aqi).toBe(304);
    expect(reading.dominantPollutant).toBe('PM2.5');
    expect(reading.hourlyAqis).toHaveLength(24);
    expect(reading.hourlyAqis[13]).toBeLessThan(reading.hourlyAqis[6]);
    expect(reading.temperatureC).toBe(16);
    expect(reading.humidityPct).toBe(68);
    expect(reading.windKmh).toBe(10);
    expect(reading.observationTime).toBe('2026-11-29T08:00');
  });

  it('gracefully falls back to city meteorology if weather endpoint fails while returning live AQI', async () => {
    const pune = INDIAN_CITIES.find((c) => c.id === 'pune')!;

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('air-quality-api.open-meteo.com')) {
          return new Response(
            JSON.stringify({
              current: {
                time: '2026-11-29T10:00',
                pm2_5: 55,
                pm10: 95,
              },
            }),
            { status: 200 },
          );
        }
        return new Response('Weather service down', { status: 503 });
      }),
    );

    const reading = await fetchLiveCityAirQuality(pune);
    expect(reading.aqi).toBeGreaterThan(80);
    expect(reading.temperatureC).toBe(pune.temperatureC);
    expect(reading.humidityPct).toBe(pune.humidityPct);
    expect(reading.windKmh).toBe(pune.windKmh);
    expect(reading.hourlyAqis).toHaveLength(24);
  });

  it('rejects cleanly when air quality endpoint returns HTTP error or incomplete particulates', async () => {
    const mumbai = INDIAN_CITIES.find((c) => c.id === 'mumbai')!;

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('Server error', { status: 502 })),
    );
    await expect(fetchLiveCityAirQuality(mumbai)).rejects.toThrow('Open-Meteo Air Quality error (502)');

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ current: { nitrogen_dioxide: 22 } }), { status: 200 }),
      ),
    );
    await expect(fetchLiveCityAirQuality(mumbai)).rejects.toThrow(
      'incomplete current particulate data',
    );
  });

  it('searchIndianCities short-circuits short queries, prioritizes IN matches, deduplicates, and caps at 6', async () => {
    const shortResult = await searchIndianCities('a');
    expect(shortResult).toEqual([]);

    const mockFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          results: [
            { id: 1, name: 'Jaipur', admin1: 'Rajasthan', country: 'India', country_code: 'IN', latitude: 26.91, longitude: 75.78 },
            { id: 2, name: 'Jaipur', admin1: 'Rajasthan', country: 'India', country_code: 'IN', latitude: 26.92, longitude: 75.79 },
            { id: 3, name: 'Jaipur', admin1: 'Odisha', country: 'India', country_code: 'IN', latitude: 18.8, longitude: 82.6 },
            { id: 4, name: 'Jaipur', admin1: 'Foreign', country: 'Other', country_code: 'US', latitude: 40, longitude: -74 },
            { id: 5, name: 'Jodhpur', admin1: 'Rajasthan', country: 'India', country_code: 'IN', latitude: 26.23, longitude: 73.02 },
            { id: 6, name: 'Jabalpur', admin1: 'MP', country: 'India', country_code: 'IN', latitude: 23.18, longitude: 79.98 },
            { id: 7, name: 'Jamnagar', admin1: 'Gujarat', country: 'India', country_code: 'IN', latitude: 22.47, longitude: 70.05 },
            { id: 8, name: 'Jalandhar', admin1: 'Punjab', country: 'India', country_code: 'IN', latitude: 31.32, longitude: 75.57 },
            { id: 9, name: 'Jhansi', admin1: 'UP', country: 'India', country_code: 'IN', latitude: 25.44, longitude: 78.56 },
            { id: 10, name: 'BrokenItem', latitude: 'bad' },
          ],
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal('fetch', mockFetch);

    const cities = await searchIndianCities('   Jaipur   ');
    expect(cities).toHaveLength(6);
    expect(cities.every((c) => c.country === 'India')).toBe(true);
    expect(cities.filter((c) => c.name === 'Jaipur' && c.state === 'Rajasthan')).toHaveLength(1);
  });

  it('searchIndianCities throws descriptive error on non-OK HTTP responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('Unavailable', { status: 500 })),
    );
    await expect(searchIndianCities('Surat')).rejects.toThrow('Geocoding lookup failed (500)');
  });
});
