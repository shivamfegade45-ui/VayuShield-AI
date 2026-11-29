/** @module App.integration.test — End-to-end React dashboard, accessibility landmark, and UI interaction tests. */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { UI_TRANSLATIONS } from './i18n/translations';
import * as openMeteoService from './services/openMeteo';
import type { LiveCityReading } from './types/vayu';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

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

function findButton(container: HTMLElement, matcher: string | RegExp): HTMLButtonElement {
  const buttons = Array.from(container.querySelectorAll('button'));
  const found = buttons.find((btn) => {
    const label = `${btn.textContent ?? ''} ${btn.getAttribute('aria-label') ?? ''}`;
    return typeof matcher === 'string' ? label.includes(matcher) : matcher.test(label);
  });
  if (!found) {
    throw new Error(`Button matching ${String(matcher)} not found`);
  }
  return found;
}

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

describe('App integration & accessibility', () => {
  let root: Root | null = null;
  let container: HTMLDivElement | null = null;

  const mountApp = async (): Promise<HTMLDivElement> => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root?.render(<App />);
      await Promise.resolve();
    });
    return container;
  };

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
    act(() => {
      root?.unmount();
    });
    container?.remove();
    root = null;
    container = null;
    vi.unstubAllGlobals();
  });

  it('renders skip-to-main link, main landmark, sequential headings, labeled controls, and live status regions', async () => {
    const host = await mountApp();

    // Skip link & main landmark
    const skipLink = host.querySelector('a[href="#main-content"]');
    expect(skipLink).not.toBeNull();
    expect(skipLink?.textContent).toMatch(/Skip to main content/i);
    const mainLandmark = host.querySelector('main#main-content');
    expect(mainLandmark).not.toBeNull();

    // Sequential heading levels without skipped levels
    const headings = Array.from(host.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((el) =>
      Number(el.tagName[1]),
    );
    expect(headings[0]).toBe(1);
    for (let i = 1; i < headings.length; i += 1) {
      expect(headings[i] - headings[i - 1]).toBeLessThanOrEqual(1);
    }

    // All interactive controls have accessible labels
    const controls = Array.from(host.querySelectorAll('button, input, select'));
    expect(controls.length).toBeGreaterThan(20);
    for (const el of controls) {
      const hasAriaLabel = Boolean(el.getAttribute('aria-label'));
      const hasBoundLabel = Boolean(el.id && host.querySelector(`label[for="${el.id}"]`));
      expect(hasAriaLabel || hasBoundLabel).toBe(true);
    }

    // Dynamic AQI and AI health plan live regions expose role="status" and aria-live="polite"
    const liveRegions = host.querySelectorAll('[role="status"][aria-live="polite"]');
    expect(liveRegions.length).toBeGreaterThanOrEqual(3);

    await waitUntil(() => {
      expect(host.querySelector('[data-testid="live-status-badge"]')?.textContent).toContain(
        'LIVE',
      );
    });
  });

  it('switches languages across English, Hindi, and Marathi and switches vulnerable family profiles', async () => {
    const host = await mountApp();

    await waitUntil(() => {
      expect(host.querySelector('[data-testid="live-status-badge"]')?.textContent).toContain(
        'LIVE',
      );
    });

    // Switch to Hindi
    const hiBtn = findButton(host, /हिंदी/);
    act(() => {
      hiBtn.click();
    });
    expect(hiBtn.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('h1')?.textContent).toBe(UI_TRANSLATIONS.hi.controls.title);

    // Switch to Marathi
    const mrBtn = findButton(host, /मराठी/);
    act(() => {
      mrBtn.click();
    });
    expect(mrBtn.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('h1')?.textContent).toBe(UI_TRANSLATIONS.mr.controls.title);

    // Switch back to English and toggle vulnerable family profile
    const enBtn = findButton(host, /English/);
    act(() => {
      enBtn.click();
    });

    const childProfileBtn = findButton(host, 'Child (Under 12)');
    act(() => {
      childProfileBtn.click();
    });
    expect(childProfileBtn.getAttribute('aria-pressed')).toBe('true');
  });
});
