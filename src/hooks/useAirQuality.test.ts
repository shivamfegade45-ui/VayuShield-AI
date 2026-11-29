/** @module hooks/useAirQuality.test — Hook tests for live/fallback telemetry, Custom AQI simulation, and plans. */
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAirQuality } from './useAirQuality';
import * as openMeteoService from '../services/openMeteo';
import type { AuthSession, LiveCityReading } from '../types/vayu';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('../services/openMeteo', () => ({
  fetchLiveCityAirQuality: vi.fn(),
  searchIndianCities: vi.fn(),
}));

const mockLiveReading: LiveCityReading = {
  cityId: 'delhi',
  aqi: 245,
  dominantPollutant: 'PM2.5',
  pollutants: {
    pm25: 103.5,
    pm10: 185,
    no2: 52,
    so2: 18,
    o3: 46,
  },
  hourlyAqis: Array.from({ length: 24 }, (_, hr) => (hr >= 12 && hr <= 15 ? 140 : 260)),
  temperatureC: 18,
  humidityPct: 64,
  windKmh: 9,
  updatedAt: '2026-01-15T09:30:00.000Z',
  observationTime: '2026-01-15T09:00',
};

const mockPillar = {
  title: 'Test Pillar',
  recommendation: 'Follow respiratory guidance',
  actionSteps: ['Step 1'],
  priority: 'Essential' as const,
};

async function waitUntil(assertion: () => void, timeoutMs = 2000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (true) {
    try {
      assertion();
      return;
    } catch (err) {
      if (Date.now() >= deadline) {
        throw err;
      }
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 10));
      });
    }
  }
}

describe('useAirQuality hook', () => {
  let root: Root | null = null;
  let container: HTMLDivElement | null = null;

  async function renderUseAirQuality() {
    const result: { current: ReturnType<typeof useAirQuality> | null } = { current: null };

    function Harness() {
      result.current = useAirQuality('en', null);
      return null;
    }

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root?.render(createElement(Harness));
      await Promise.resolve();
    });

    return {
      get current(): ReturnType<typeof useAirQuality> {
        if (!result.current) {
          throw new Error('Hook did not mount');
        }
        return result.current;
      },
    };
  }

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          headline: 'Mocked plan headline',
          clinicalRationale: 'Mocked rationale',
          maskGuidance: mockPillar,
          outdoorActivity: mockPillar,
          indoorAirCare: mockPillar,
          dietHydration: mockPillar,
          generatedAt: '2026-01-15T09:30:00.000Z',
        }),
      }),
    );
  });

  afterEach(() => {
    act(() => {
      root?.unmount();
    });
    container?.remove();
    root = null;
    container = null;
    vi.unstubAllGlobals();
  });

  it('transitions to fallback status and preserves Delhi baseline presets when Open-Meteo fails', async () => {
    vi.mocked(openMeteoService.fetchLiveCityAirQuality).mockRejectedValueOnce(
      new Error('Network offline'),
    );

    const hook = await renderUseAirQuality();

    await waitUntil(() => {
      expect(hook.current.dataStatus).toBe('fallback');
    });

    expect(hook.current.activeCity.id).toBe('delhi');
    expect(hook.current.activeAqi).toBe(368);
    expect(hook.current.activeCategory.name).toBe('Very Poor');
  });

  it('updates live telemetry, Custom AQI simulation, searched cities, and auth defaults', async () => {
    vi.mocked(openMeteoService.fetchLiveCityAirQuality).mockResolvedValue(mockLiveReading);

    const hook = await renderUseAirQuality();

    await waitUntil(() => {
      expect(hook.current.dataStatus).toBe('live');
    });
    expect(hook.current.activeAqi).toBe(245);
    expect(hook.current.temperatureC).toBe(18);
    expect(hook.current.forecast.safestWindowLabel).toBe('12:00 PM – 3:00 PM');

    act(() => {
      hook.current.handleToggleCustomAqi(true);
    });
    expect(hook.current.isCustomAqi).toBe(true);
    expect(hook.current.activeAqi).toBe(245);

    act(() => {
      hook.current.setCustomAqiValue(430);
    });
    expect(hook.current.activeAqi).toBe(430);
    expect(hook.current.activeCategory.name).toBe('Severe');

    act(() => {
      hook.current.handleToggleCustomAqi(false);
    });
    expect(hook.current.activeAqi).toBe(245);

    await act(async () => {
      hook.current.handleSelectSearchedCity({
        id: 1277333,
        name: 'Jaipur',
        state: 'Rajasthan',
        country: 'India',
        latitude: 26.9124,
        longitude: 75.7873,
      });
      await Promise.resolve();
    });
    expect(hook.current.selectedCityId).toBe('geo-1277333');
    expect(hook.current.activeCity.name).toBe('Jaipur');

    const guestSession: AuthSession = {
      userId: 'guest-demo',
      email: 'guest@vayushield.local',
      name: 'Guest',
      defaultCityId: 'pune',
      defaultProfileId: 'child',
      isGuest: true,
      loggedInAt: '2026-01-15T09:30:00.000Z',
    };
    act(() => {
      hook.current.applyAuthDefaults(guestSession);
    });
    expect(hook.current.selectedCityId).toBe('geo-1277333');

    const userSession: AuthSession = {
      userId: 'user-1',
      email: 'ananya@example.com',
      name: 'Ananya',
      defaultCityId: 'pune',
      defaultProfileId: 'child',
      isGuest: false,
      loggedInAt: '2026-01-15T09:30:00.000Z',
    };
    await act(async () => {
      hook.current.applyAuthDefaults(userSession);
      await Promise.resolve();
    });
    expect(hook.current.selectedCityId).toBe('pune');
    expect(hook.current.selectedProfileId).toBe('child');
  });

  it('generateHealthPlan surfaces server plan or readable error state', async () => {
    vi.mocked(openMeteoService.fetchLiveCityAirQuality).mockResolvedValue(mockLiveReading);

    const hook = await renderUseAirQuality();
    await waitUntil(() => {
      expect(hook.current.dataStatus).toBe('live');
    });

    await act(async () => {
      await hook.current.generateHealthPlan();
    });
    expect(hook.current.planError).toBeNull();
    expect(hook.current.healthPlan?.headline).toBe('Mocked plan headline');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: 'Rate limit exceeded' }),
      }),
    );

    await act(async () => {
      await hook.current.generateHealthPlan();
    });
    expect(hook.current.planError).toBe('Rate limit exceeded');
  });
});
