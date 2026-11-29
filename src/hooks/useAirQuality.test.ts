/** @module hooks/useAirQuality.test — Hook tests for live/fallback telemetry, Custom AQI simulation, and plans. */
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAirQuality } from './useAirQuality';
import * as openMeteoService from '../services/openMeteo';
import type { AuthSession, LiveCityReading } from '../types/vayu';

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

describe('useAirQuality hook', () => {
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

  it('transitions to fallback status and preserves Delhi baseline presets when Open-Meteo fails', async () => {
    vi.mocked(openMeteoService.fetchLiveCityAirQuality).mockRejectedValueOnce(
      new Error('Network offline'),
    );

    const { result } = renderHook(() => useAirQuality('en', null));

    await waitFor(() => {
      expect(result.current.dataStatus).toBe('fallback');
    });

    expect(result.current.activeCity.id).toBe('delhi');
    expect(result.current.activeAqi).toBe(368);
    expect(result.current.activeCategory.name).toBe('Very Poor');
  });

  it('updates live telemetry, Custom AQI simulation, searched cities, and auth defaults', async () => {
    vi.mocked(openMeteoService.fetchLiveCityAirQuality).mockResolvedValue(mockLiveReading);

    const { result } = renderHook(() => useAirQuality('en', null));

    await waitFor(() => {
      expect(result.current.dataStatus).toBe('live');
    });
    expect(result.current.activeAqi).toBe(245);
    expect(result.current.temperatureC).toBe(18);
    expect(result.current.forecast.safestWindowLabel).toBe('12:00 PM – 3:00 PM');

    // Toggle Custom AQI simulation on and adjust simulated score
    act(() => {
      result.current.handleToggleCustomAqi(true);
    });
    expect(result.current.isCustomAqi).toBe(true);
    expect(result.current.activeAqi).toBe(245);

    act(() => {
      result.current.setCustomAqiValue(430);
    });
    expect(result.current.activeAqi).toBe(430);
    expect(result.current.activeCategory.name).toBe('Severe');

    act(() => {
      result.current.handleToggleCustomAqi(false);
    });
    expect(result.current.activeAqi).toBe(245);

    // Search and select custom Indian city
    act(() => {
      result.current.handleSelectSearchedCity({
        id: 1277333,
        name: 'Jaipur',
        state: 'Rajasthan',
        country: 'India',
        latitude: 26.9124,
        longitude: 75.7873,
      });
    });
    expect(result.current.selectedCityId).toBe('geo-1277333');
    expect(result.current.activeCity.name).toBe('Jaipur');

    // Apply registered user defaults vs ignore guest session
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
      result.current.applyAuthDefaults(guestSession);
    });
    expect(result.current.selectedCityId).toBe('geo-1277333');

    const userSession: AuthSession = {
      userId: 'user-1',
      email: 'ananya@example.com',
      name: 'Ananya',
      defaultCityId: 'pune',
      defaultProfileId: 'child',
      isGuest: false,
      loggedInAt: '2026-01-15T09:30:00.000Z',
    };
    act(() => {
      result.current.applyAuthDefaults(userSession);
    });
    expect(result.current.selectedCityId).toBe('pune');
    expect(result.current.selectedProfileId).toBe('child');
  });

  it('generateHealthPlan surfaces server plan or readable error state', async () => {
    vi.mocked(openMeteoService.fetchLiveCityAirQuality).mockResolvedValue(mockLiveReading);

    const { result } = renderHook(() => useAirQuality('en', null));
    await waitFor(() => {
      expect(result.current.dataStatus).toBe('live');
    });

    await act(async () => {
      await result.current.generateHealthPlan();
    });
    expect(result.current.planError).toBeNull();
    expect(result.current.healthPlan?.headline).toBe('Mocked plan headline');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: 'Rate limit exceeded' }),
      }),
    );

    await act(async () => {
      await result.current.generateHealthPlan();
    });
    expect(result.current.planError).toBe('Rate limit exceeded');
  });
});
