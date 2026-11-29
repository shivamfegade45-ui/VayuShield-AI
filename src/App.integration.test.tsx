/** @module App.integration.test — End-to-end React dashboard, accessibility landmark, and UI interaction tests. */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { UI_TRANSLATIONS } from './i18n/translations';
import * as openMeteoService from './services/openMeteo';
import type { LiveCityReading } from './types/vayu';

vi.mock('./services/openMeteo', () => ({
  fetchLiveCityAirQuality: vi.fn(),
  searchIndianCities: vi.fn(),
}));

const mockLiveReading: LiveCityReading = {
  cityId: 'delhi',
  aqi: 342,
  dominantPollutant: 'PM2.5',
  pollutants: { pm25: 196, pm10: 320, no2: 72, so2: 20, o3: 42 },
  hourlyAqis: Array.from({ length: 24 }, (_, hr) => (hr >= 12 && hr <= 15 ? 215 : 355)),
  temperatureC: 15,
  humidityPct: 72,
  windKmh: 6,
  updatedAt: '2026-11-29T09:15:00.000Z',
  observationTime: '2026-11-29T09:00',
};

const mockPillar = {
  title: 'Wear N95 Respirator',
  recommendation: 'Avoid unmasked outdoor exposure during peak smog.',
  actionSteps: ['Seal nose clip firmly'],
  priority: 'Essential' as const,
};

describe('App integration & accessibility', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
    vi.mocked(openMeteoService.fetchLiveCityAirQuality).mockResolvedValue(mockLiveReading);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          headline: 'Minimize Morning Exposure in Delhi',
          clinicalRationale: 'High PM2.5 inversion traps respiratory irritants.',
          maskGuidance: mockPillar,
          outdoorActivity: mockPillar,
          indoorAirCare: mockPillar,
          dietHydration: mockPillar,
          generatedAt: '2026-11-29T09:15:00.000Z',
        }),
      }),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('renders skip-to-main link, main landmark, sequential headings, labeled controls, and live status regions', async () => {
    const { container } = render(<App />);

    // Skip link & main landmark
    const skipLink = screen.getByRole('link', { name: /Skip to main content/i });
    expect(skipLink.getAttribute('href')).toBe('#main-content');
    const mainLandmark = container.querySelector('main#main-content');
    expect(mainLandmark).not.toBeNull();

    // Sequential heading levels without skipped levels
    const headings = Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((el) =>
      Number(el.tagName[1]),
    );
    expect(headings[0]).toBe(1);
    for (let i = 1; i < headings.length; i += 1) {
      expect(headings[i] - headings[i - 1]).toBeLessThanOrEqual(1);
    }

    // All interactive controls have accessible labels
    const controls = Array.from(container.querySelectorAll('button, input, select'));
    expect(controls.length).toBeGreaterThan(20);
    for (const el of controls) {
      const hasAriaLabel = Boolean(el.getAttribute('aria-label'));
      const hasBoundLabel = Boolean(el.id && container.querySelector(`label[for="${el.id}"]`));
      expect(hasAriaLabel || hasBoundLabel).toBe(true);
    }

    // Dynamic AQI and AI health plan live regions expose role="status" and aria-live="polite"
    const liveRegions = container.querySelectorAll('[role="status"][aria-live="polite"]');
    expect(liveRegions.length).toBeGreaterThanOrEqual(3);

    await waitFor(() => {
      expect(screen.getByTestId('live-status-badge').textContent).toContain('LIVE');
    });
  });

  it('switches languages across English, Hindi, and Marathi and switches vulnerable family profiles', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('live-status-badge').textContent).toContain('LIVE');
    });

    // Switch to Hindi
    const hiBtn = screen.getByRole('button', { name: /हिंदी/ });
    fireEvent.click(hiBtn);
    expect(hiBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      UI_TRANSLATIONS.hi.controls.title,
    );

    // Switch to Marathi
    const mrBtn = screen.getByRole('button', { name: /मराठी/ });
    fireEvent.click(mrBtn);
    expect(mrBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      UI_TRANSLATIONS.mr.controls.title,
    );

    // Switch back to English and toggle vulnerable family profile
    const enBtn = screen.getByRole('button', { name: /English/ });
    fireEvent.click(enBtn);
    const childProfileBtn = screen.getByRole('button', { name: 'Child (Under 12)' });
    fireEvent.click(childProfileBtn);
    expect(childProfileBtn.getAttribute('aria-pressed')).toBe('true');
  });
});
