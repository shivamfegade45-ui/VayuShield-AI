/** @module components/ForecastChart — 24-hour winter smog forecast chart with safest outdoor window detection. */
import { useState } from 'react';
import { Clock, SunMedium, AlertCircle } from 'lucide-react';
import { AppLanguage, ForecastSummary } from '../types/vayu';
import { getAqiCategory } from '../utils/aqiLogic';
import { UI_TRANSLATIONS, getLocalizedCategory } from '../i18n/translations';

interface ForecastChartProps {
  cityName: string;
  forecast: ForecastSummary;
  language: AppLanguage;
}

/**
 * Interactive 24-hour diurnal winter smog chart highlighting the midday safest
 * outdoor window and peak smog inversion hours with keyboard-accessible hour controls.
 */
export function ForecastChart({ cityName, forecast, language }: ForecastChartProps) {
  const t = UI_TRANSLATIONS[language].forecast;
  const defaultHour = forecast.points.find((p) => p.isSafestWindow)?.hour ?? 13;
  const [activeHour, setActiveHour] = useState<number>(defaultHour);

  const selectedPoint = forecast.points[activeHour] ?? forecast.points[13];
  const selectedCategory = getAqiCategory(selectedPoint.aqi);
  const localizedSelectedCategory = getLocalizedCategory(selectedCategory.name, language);

  // SVG coordinate space
  const width = 840;
  const height = 240;
  const padLeft = 44;
  const padRight = 20;
  const padTop = 24;
  const padBottom = 34;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const yMax = Math.max(200, Math.ceil((forecast.maxAqi + 40) / 100) * 100);
  const yTicks = [0, 100, 200, 300, 400, 500].filter((t) => t <= yMax);

  const getX = (hour: number) => padLeft + (hour / 23) * chartW;
  const getY = (aqi: number) => padTop + chartH - (Math.min(yMax, Math.max(0, aqi)) / yMax) * chartH;

  const linePoints = forecast.points
    .map((p) => `${getX(p.hour).toFixed(1)},${getY(p.aqi).toFixed(1)}`)
    .join(' ');

  const areaPath = [
    `M ${getX(0).toFixed(1)} ${(padTop + chartH).toFixed(1)}`,
    ...forecast.points.map((p) => `L ${getX(p.hour).toFixed(1)} ${getY(p.aqi).toFixed(1)}`),
    `L ${getX(23).toFixed(1)} ${(padTop + chartH).toFixed(1)}`,
    'Z',
  ].join(' ');

  const stepWidth = chartW / 23;

  return (
    <section
      id="forecast"
      aria-label={`${t.headingPrefix} ${cityName}`}
      className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between border-b border-[#E2E8F0] dark:border-slate-800 pb-5">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-50">
            {t.headingPrefix} {cityName}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-slate-400 leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
          <div className="flex items-center gap-2.5 rounded-lg border border-[#A7F3D0] dark:border-emerald-800/70 bg-[#ECFDF5] dark:bg-emerald-950/40 px-3.5 py-2.5">
            <SunMedium className="h-4 w-4 shrink-0 text-[#065F46] dark:text-emerald-400" aria-hidden="true" />
            <div>
              <div className="text-[11px] font-semibold text-[#065F46] dark:text-emerald-300">
                {t.safestWindow}
              </div>
              <div className="font-mono tabular-nums text-xs font-bold text-[#0F172A] dark:text-slate-100">
                {forecast.safestWindowLabel} · {t.avgLabel} {forecast.safestWindowAvgAqi}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-lg border border-[#FECDD3] dark:border-rose-800/70 bg-[#FFF1F2] dark:bg-rose-950/40 px-3.5 py-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#9F1239] dark:text-rose-400" aria-hidden="true" />
            <div>
              <div className="text-[11px] font-semibold text-[#9F1239] dark:text-rose-300">
                {t.peakSmogHours}
              </div>
              <div className="font-mono tabular-nums text-xs font-bold text-[#0F172A] dark:text-slate-100">
                {forecast.peakWindowLabel} · {t.maxLabel} {forecast.peakWindowMaxAqi}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Hour Telemetry Readout Bar */}
      <div
        aria-live="polite"
        className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 px-4 py-3 text-xs"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <Clock className="h-3.5 w-3.5 text-[#0D9488] dark:text-teal-400" aria-hidden="true" />
          <span className="font-mono tabular-nums font-bold text-[#0F172A] dark:text-slate-100">
            {selectedPoint.label}
          </span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-slate-200">
            {t.projectedAqi} {selectedPoint.aqi} ({localizedSelectedCategory.name})
          </span>
        </div>

        <span
          className={`font-medium ${
            selectedPoint.isSafestWindow
              ? 'text-[#065F46] dark:text-emerald-400'
              : selectedPoint.isPeakSmog
                ? 'text-[#9F1239] dark:text-rose-400'
                : 'text-[#475569] dark:text-slate-400'
          }`}
        >
          {selectedPoint.isSafestWindow
            ? t.statusSafest
            : selectedPoint.isPeakSmog
              ? t.statusPeak
              : t.statusTransitional}
        </span>
      </div>

      {/* Interactive SVG Line & Window Chart */}
      <div className="mt-4 w-full overflow-x-auto">
        <div className="min-w-[580px]">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label={`24-hour AQI forecast chart for ${cityName}`}
          >
            {/* Safest Outdoor Window & Peak Smog Column Highlights */}
            {forecast.points.map((point) => {
              const xCenter = getX(point.hour);
              const rectX = Math.max(padLeft, xCenter - stepWidth / 2);
              const rectW = point.hour === 0 || point.hour === 23 ? stepWidth / 2 : stepWidth;

              if (point.isSafestWindow) {
                return (
                  <rect
                    key={`safe-${point.hour}`}
                    x={rectX}
                    y={padTop}
                    width={rectW}
                    height={chartH}
                    className="fill-emerald-500/8 dark:fill-emerald-400/10"
                  />
                );
              }
              if (point.isPeakSmog) {
                return (
                  <rect
                    key={`peak-${point.hour}`}
                    x={rectX}
                    y={padTop}
                    width={rectW}
                    height={chartH}
                    className="fill-rose-500/7 dark:fill-rose-400/8"
                  />
                );
              }
              return null;
            })}

            {/* Horizontal Gridlines & Y-Axis Labels */}
            {yTicks.map((tick) => {
              const y = getY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    strokeDasharray={tick === 300 ? '4 4' : undefined}
                    className={
                      tick === 300
                        ? 'stroke-rose-300 dark:stroke-rose-500/50'
                        : 'stroke-[#E2E8F0] dark:stroke-slate-800'
                    }
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-[#475569] dark:fill-slate-400 font-mono text-[10px]"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Subtle Flat Area & Curve */}
            <path d={areaPath} fill="#0D9488" fillOpacity="0.05" />
            <polyline
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={linePoints}
              className="stroke-[#0D9488] dark:stroke-teal-400"
            />

            {/* Active Crosshair */}
            <line
              x1={getX(selectedPoint.hour)}
              y1={padTop}
              x2={getX(selectedPoint.hour)}
              y2={padTop + chartH}
              strokeDasharray="3 3"
              className="stroke-slate-400 dark:stroke-slate-500"
            />

            {/* Data Nodes & Interactive Hit Columns */}
            {forecast.points.map((point) => {
              const cx = getX(point.hour);
              const cy = getY(point.aqi);
              const isSelected = point.hour === activeHour;
              return (
                <g key={point.hour}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 5.5 : point.isSafestWindow ? 3.5 : 2.5}
                    className={
                      isSelected
                        ? 'fill-slate-900 dark:fill-white stroke-teal-500 stroke-2'
                        : point.isSafestWindow
                          ? 'fill-emerald-600 dark:fill-emerald-400'
                          : point.isPeakSmog
                            ? 'fill-rose-600 dark:fill-rose-400'
                            : 'fill-teal-600 dark:fill-teal-400'
                    }
                  />
                  {/* X-Axis Hour Labels every 3 hours */}
                  {point.hour % 3 === 0 && (
                    <text
                      x={cx}
                      y={height - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]"
                    >
                      {point.shortLabel}
                    </text>
                  )}
                  <rect
                    x={cx - stepWidth / 2}
                    y={padTop}
                    width={stepWidth}
                    height={chartH + 22}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setActiveHour(point.hour)}
                    onClick={() => setActiveHour(point.hour)}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Accessible Keyboard Hour Selector Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] dark:border-slate-800 pt-4">
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#475569] dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#ECFDF5] border border-[#A7F3D0]" aria-hidden="true" />
            {t.safestWindow}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#FFF1F2] border border-[#FECDD3]" aria-hidden="true" />
            {t.peakSmogHours}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {[6, 9, 13, 15, 20].map((hr) => {
            const label = forecast.points[hr]?.label ?? '';
            return (
              <button
                key={hr}
                type="button"
                onClick={() => setActiveHour(hr)}
                aria-pressed={activeHour === hr}
                aria-label={`${label}: ${t.projectedAqi} ${forecast.points[hr]?.aqi ?? ''}`}
                className={`min-h-8 rounded-md border px-2.5 py-1 font-mono text-[11px] transition-all duration-150 ease-out active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                  activeHour === hr
                    ? 'border-[#0D9488] bg-[#0D9488] text-white'
                    : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 text-[#475569] dark:text-slate-300 hover:text-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {label.replace(':00 ', '')}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
