/** @module utils/aqiLogic.test — Boundary unit tests for India CPCB NAQI scoring and ventilation advice. */
import { describe, expect, it } from 'vitest';
import { INDIAN_CITIES } from '../data/indianCities';
import {
  buildPollutantMetrics,
  calculateIndianNaqi,
  calculatePollutantSubIndex,
  clampAqi,
  computeForecastFromSeries,
  computeHourlyForecast,
  getAqiCategory,
  getChecklistForContext,
  getSmartVentilationAdvice,
  scalePollutantsForAqi,
} from './aqiLogic';

describe('aqiLogic', () => {
  it('classifies all 6 CPCB NAQI categories across exact boundary thresholds', () => {
    const cases: Array<{ aqi: number; name: string; emergency: boolean }> = [
      { aqi: 0, name: 'Good', emergency: false },
      { aqi: 50, name: 'Good', emergency: false },
      { aqi: 51, name: 'Satisfactory', emergency: false },
      { aqi: 100, name: 'Satisfactory', emergency: false },
      { aqi: 101, name: 'Moderate', emergency: false },
      { aqi: 200, name: 'Moderate', emergency: false },
      { aqi: 201, name: 'Poor', emergency: false },
      { aqi: 300, name: 'Poor', emergency: false },
      { aqi: 301, name: 'Very Poor', emergency: true },
      { aqi: 400, name: 'Very Poor', emergency: true },
      { aqi: 401, name: 'Severe', emergency: true },
      { aqi: 500, name: 'Severe', emergency: true },
    ];

    for (const c of cases) {
      const cat = getAqiCategory(c.aqi);
      expect(cat.name).toBe(c.name);
      expect(cat.isEmergency).toBe(c.emergency);
    }
  });

  it('clampAqi constrains negative, non-finite, and overflow values to 0–500', () => {
    expect(clampAqi(-20)).toBe(0);
    expect(clampAqi(Number.NaN)).toBe(0);
    expect(clampAqi(Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampAqi(640)).toBe(500);
    expect(clampAqi(212.6)).toBe(213);
  });

  it('calculatePollutantSubIndex follows official CPCB breakpoints for all 5 pollutants', () => {
    expect(calculatePollutantSubIndex('pm25', -5)).toBe(0);
    expect(calculatePollutantSubIndex('pm25', Number.NaN)).toBe(0);

    // PM2.5: 30->50, 60->100, 90->200, 120->300, 250->400, 380+->500
    expect(calculatePollutantSubIndex('pm25', 30)).toBe(50);
    expect(calculatePollutantSubIndex('pm25', 60)).toBe(100);
    expect(calculatePollutantSubIndex('pm25', 90)).toBe(200);
    expect(calculatePollutantSubIndex('pm25', 120)).toBe(300);
    expect(calculatePollutantSubIndex('pm25', 250)).toBe(400);
    expect(calculatePollutantSubIndex('pm25', 420)).toBe(500);

    // PM10: 50->50, 100->100, 250->200, 350->300, 430->400
    expect(calculatePollutantSubIndex('pm10', 50)).toBe(50);
    expect(calculatePollutantSubIndex('pm10', 100)).toBe(100);
    expect(calculatePollutantSubIndex('pm10', 250)).toBe(200);
    expect(calculatePollutantSubIndex('pm10', 350)).toBe(300);
    expect(calculatePollutantSubIndex('pm10', 430)).toBe(400);
    expect(calculatePollutantSubIndex('pm10', 700)).toBe(500);

    // NO2, SO2, O3 breakpoints
    expect(calculatePollutantSubIndex('no2', 40)).toBe(50);
    expect(calculatePollutantSubIndex('no2', 180)).toBe(200);
    expect(calculatePollutantSubIndex('so2', 80)).toBe(100);
    expect(calculatePollutantSubIndex('so2', 800)).toBe(300);
    expect(calculatePollutantSubIndex('o3', 100)).toBe(100);
    expect(calculatePollutantSubIndex('o3', 208)).toBe(300);
  });

  it('calculateIndianNaqi takes max sub-index and identifies dominant pollutant across gases & particulates', () => {
    const delhiLive = calculateIndianNaqi({
      pm25: 123.9,
      pm10: 124.3,
      no2: 33.9,
      so2: 66.0,
      o3: 143.0,
    });
    expect(delhiLive.dominantPollutant).toBe('PM2.5');
    expect(delhiLive.aqi).toBe(304);
    expect(getAqiCategory(delhiLive.aqi).name).toBe('Very Poor');

    const dustyDay = calculateIndianNaqi({
      pm25: 42,
      pm10: 290,
      no2: 20,
      so2: 10,
      o3: 35,
    });
    expect(dustyDay.dominantPollutant).toBe('PM10');
    expect(dustyDay.aqi).toBeGreaterThan(200);
    expect(dustyDay.aqi).toBeLessThan(300);

    const ozoneAfternoon = calculateIndianNaqi({
      pm25: 18,
      pm10: 32,
      no2: 25,
      so2: 12,
      o3: 195,
    });
    expect(ozoneAfternoon.dominantPollutant).toBe('O3');
    expect(ozoneAfternoon.aqi).toBeGreaterThan(250);
  });

  it('buildPollutantMetrics and scalePollutantsForAqi return all 5 pollutants with WHO/CPCB limits', () => {
    const delhi = INDIAN_CITIES.find((c) => c.id === 'delhi')!;
    const direct = buildPollutantMetrics(delhi.pollutants);
    expect(direct).toHaveLength(5);
    expect(direct[0].value).toBe(218);

    const metrics = scalePollutantsForAqi(delhi.pollutants, delhi.baseAqi, 368);
    expect(metrics).toHaveLength(5);
    expect(metrics.map((m) => m.symbol)).toEqual(['PM2.5', 'PM10', 'NO₂', 'SO₂', 'O₃']);

    const pm25 = metrics.find((m) => m.key === 'pm25')!;
    expect(pm25.value).toBe(218);
    expect(pm25.whoLimit).toBe(15);
    expect(pm25.cpcbLimit).toBe(60);
    expect(pm25.status).toBe('Critical');

    const cleanMetrics = scalePollutantsForAqi(delhi.pollutants, delhi.baseAqi, 35);
    const cleanPm25 = cleanMetrics.find((m) => m.key === 'pm25')!;
    expect(cleanPm25.value).toBeLessThan(pm25.value);
  });

  it('computeHourlyForecast and computeForecastFromSeries detect midday safest outdoor window', () => {
    const delhi = INDIAN_CITIES.find((c) => c.id === 'delhi')!;
    const forecast = computeHourlyForecast(delhi, 360);

    expect(forecast.points).toHaveLength(24);
    expect(forecast.safestWindowAvgAqi).toBeLessThan(forecast.peakWindowMaxAqi);
    expect(forecast.safestWindowLabel).toContain('PM');

    const safestPoints = forecast.points.filter((p) => p.isSafestWindow);
    expect(safestPoints).toHaveLength(4);
    expect(safestPoints.every((p) => p.hour >= 9 && p.hour <= 18)).toBe(true);

    const liveSeries = [
      210, 220, 230, 240, 260, 280, 310, 290, 250, 210, 180, 150,
      130, 115, 110, 120, 145, 185, 230, 260, 280, 275, 250, 225,
    ];
    const liveForecast = computeForecastFromSeries(liveSeries);
    expect(liveForecast.points).toHaveLength(24);
    expect(liveForecast.safestWindowLabel).toBe('12:00 PM – 3:00 PM');
  });

  it('getChecklistForContext adapts critical items across vulnerable family profiles and AQI tiers', () => {
    const asthmaSevere = getChecklistForContext('asthma', 350);
    expect(asthmaSevere.some((item) => item.id === 'asthma-inhaler' && item.critical)).toBe(true);

    const childGood = getChecklistForContext('child', 45);
    expect(childGood.some((item) => item.id === 'child-mask-size')).toBe(true);
    const commuteMask = childGood.find((item) => item.id === 'commute-mask')!;
    expect(commuteMask.critical).toBe(false);

    const seniorPoor = getChecklistForContext('senior', 260);
    expect(seniorPoor.some((item) => item.id === 'senior-walk' && item.critical)).toBe(true);

    const pregnantModerate = getChecklistForContext('pregnant', 160);
    expect(pregnantModerate.some((item) => item.id === 'pregnant-purifier' && item.critical)).toBe(true);

    const athletePoor = getChecklistForContext('athlete', 220);
    expect(athletePoor.some((item) => item.id === 'athlete-indoor' && item.critical)).toBe(true);
  });

  it('getSmartVentilationAdvice selects open-freely, timed-window, or keep-shut tiers accurately', () => {
    const open = getSmartVentilationAdvice(68, '1:00 PM – 4:00 PM');
    expect(open.tier).toBe('open-freely');
    expect(open.allowCrossVentilation).toBe(true);

    const timed = getSmartVentilationAdvice(155, '2:00 PM – 5:00 PM');
    expect(timed.tier).toBe('timed-window');
    expect(timed.allowCrossVentilation).toBe(true);
    expect(timed.safestWindowLabel).toBe('2:00 PM – 5:00 PM');

    const shut = getSmartVentilationAdvice(320, '2:00 PM – 5:00 PM');
    expect(shut.tier).toBe('keep-shut');
    expect(shut.allowCrossVentilation).toBe(false);
  });
});
