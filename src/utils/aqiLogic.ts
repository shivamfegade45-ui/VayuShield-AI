import {
  AqiCategoryInfo,
  ChecklistItem,
  CityPreset,
  FamilyProfileId,
  ForecastSummary,
  HourlyForecastPoint,
  PollutantBase,
  PollutantMetric,
  VentilationAdvice,
} from '../types/vayu';

/** WHO 2021 24-hour / short-term air quality guideline thresholds (µg/m³). */
export const WHO_24H_LIMITS: Record<keyof PollutantBase, number> = {
  pm25: 15,
  pm10: 45,
  no2: 25,
  so2: 40,
  o3: 100,
};

/** India CPCB National Ambient Air Quality Standards (24-hour limits, µg/m³). */
export const CPCB_24H_LIMITS: Record<keyof PollutantBase, number> = {
  pm25: 60,
  pm10: 100,
  no2: 80,
  so2: 80,
  o3: 100,
};

/**
 * Clamps any numeric AQI value into the valid 0–500 Indian NAQI scale.
 * Returns `0` for non-finite inputs such as `NaN` or `Infinity`.
 */
export function clampAqi(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(500, Math.round(value)));
}

/**
 * Indian National Air Quality Index (NAQI / CPCB) classification
 * Emergency banner triggers when AQI > 300 (Very Poor / Severe).
 */
export function getAqiCategory(rawAqi: number): AqiCategoryInfo {
  const aqi = clampAqi(rawAqi);

  if (aqi <= 50) {
    return {
      name: 'Good',
      rangeLabel: '0–50',
      riskSummary: 'Minimal health impact. Outdoor ventilation and normal activities are safe.',
      isEmergency: false,
      accentHex: '#059669',
      badgeTextClass: 'text-[#065F46] dark:text-emerald-300',
      badgeBgClass: 'bg-[#ECFDF5] dark:bg-emerald-950/60',
      borderClass: 'border-[#A7F3D0] dark:border-emerald-800/70',
      gaugeStrokeClass: 'stroke-emerald-600 dark:stroke-emerald-400',
    };
  }

  if (aqi <= 100) {
    return {
      name: 'Satisfactory',
      rangeLabel: '51–100',
      riskSummary: 'Minor breathing discomfort possible for ultra-sensitive respiratory groups.',
      isEmergency: false,
      accentHex: '#0D9488',
      badgeTextClass: 'text-[#115E59] dark:text-teal-300',
      badgeBgClass: 'bg-[#F0FDFA] dark:bg-teal-950/60',
      borderClass: 'border-[#99F6E4] dark:border-teal-800/70',
      gaugeStrokeClass: 'stroke-teal-600 dark:stroke-teal-400',
    };
  }

  if (aqi <= 200) {
    return {
      name: 'Moderate',
      rangeLabel: '101–200',
      riskSummary: 'Breathing discomfort to people with asthma, children, and older adults.',
      isEmergency: false,
      accentHex: '#D97706',
      badgeTextClass: 'text-[#92400E] dark:text-amber-300',
      badgeBgClass: 'bg-[#FFFBEB] dark:bg-amber-950/60',
      borderClass: 'border-[#FDE68A] dark:border-amber-800/70',
      gaugeStrokeClass: 'stroke-amber-600 dark:stroke-amber-400',
    };
  }

  if (aqi <= 300) {
    return {
      name: 'Poor',
      rangeLabel: '201–300',
      riskSummary: 'Prolonged exposure causes breathing discomfort across most healthy individuals.',
      isEmergency: false,
      accentHex: '#C2410C',
      badgeTextClass: 'text-[#9A3412] dark:text-orange-300',
      badgeBgClass: 'bg-[#FFF7ED] dark:bg-orange-950/60',
      borderClass: 'border-[#FED7AA] dark:border-orange-800/70',
      gaugeStrokeClass: 'stroke-orange-600 dark:stroke-orange-400',
    };
  }

  if (aqi <= 400) {
    return {
      name: 'Very Poor',
      rangeLabel: '301–400',
      riskSummary: 'Respiratory illness risk on prolonged exposure. Vulnerable groups must stay indoors.',
      isEmergency: true,
      accentHex: '#E11D48',
      badgeTextClass: 'text-[#9F1239] dark:text-rose-300',
      badgeBgClass: 'bg-[#FFF1F2] dark:bg-rose-950/60',
      borderClass: 'border-[#FECDD3] dark:border-rose-800/80',
      gaugeStrokeClass: 'stroke-rose-600 dark:stroke-rose-400',
    };
  }

  return {
    name: 'Severe',
    rangeLabel: '401–500',
    riskSummary: 'Health emergency. Affects healthy people and seriously impacts existing respiratory/cardiac patients.',
    isEmergency: true,
    accentHex: '#BE123C',
    badgeTextClass: 'text-[#881337] dark:text-rose-200',
    badgeBgClass: 'bg-[#FFF1F2] dark:bg-rose-950/80',
    borderClass: 'border-[#FDA4AF] dark:border-rose-800',
    gaugeStrokeClass: 'stroke-rose-700 dark:stroke-rose-400',
  };
}

function getPollutantStatus(
  value: number,
  whoLimit: number,
  cpcbLimit: number,
): PollutantMetric['status'] {
  if (value <= whoLimit) return 'Within WHO';
  if (value <= cpcbLimit) return 'Above WHO';
  if (value <= cpcbLimit * 2) return 'Exceeds CPCB';
  return 'Critical';
}

export interface NaqiBreakpoint {
  cLow: number;
  cHigh: number;
  iLow: number;
  iHigh: number;
}

/**
 * Official CPCB National Air Quality Index (NAQI) continuous breakpoints
 */
export const CPCB_NAQI_BREAKPOINTS: Record<keyof PollutantBase, NaqiBreakpoint[]> = {
  pm25: [
    { cLow: 0, cHigh: 30, iLow: 0, iHigh: 50 },
    { cLow: 30, cHigh: 60, iLow: 51, iHigh: 100 },
    { cLow: 60, cHigh: 90, iLow: 101, iHigh: 200 },
    { cLow: 90, cHigh: 120, iLow: 201, iHigh: 300 },
    { cLow: 120, cHigh: 250, iLow: 301, iHigh: 400 },
    { cLow: 250, cHigh: 380, iLow: 401, iHigh: 500 },
  ],
  pm10: [
    { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
    { cLow: 50, cHigh: 100, iLow: 51, iHigh: 100 },
    { cLow: 100, cHigh: 250, iLow: 101, iHigh: 200 },
    { cLow: 250, cHigh: 350, iLow: 201, iHigh: 300 },
    { cLow: 350, cHigh: 430, iLow: 301, iHigh: 400 },
    { cLow: 430, cHigh: 600, iLow: 401, iHigh: 500 },
  ],
  no2: [
    { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
    { cLow: 40, cHigh: 80, iLow: 51, iHigh: 100 },
    { cLow: 80, cHigh: 180, iLow: 101, iHigh: 200 },
    { cLow: 180, cHigh: 280, iLow: 201, iHigh: 300 },
    { cLow: 280, cHigh: 400, iLow: 301, iHigh: 400 },
    { cLow: 400, cHigh: 520, iLow: 401, iHigh: 500 },
  ],
  so2: [
    { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
    { cLow: 40, cHigh: 80, iLow: 51, iHigh: 100 },
    { cLow: 80, cHigh: 380, iLow: 101, iHigh: 200 },
    { cLow: 380, cHigh: 800, iLow: 201, iHigh: 300 },
    { cLow: 800, cHigh: 1600, iLow: 301, iHigh: 400 },
    { cLow: 1600, cHigh: 2400, iLow: 401, iHigh: 500 },
  ],
  o3: [
    { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
    { cLow: 50, cHigh: 100, iLow: 51, iHigh: 100 },
    { cLow: 100, cHigh: 168, iLow: 101, iHigh: 200 },
    { cLow: 168, cHigh: 208, iLow: 201, iHigh: 300 },
    { cLow: 208, cHigh: 748, iLow: 301, iHigh: 400 },
    { cLow: 748, cHigh: 1000, iLow: 401, iHigh: 500 },
  ],
};

/**
 * Computes the individual CPCB NAQI sub-index (0–500) for a single pollutant
 * concentration (µg/m³) via piecewise linear breakpoint interpolation.
 */
export function calculatePollutantSubIndex(
  pollutant: keyof PollutantBase,
  concentration: number,
): number {
  if (!Number.isFinite(concentration) || concentration <= 0) return 0;
  const bands = CPCB_NAQI_BREAKPOINTS[pollutant];
  for (const band of bands) {
    if (concentration <= band.cHigh) {
      const sub =
        ((band.iHigh - band.iLow) / (band.cHigh - band.cLow)) *
          (concentration - band.cLow) +
        band.iLow;
      return clampAqi(sub);
    }
  }
  return 500;
}

/**
 * Calculates the composite Indian National Air Quality Index (`max` of sub-indices)
 * and identifies the dominant pollutant driving the headline score.
 */
export function calculateIndianNaqi(readings: Partial<PollutantBase>): {
  aqi: number;
  dominantPollutant: 'PM2.5' | 'PM10' | 'NO2' | 'SO2' | 'O3';
  subIndices: Record<keyof PollutantBase, number>;
} {
  const pm25Sub = calculatePollutantSubIndex('pm25', readings.pm25 ?? 0);
  const pm10Sub = calculatePollutantSubIndex('pm10', readings.pm10 ?? 0);
  const no2Sub = calculatePollutantSubIndex('no2', readings.no2 ?? 0);
  const so2Sub = calculatePollutantSubIndex('so2', readings.so2 ?? 0);
  const o3Sub = calculatePollutantSubIndex('o3', readings.o3 ?? 0);

  const subIndices: Record<keyof PollutantBase, number> = {
    pm25: pm25Sub,
    pm10: pm10Sub,
    no2: no2Sub,
    so2: so2Sub,
    o3: o3Sub,
  };

  const candidates: Array<{ label: 'PM2.5' | 'PM10' | 'NO2' | 'SO2' | 'O3'; val: number }> = [
    { label: 'PM2.5', val: pm25Sub },
    { label: 'PM10', val: pm10Sub },
    { label: 'NO2', val: no2Sub },
    { label: 'SO2', val: so2Sub },
    { label: 'O3', val: o3Sub },
  ];

  let best = candidates[0];
  for (const c of candidates) {
    if (c.val > best.val) {
      best = c;
    }
  }

  return {
    aqi: clampAqi(best.val),
    dominantPollutant: best.label,
    subIndices,
  };
}

const POLLUTANT_DEFS: Array<{
  key: keyof PollutantBase;
  symbol: string;
  name: string;
  unit: string;
  exponent: number;
  healthImpact: string;
}> = [
  {
    key: 'pm25',
    symbol: 'PM2.5',
    name: 'Fine Particulate Matter',
    unit: 'µg/m³',
    exponent: 1.0,
    healthImpact: 'Penetrates deep alveoli and enters systemic circulation.',
  },
  {
    key: 'pm10',
    symbol: 'PM10',
    name: 'Coarse Inhalable Dust',
    unit: 'µg/m³',
    exponent: 0.92,
    healthImpact: 'Irritates upper airways, nasal passages, and bronchi.',
  },
  {
    key: 'no2',
    symbol: 'NO₂',
    name: 'Nitrogen Dioxide',
    unit: 'µg/m³',
    exponent: 0.65,
    healthImpact: 'Triggers airway inflammation and worsens asthma attacks.',
  },
  {
    key: 'so2',
    symbol: 'SO₂',
    name: 'Sulfur Dioxide',
    unit: 'µg/m³',
    exponent: 0.55,
    healthImpact: 'Causes bronchial constriction during cold winter mornings.',
  },
  {
    key: 'o3',
    symbol: 'O₃',
    name: 'Ground-Level Ozone',
    unit: 'µg/m³',
    exponent: 0.4,
    healthImpact: 'Reduces lung function during afternoon sunlight peaks.',
  },
];

/**
 * Formats raw pollutant telemetry against WHO 2021 and CPCB 24-hour safety limits.
 */
export function buildPollutantMetrics(values: PollutantBase): PollutantMetric[] {
  return POLLUTANT_DEFS.map((def) => {
    const val = Math.max(0, Math.round(values[def.key]));
    const whoLimit = WHO_24H_LIMITS[def.key];
    const cpcbLimit = CPCB_24H_LIMITS[def.key];
    return {
      key: def.key,
      symbol: def.symbol,
      name: def.name,
      value: val,
      unit: def.unit,
      whoLimit,
      cpcbLimit,
      whoRatio: Number((val / whoLimit).toFixed(1)),
      cpcbRatio: Number((val / cpcbLimit).toFixed(1)),
      status: getPollutantStatus(val, whoLimit, cpcbLimit),
      healthImpact: def.healthImpact,
    };
  });
}

/**
 * Scales baseline city pollutant concentrations proportionally for Custom AQI
 * simulation mode using pollutant-specific atmospheric dispersion exponents.
 */
export function scalePollutantsForAqi(
  basePollutants: PollutantBase,
  baseAqi: number,
  targetAqi: number,
): PollutantMetric[] {
  const safeBase = Math.max(25, baseAqi);
  const ratio = clampAqi(targetAqi) / safeBase;

  const exp = Object.fromEntries(POLLUTANT_DEFS.map((d) => [d.key, d.exponent])) as Record<
    keyof PollutantBase,
    number
  >;

  const scaledValues: PollutantBase = {
    pm25: Math.max(1, Math.round(basePollutants.pm25 * Math.pow(ratio, exp.pm25))),
    pm10: Math.max(1, Math.round(basePollutants.pm10 * Math.pow(ratio, exp.pm10))),
    no2: Math.max(1, Math.round(basePollutants.no2 * Math.pow(ratio, exp.no2))),
    so2: Math.max(1, Math.round(basePollutants.so2 * Math.pow(ratio, exp.so2))),
    o3: Math.max(1, Math.round(basePollutants.o3 * Math.pow(ratio, exp.o3))),
  };

  return buildPollutantMetrics(scaledValues);
}

/** Formats a 0–23 hour index as a 12-hour clock label (e.g., `1:00 PM`). */
export function formatHourLabel(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const suffix = normalized >= 12 ? 'PM' : 'AM';
  const hour12 = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${hour12}:00 ${suffix}`;
}

/** Formats a 0–23 hour index as a compact axis tick label (e.g., `1p`). */
export function formatShortHour(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const suffix = normalized >= 12 ? 'p' : 'a';
  const hour12 = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${hour12}${suffix}`;
}

/**
 * Analyzes a 24-hour AQI series to identify the safest 4-hour daylight outdoor
 * window (9 AM – 6 PM) and the highest 4-hour winter smog inversion peak window.
 */
export function computeForecastFromSeries(hourlyAqis: number[]): ForecastSummary {
  const rawSeries = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    aqi: clampAqi(hourlyAqis[hour] ?? hourlyAqis[hourlyAqis.length - 1] ?? 100),
  }));

  // Find best 4-hour contiguous daylight window (between 9 AM and 6 PM)
  let bestStart = 12;
  let bestAvg = Infinity;
  for (let start = 9; start <= 15; start++) {
    const slice = rawSeries.slice(start, start + 4);
    const avg = slice.reduce((acc, p) => acc + p.aqi, 0) / slice.length;
    if (avg < bestAvg) {
      bestAvg = avg;
      bestStart = start;
    }
  }
  const bestEnd = bestStart + 3;

  // Find worst 4-hour contiguous smog peak across the 24h cycle
  let worstStart = 6;
  let worstAvg = -1;
  for (let start = 0; start <= 20; start++) {
    const slice = rawSeries.slice(start, start + 4);
    const avg = slice.reduce((acc, p) => acc + p.aqi, 0) / slice.length;
    if (avg > worstAvg) {
      worstAvg = avg;
      worstStart = start;
    }
  }
  const worstEnd = worstStart + 3;

  const avgAqi = rawSeries.reduce((acc, p) => acc + p.aqi, 0) / rawSeries.length;

  const points: HourlyForecastPoint[] = rawSeries.map(({ hour, aqi }) => {
    const isSafestWindow = hour >= bestStart && hour <= bestEnd;
    const isPeakSmog =
      (hour >= worstStart && hour <= worstEnd && !isSafestWindow) ||
      (aqi >= Math.max(220, avgAqi * 1.15) && !isSafestWindow);

    return {
      hour,
      label: formatHourLabel(hour),
      shortLabel: formatShortHour(hour),
      aqi,
      category: getAqiCategory(aqi).name,
      isSafestWindow,
      isPeakSmog,
    };
  });

  const allAqis = points.map((p) => p.aqi);
  const peakSlice = points.slice(worstStart, worstEnd + 1);

  return {
    points,
    safestWindowLabel: `${formatHourLabel(bestStart)} – ${formatHourLabel(bestEnd)}`,
    safestWindowAvgAqi: Math.round(bestAvg),
    peakWindowLabel: `${formatHourLabel(worstStart)} – ${formatHourLabel(worstEnd)}`,
    peakWindowMaxAqi: Math.max(...peakSlice.map((p) => p.aqi)),
    minAqi: Math.min(...allAqis),
    maxAqi: Math.max(...allAqis),
  };
}

/**
 * Generates a fallback 24-hour diurnal forecast from a city's hourly multipliers
 * and active target AQI when live hourly telemetry is unavailable.
 */
export function computeHourlyForecast(
  city: CityPreset,
  currentAqi: number,
): ForecastSummary {
  const clampedTarget = clampAqi(currentAqi);
  const series = city.hourlyMultipliers.map((mult) => clampAqi(clampedTarget * mult));
  return computeForecastFromSeries(series);
}

/**
 * Builds a risk-ranked Commute & School Readiness checklist tailored to the
 * selected vulnerable family profile and active Indian NAQI severity.
 */
export function getChecklistForContext(
  profileId: FamilyProfileId,
  rawAqi: number,
): ChecklistItem[] {
  const aqi = clampAqi(rawAqi);
  const isSevere = aqi > 300;
  const isPoor = aqi > 200;

  const items: ChecklistItem[] = [
    {
      id: 'commute-mask',
      category: 'Commute',
      text: isPoor
        ? 'Fit-test certified N95 / N99 respirator before stepping out'
        : 'Keep a NIOSH/BIS-certified N95 mask in commute bag',
      detail: 'Ensure zero air gap around the nose bridge; surgical or cloth masks do not block PM2.5.',
      critical: isPoor,
    },
    {
      id: 'commute-recirculate',
      category: 'Commute',
      text: 'Switch vehicle cabin AC to internal recirculation mode',
      detail: 'Prevents roadside exhaust NO₂ and brake dust from entering car or cab vents.',
      critical: isSevere,
    },
    {
      id: 'school-timing',
      category: 'School & Family',
      text: isSevere
        ? 'Request indoor recess / cancel early-morning outdoor assembly'
        : 'Schedule essential errands during afternoon dispersion window',
      detail: 'Morning inversion concentrates ground-level smog between 6:00 AM and 9:30 AM.',
      critical: isSevere,
    },
    {
      id: 'home-seal',
      category: 'School & Family',
      text: 'Seal window gaps & delay cross-ventilation until midday peak dispersion',
      detail: 'Use damp draft stoppers along balcony doors when outdoor AQI exceeds 200.',
      critical: isPoor,
    },
    {
      id: 'hydration-saline',
      category: 'Emergency Kit',
      text: 'Carry sterile saline nasal spray & warm hydration flask',
      detail: 'Flushes trapped particulate matter from nasal mucosa after outdoor transit.',
      critical: false,
    },
  ];

  if (profileId === 'asthma') {
    items.unshift({
      id: 'asthma-inhaler',
      category: 'Emergency Kit',
      text: 'Pack quick-relief bronchodilator (SABA) inhaler & spacer',
      detail: 'Keep within arm’s reach during commute; check dose counter before leaving home.',
      critical: true,
    });
  } else if (profileId === 'child') {
    items.unshift({
      id: 'child-mask-size',
      category: 'School & Family',
      text: 'Verify child-sized N95 ear-loop tension & spare mask in school bag',
      detail: 'Adult masks leak around a child’s jawline; pack a clean replacement for bus return.',
      critical: true,
    });
  } else if (profileId === 'senior') {
    items.unshift({
      id: 'senior-walk',
      category: 'School & Family',
      text: 'Shift morning walk indoors or to 1:00 PM – 4:00 PM window',
      detail: 'Cold morning air + PM2.5 spikes increase cardiac workload and airway resistance.',
      critical: true,
    });
  } else if (profileId === 'pregnant') {
    items.unshift({
      id: 'pregnant-purifier',
      category: 'Emergency Kit',
      text: 'Run HEPA H13 air purifier continuously in bedroom',
      detail: 'Maintaining indoor PM2.5 below 25 µg/m³ reduces maternal oxidative stress.',
      critical: true,
    });
  } else if (profileId === 'athlete') {
    items.unshift({
      id: 'athlete-indoor',
      category: 'Commute',
      text: isPoor
        ? 'Move high-intensity cardio indoors with filtered air'
        : 'Cap outdoor intervals to low-traffic green corridors in midday window',
      detail: 'Heavy mouth breathing bypasses nasal filtration and multiplies PM2.5 deposition.',
      critical: isPoor,
    });
  }

  return items;
}

/**
 * Determines whether household exterior windows can be opened freely, opened briefly
 * during the safest midday window, or kept sealed based on live NAQI.
 */
export function getSmartVentilationAdvice(
  rawAqi: number,
  safestWindowLabel: string,
): VentilationAdvice {
  const aqi = clampAqi(rawAqi);

  if (aqi <= 100) {
    return {
      tier: 'open-freely',
      aqi,
      safestWindowLabel,
      allowCrossVentilation: true,
    };
  }

  if (aqi <= 200) {
    return {
      tier: 'timed-window',
      aqi,
      safestWindowLabel,
      allowCrossVentilation: true,
    };
  }

  return {
    tier: 'keep-shut',
    aqi,
    safestWindowLabel,
    allowCrossVentilation: false,
  };
}
