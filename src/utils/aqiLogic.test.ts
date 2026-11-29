import test from 'node:test';
import assert from 'node:assert/strict';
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

test('getAqiCategory classifies Indian NAQI bands and >300 emergency threshold accurately', () => {
  assert.equal(getAqiCategory(35).name, 'Good');
  assert.equal(getAqiCategory(35).isEmergency, false);

  assert.equal(getAqiCategory(85).name, 'Satisfactory');
  assert.equal(getAqiCategory(155).name, 'Moderate');
  assert.equal(getAqiCategory(299).name, 'Poor');
  assert.equal(getAqiCategory(299).isEmergency, false);

  assert.equal(getAqiCategory(301).name, 'Very Poor');
  assert.equal(getAqiCategory(301).isEmergency, true);

  assert.equal(getAqiCategory(445).name, 'Severe');
  assert.equal(getAqiCategory(445).isEmergency, true);
});

test('calculatePollutantSubIndex follows official CPCB NAQI PM2.5 and PM10 breakpoints', () => {
  // PM2.5 breakpoints: 30->50, 60->100, 90->200, 120->300, 250->400
  assert.equal(calculatePollutantSubIndex('pm25', 30), 50);
  assert.equal(calculatePollutantSubIndex('pm25', 60), 100);
  assert.equal(calculatePollutantSubIndex('pm25', 90), 200);
  assert.equal(calculatePollutantSubIndex('pm25', 120), 300);
  assert.equal(calculatePollutantSubIndex('pm25', 250), 400);
  assert.equal(calculatePollutantSubIndex('pm25', 420), 500);

  // PM10 breakpoints: 50->50, 100->100, 250->200, 350->300, 430->400
  assert.equal(calculatePollutantSubIndex('pm10', 50), 50);
  assert.equal(calculatePollutantSubIndex('pm10', 100), 100);
  assert.equal(calculatePollutantSubIndex('pm10', 250), 200);
  assert.equal(calculatePollutantSubIndex('pm10', 350), 300);
  assert.equal(calculatePollutantSubIndex('pm10', 430), 400);
});

test('calculateIndianNaqi takes max sub-index and identifies dominant pollutant', () => {
  const delhiLive = calculateIndianNaqi({
    pm25: 123.9,
    pm10: 124.3,
    no2: 33.9,
    so2: 66.0,
    o3: 143.0,
  });
  assert.equal(delhiLive.dominantPollutant, 'PM2.5');
  assert.equal(delhiLive.aqi, 304);
  assert.equal(getAqiCategory(delhiLive.aqi).name, 'Very Poor');

  const dustyDay = calculateIndianNaqi({
    pm25: 42,
    pm10: 290,
    no2: 20,
    so2: 10,
    o3: 35,
  });
  assert.equal(dustyDay.dominantPollutant, 'PM10');
  assert.ok(dustyDay.aqi > 200 && dustyDay.aqi < 300);
});

test('clampAqi constrains inputs to valid 0-500 scale', () => {
  assert.equal(clampAqi(-20), 0);
  assert.equal(clampAqi(640), 500);
  assert.equal(clampAqi(212.6), 213);
});

test('buildPollutantMetrics and scalePollutantsForAqi return all 5 required pollutants with WHO and CPCB comparisons', () => {
  const delhi = INDIAN_CITIES.find((c) => c.id === 'delhi')!;
  const direct = buildPollutantMetrics(delhi.pollutants);
  assert.equal(direct.length, 5);
  assert.equal(direct[0].value, 218);

  const metrics = scalePollutantsForAqi(delhi.pollutants, delhi.baseAqi, 368);

  assert.equal(metrics.length, 5);
  assert.deepEqual(
    metrics.map((m) => m.symbol),
    ['PM2.5', 'PM10', 'NO₂', 'SO₂', 'O₃'],
  );

  const pm25 = metrics.find((m) => m.key === 'pm25')!;
  assert.equal(pm25.value, 218);
  assert.equal(pm25.whoLimit, 15);
  assert.equal(pm25.cpcbLimit, 60);
  assert.equal(pm25.status, 'Critical');

  const cleanMetrics = scalePollutantsForAqi(delhi.pollutants, delhi.baseAqi, 35);
  const cleanPm25 = cleanMetrics.find((m) => m.key === 'pm25')!;
  assert.ok(cleanPm25.value < pm25.value);
});

test('computeHourlyForecast and computeForecastFromSeries detect midday safest outdoor window', () => {
  const delhi = INDIAN_CITIES.find((c) => c.id === 'delhi')!;
  const forecast = computeHourlyForecast(delhi, 360);

  assert.equal(forecast.points.length, 24);
  assert.ok(forecast.safestWindowAvgAqi < forecast.peakWindowMaxAqi);
  assert.ok(forecast.safestWindowLabel.includes('PM'));

  const safestPoints = forecast.points.filter((p) => p.isSafestWindow);
  assert.equal(safestPoints.length, 4);
  assert.ok(safestPoints.every((p) => p.hour >= 9 && p.hour <= 18));

  const liveSeries = [
    210, 220, 230, 240, 260, 280, 310, 290, 250, 210, 180, 150,
    130, 115, 110, 120, 145, 185, 230, 260, 280, 275, 250, 225,
  ];
  const liveForecast = computeForecastFromSeries(liveSeries);
  assert.equal(liveForecast.points.length, 24);
  assert.equal(liveForecast.safestWindowLabel, '12:00 PM – 3:00 PM');
});

test('getChecklistForContext adapts critical items by vulnerable profile and AQI', () => {
  const asthmaSevere = getChecklistForContext('asthma', 350);
  assert.ok(asthmaSevere.some((item) => item.id === 'asthma-inhaler' && item.critical));

  const childGood = getChecklistForContext('child', 45);
  assert.ok(childGood.some((item) => item.id === 'child-mask-size'));
  const commuteMask = childGood.find((item) => item.id === 'commute-mask')!;
  assert.equal(commuteMask.critical, false);
});

test('getSmartVentilationAdvice advises opening, timed window, or keeping shut based on AQI', () => {
  const open = getSmartVentilationAdvice(68, '1:00 PM – 4:00 PM');
  assert.equal(open.tier, 'open-freely');
  assert.equal(open.allowCrossVentilation, true);

  const timed = getSmartVentilationAdvice(155, '2:00 PM – 5:00 PM');
  assert.equal(timed.tier, 'timed-window');
  assert.equal(timed.allowCrossVentilation, true);
  assert.equal(timed.safestWindowLabel, '2:00 PM – 5:00 PM');

  const shut = getSmartVentilationAdvice(320, '2:00 PM – 5:00 PM');
  assert.equal(shut.tier, 'keep-shut');
  assert.equal(shut.allowCrossVentilation, false);
});
