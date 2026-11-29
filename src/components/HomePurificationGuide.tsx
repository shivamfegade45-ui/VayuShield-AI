/** @module components/HomePurificationGuide — Low-cost indoor air purification checklist, ventilation timer, and plant cards. */
import { Clock, Home, Leaf, RotateCcw, ShieldCheck, Wind } from 'lucide-react';
import { AppLanguage } from '../types/vayu';
import { getSmartVentilationAdvice } from '../utils/aqiLogic';
import { UI_TRANSLATIONS } from '../i18n/translations';

interface HomePurificationGuideProps {
  cityName: string;
  aqi: number;
  safestWindowLabel: string;
  checkedIds: Record<string, boolean>;
  onToggleItem: (id: string) => void;
  onReset: () => void;
  language: AppLanguage;
}

/**
 * Renders the Low-Cost Home Air Purification Guide featuring a dynamic city-aware
 * ventilation timer, interactive Indian household checklist with Home Protection Score,
 * and NASA-studied indoor air purifying plant cards.
 */
export function HomePurificationGuide({
  cityName,
  aqi,
  safestWindowLabel,
  checkedIds,
  onToggleItem,
  onReset,
  language,
}: HomePurificationGuideProps) {
  const t = UI_TRANSLATIONS[language].homeGuide;
  const advice = getSmartVentilationAdvice(aqi, safestWindowLabel);
  const tierCopy = t.ventilation.tiers[advice.tier];

  const totalCount = t.items.length;
  const completedCount = t.items.filter((item) => Boolean(checkedIds[item.id])).length;
  const scorePct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const ventilationStyles =
    advice.tier === 'open-freely'
      ? {
          badge:
            'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
          icon: 'text-[#065F46] dark:text-emerald-400',
        }
      : advice.tier === 'timed-window'
        ? {
            badge:
              'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
            icon: 'text-[#92400E] dark:text-amber-400',
          }
        : {
            badge:
              'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239] dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
            icon: 'text-[#9F1239] dark:text-rose-400',
          };

  return (
    <section
      id="home-guide"
      aria-label={t.heading}
      className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7"
    >
      {/* Section Header */}
      <div className="border-b border-[#E2E8F0] dark:border-slate-800 pb-5">
        <div className="flex items-center gap-2">
          <Home className="h-5 w-5 text-[#0D9488] dark:text-teal-400 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-50">
            {t.heading}
          </h2>
        </div>
        <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-slate-400 leading-relaxed">
          {t.subtitle}
        </p>
      </div>

      {/* Smart Ventilation Timer Tip */}
      <div
        data-testid="smart-ventilation-tip"
        aria-live="polite"
        className="mt-5 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 sm:p-5 transition-colors"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <Wind className={`mt-0.5 h-4 w-4 shrink-0 ${ventilationStyles.icon}`} aria-hidden="true" />
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:text-slate-300">
                  {t.ventilation.heading}
                </span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="font-mono tabular-nums text-[11px] font-semibold text-[#0F172A] dark:text-slate-200">
                  {cityName} · AQI {advice.aqi}
                </span>
              </div>
              <h3 className="mt-1 font-display text-sm sm:text-base font-bold text-[#0F172A] dark:text-slate-50">
                {tierCopy.headline}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                {tierCopy.guidance}{' '}
                <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-white whitespace-nowrap">
                  {advice.safestWindowLabel}
                </span>
                .
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start">
            <span
              data-testid="ventilation-tier-badge"
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${ventilationStyles.badge}`}
            >
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{tierCopy.badge}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Two-Column Interactive Guide */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12 items-start">
        {/* Left: Interactive Indian Household Checklist + Home Protection Score */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0D9488] dark:text-teal-400 shrink-0" aria-hidden="true" />
                <h3 className="font-display text-sm sm:text-base font-bold text-[#0F172A] dark:text-slate-50">
                  {t.checklistTitle}
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
                {t.checklistSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={onReset}
              disabled={completedCount === 0}
              aria-label={t.resetBtn}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-2.5 py-1 text-xs font-medium text-[#475569] dark:text-slate-300 hover:text-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{t.resetBtn}</span>
            </button>
          </div>

          {/* Home Protection Score Meter */}
          <div aria-live="polite" className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                {t.scoreLabel}
              </span>
              <span
                data-testid="home-protection-score"
                className="font-mono tabular-nums font-bold text-[#0D9488] dark:text-teal-400"
              >
                {scorePct}% · {completedCount} / {totalCount} {t.completedSuffix}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0] dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-[#0D9488] dark:bg-teal-500 transition-all duration-300"
                style={{ width: `${scorePct}%` }}
              />
            </div>
          </div>

          {/* Checklist Actions */}
          <ul className="space-y-2.5">
            {t.items.map((item) => {
              const checked = Boolean(checkedIds[item.id]);
              return (
                <li key={item.id}>
                  <label
                    className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-all duration-200 ease-out hover:-translate-y-0.5 ${
                      checked
                        ? 'border-[#99F6E4] dark:border-teal-800/70 bg-[#F0FDFA] dark:bg-teal-950/35 hover:border-[#5EEAD4]'
                        : 'border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 hover:border-[#CBD5E1] dark:hover:border-slate-700 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      aria-label={item.text}
                      checked={checked}
                      onChange={() => onToggleItem(item.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0D9488] accent-[#0D9488] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-xs sm:text-sm font-medium ${
                            checked
                              ? 'line-through text-[#475569] dark:text-slate-400'
                              : 'text-[#0F172A] dark:text-slate-100'
                          }`}
                        >
                          {item.text}
                        </span>
                        <span className="rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-[#475569] dark:text-slate-300 whitespace-nowrap shrink-0">
                          {item.costLabel}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right: NASA-Approved Air Purifying Plants Mini-Cards */}
        <div className="lg:col-span-6 space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <Leaf className="h-4 w-4 text-[#0D9488] dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <h3 className="font-display text-sm sm:text-base font-bold text-[#0F172A] dark:text-slate-50">
                {t.plantsTitle}
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
              {t.plantsSubtitle}
            </p>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            {t.plants.map((plant) => (
              <article
                key={plant.id}
                data-testid={`plant-card-${plant.id}`}
                className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#CBD5E1] dark:hover:border-slate-700"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-sm font-bold text-[#0F172A] dark:text-slate-50">
                        {plant.name}
                      </h4>
                      <div className="text-[11px] italic text-[#475569] dark:text-slate-400">
                        {plant.botanicalName}
                      </div>
                    </div>
                    <span className="rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-[#475569] dark:text-slate-300 whitespace-nowrap shrink-0">
                      {plant.lightLevel}
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="text-[11px] font-medium text-[#475569] dark:text-slate-400 mb-1.5">
                      {t.reducesLabel}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {plant.pollutants.map((pol) => (
                        <span
                          key={pol}
                          className="rounded-md border border-[#A7F3D0] dark:border-emerald-800/60 bg-[#ECFDF5] dark:bg-emerald-950/50 px-2 py-0.5 text-[11px] font-medium text-[#065F46] dark:text-emerald-300"
                        >
                          {pol}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="mt-3.5 border-t border-[#E2E8F0] dark:border-slate-800/80 pt-3 text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                  {plant.careTip}
                </p>
              </article>
            ))}
          </div>

          <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
            {t.plantsFootnote}
          </p>
        </div>
      </div>
    </section>
  );
}
