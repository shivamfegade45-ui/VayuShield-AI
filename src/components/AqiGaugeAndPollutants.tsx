/** @module components/AqiGaugeAndPollutants — Semicircle NAQI gauge, live badge, and WHO/CPCB pollutant breakdown. */
import {
  Droplets,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  AppLanguage,
  CityPreset,
  DataSourceStatus,
  FamilyProfile,
  PollutantMetric,
} from '../types/vayu';
import { clampAqi, getAqiCategory } from '../utils/aqiLogic';
import { computeGaugeGeometry } from '../utils/animationMath';
import { useCountUp } from '../hooks/useCountUp';
import {
  UI_TRANSLATIONS,
  getLocalizedCategory,
  getLocalizedCityName,
  getLocalizedPollutantText,
  getLocalizedSmogNote,
} from '../i18n/translations';

interface AqiGaugeAndPollutantsProps {
  city: CityPreset;
  activeAqi: number;
  dominantPollutant: string;
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  isCustomAqi: boolean;
  dataStatus: DataSourceStatus;
  lastUpdatedIso: string | null;
  onRefreshLive: () => void;
  profile: FamilyProfile;
  pollutants: PollutantMetric[];
  language: AppLanguage;
}

function formatUpdatedClock(iso: string | null): string {
  if (!iso) return 'Just now';
  try {
    return new Date(iso).toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return 'Just now';
  }
}

/**
 * Displays the animated semicircular Indian CPCB NAQI gauge, live Open-Meteo status
 * indicator, local meteorology, and 5 pollutant concentration cards benchmarked against WHO/CPCB limits.
 */
export function AqiGaugeAndPollutants({
  city,
  activeAqi,
  dominantPollutant,
  temperatureC,
  humidityPct,
  windKmh,
  isCustomAqi,
  dataStatus,
  lastUpdatedIso,
  onRefreshLive,
  profile,
  pollutants,
  language,
}: AqiGaugeAndPollutantsProps) {
  const t = UI_TRANSLATIONS[language].gauge;
  const clamped = clampAqi(activeAqi);
  const category = getAqiCategory(clamped);
  const localizedCat = getLocalizedCategory(category.name, language);
  const localizedCityName = getLocalizedCityName(city.id, city.name, language);
  const localizedSmogNote = city.isCustomCity
    ? t.customCitySmogNote
    : getLocalizedSmogNote(city.id, city.smogNote, language);

  const animatedAqi = useCountUp(clamped, 580);
  const {
    halfCircumference,
    dashOffset,
    needleAngleDeg,
  } = computeGaugeGeometry(animatedAqi, 96);

  const exceedsProfileThreshold = clamped > profile.safeThresholdAqi;
  const updatedClock = formatUpdatedClock(lastUpdatedIso);

  return (
    <section
      aria-label={t.title}
      className="grid gap-6 lg:grid-cols-12 items-stretch"
    >
      {/* Left Focal Anchor: Animated AQI Gauge */}
      <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#475569] dark:text-slate-400">
                <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                  {localizedCityName}, {city.state}
                </span>
                <span aria-hidden="true">·</span>
                <span>{isCustomAqi ? t.customSimulation : city.station}</span>
              </div>
              <h2 className="mt-1 font-display text-lg font-bold text-[#0F172A] dark:text-slate-50">
                {t.title}
              </h2>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${category.badgeBgClass} ${category.badgeTextClass} ${category.borderClass}`}
            >
              {category.isEmergency || exceedsProfileThreshold ? (
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{localizedCat.name}</span>
            </div>
          </div>

          {/* Live Status Indicator + Manual Refresh Button */}
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] dark:border-slate-800 pt-3"
          >
            {isCustomAqi ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D9488] dark:text-teal-300">
                {t.simulatedModeActive}
              </span>
            ) : dataStatus === 'live' ? (
              <span
                data-testid="live-status-badge"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#A7F3D0] dark:border-emerald-800/70 bg-[#ECFDF5] dark:bg-emerald-950/50 px-2.5 py-1 text-[11px] font-semibold text-[#065F46] dark:text-emerald-300 font-mono tabular-nums"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#059669] shrink-0 animate-vayu-live"
                  aria-hidden="true"
                />
                <span>{t.liveBadgePrefix} {updatedClock}</span>
              </span>
            ) : dataStatus === 'loading' ? (
              <span
                data-testid="live-status-badge"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-[#475569] dark:text-slate-300"
              >
                {t.fetchingLive}
              </span>
            ) : (
              <span
                data-testid="live-status-badge"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#FDE68A] dark:border-amber-800/70 bg-[#FFFBEB] dark:bg-amber-950/50 px-2.5 py-1 text-[11px] font-semibold text-[#92400E] dark:text-amber-300"
              >
                {t.fallbackBadge}
              </span>
            )}

            <button
              type="button"
              onClick={onRefreshLive}
              aria-label={t.refreshLiveBtn}
              disabled={dataStatus === 'loading' || isCustomAqi}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-2.5 py-1 text-xs font-medium text-[#475569] dark:text-slate-200 hover:text-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
            >
              <RefreshCw
                className={`h-3 w-3 ${dataStatus === 'loading' ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{t.refreshLiveBtn}</span>
            </button>
          </div>
        </div>

        {/* Semicircle Gauge SVG */}
        <div className="my-5 flex flex-col items-center">
          <div className="relative w-full max-w-[290px]">
            <svg
              viewBox="0 0 240 148"
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label={`AQI ${clamped} / 500, ${localizedCat.name}`}
            >
              <path
                d="M 24 120 A 96 96 0 0 1 216 120"
                fill="none"
                strokeWidth="16"
                strokeLinecap="round"
                className="stroke-[#E2E8F0] dark:stroke-slate-800"
              />

              <path
                d="M 24 120 A 96 96 0 0 1 216 120"
                fill="none"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={halfCircumference}
                strokeDashoffset={dashOffset}
                style={{
                  stroke: category.accentHex,
                  transition: 'stroke 300ms ease',
                }}
              />

              <g
                style={{
                  transform: `rotate(${needleAngleDeg}deg)`,
                  transformOrigin: '120px 120px',
                }}
              >
                <line
                  x1="120"
                  y1="120"
                  x2="120"
                  y2="36"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="stroke-[#0F172A] dark:stroke-slate-100"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="5.5"
                  className="fill-[#0F172A] dark:fill-slate-100"
                />
              </g>

              <text
                x="24"
                y="142"
                textAnchor="middle"
                className="fill-[#475569] dark:fill-slate-400 font-mono text-[10px]"
              >
                0
              </text>
              <text
                x="120"
                y="10"
                textAnchor="middle"
                className="fill-[#475569] dark:fill-slate-400 font-mono text-[10px]"
              >
                250
              </text>
              <text
                x="216"
                y="142"
                textAnchor="middle"
                className="fill-[#475569] dark:fill-slate-400 font-mono text-[10px]"
              >
                500
              </text>
            </svg>

            <div role="status" aria-live="polite" className="mt-1 flex flex-col items-center text-center">
              <span
                data-testid="active-aqi-value"
                className="font-mono tabular-nums text-5xl font-bold tracking-tight text-[#0F172A] dark:text-white"
              >
                {animatedAqi}
              </span>
              <span className="mt-1.5 text-xs font-medium text-[#475569] dark:text-slate-400">
                {t.naqiLabel} ({category.rangeLabel}) · {t.primaryPrefix} {dominantPollutant}
              </span>
            </div>
          </div>
        </div>

        {/* Weather & Risk Summary Footer */}
        <div className="space-y-3 border-t border-[#E2E8F0] dark:border-slate-800 pt-4">
          <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
            {localizedCat.riskSummary}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#475569] dark:text-slate-400 font-mono tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Thermometer className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {temperatureC}°C
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Droplets className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {humidityPct}% RH
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Wind className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {windKmh} km/h
            </span>
          </div>

          <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
            {localizedSmogNote}
          </p>
        </div>
      </div>

      {/* Right Column: 5 Pollutant Telemetry Cards */}
      <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-[#E2E8F0] dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-50">
              {t.pollutantHeading}
            </h2>
            <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
              {isCustomAqi
                ? t.pollutantSubCustom
                : dataStatus === 'live'
                  ? t.pollutantSubLive
                  : t.pollutantSubBaseline}
            </p>
          </div>
          <span className="font-mono text-xs text-[#475569] dark:text-slate-400 whitespace-nowrap">
            {t.unitsLabel}
          </span>
        </div>

        <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
          {pollutants.map((p, index) => {
            const locP = getLocalizedPollutantText(p.key, p.status, language);
            const barWidthPct = Math.min(100, Math.round((p.value / (p.cpcbLimit * 2.5)) * 100));
            const statusColor =
              p.status === 'Within WHO'
                ? 'bg-[#ECFDF5] text-[#065F46] dark:bg-emerald-950/50 dark:text-emerald-300'
                : p.status === 'Above WHO'
                  ? 'bg-[#FFFBEB] text-[#92400E] dark:bg-amber-950/50 dark:text-amber-300'
                  : p.status === 'Exceeds CPCB'
                    ? 'bg-[#FFF7ED] text-[#9A3412] dark:bg-orange-950/50 dark:text-orange-300'
                    : 'bg-[#FFF1F2] text-[#9F1239] dark:bg-rose-950/50 dark:text-rose-300';

            const barFill =
              p.status === 'Within WHO'
                ? 'bg-[#0D9488] dark:bg-emerald-500'
                : p.status === 'Above WHO'
                  ? 'bg-amber-500/80'
                  : p.status === 'Exceeds CPCB'
                    ? 'bg-orange-500/80'
                    : 'bg-rose-500/85 dark:bg-rose-500';

            return (
              <div
                key={p.key}
                className={`flex flex-col justify-between rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#CBD5E1] dark:hover:border-slate-700 ${
                  index === 0 ? 'sm:col-span-2' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-[#0F172A] dark:text-slate-50">
                        {p.symbol}
                      </span>
                      <span className="text-xs text-[#475569] dark:text-slate-400">
                        {locP.name}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
                      {locP.healthImpact}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono tabular-nums text-xl font-bold text-[#0F172A] dark:text-white">
                      {p.value}
                      <span className="ml-1 text-[11px] font-normal text-[#475569] dark:text-slate-400">
                        {p.unit}
                      </span>
                    </div>
                    <span className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold ${statusColor}`}>
                      {locP.statusLabel}
                    </span>
                  </div>
                </div>

                <div className="mt-3.5 space-y-1.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0] dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barFill}`}
                      style={{ width: `${Math.max(4, barWidthPct)}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums text-[11px] text-[#475569] dark:text-slate-400">
                    <span>
                      {t.whoLimit} {p.whoLimit} ({p.whoRatio}×)
                    </span>
                    <span>
                      {t.cpcbLimit} {p.cpcbLimit} ({p.cpcbRatio}×)
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
