/** @module components/EmergencyAlertBanner — Respiratory alert banner when AQI exceeds 300. */
import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, PhoneCall } from 'lucide-react';
import { AppLanguage } from '../types/vayu';
import { UI_TRANSLATIONS } from '../i18n/translations';

interface EmergencyAlertBannerProps {
  aqi: number;
  cityName: string;
  profileLabel: string;
  language: AppLanguage;
}

/**
 * Accessible high-severity respiratory alert banner rendered automatically whenever
 * active Indian NAQI exceeds 300 (Very Poor / Severe).
 */
export function EmergencyAlertBanner({
  aqi,
  cityName,
  profileLabel,
  language,
}: EmergencyAlertBannerProps) {
  const [expanded, setExpanded] = useState(false);

  if (aqi <= 300) {
    return null;
  }

  const isSevere = aqi > 400;
  const t = UI_TRANSLATIONS[language].emergency;

  return (
    <section
      role="alert"
      aria-live="polite"
      data-testid="emergency-alert-banner"
      className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 sm:px-6 sm:py-5 transition-colors"
    >
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#FECDD3] dark:border-rose-800/70 bg-[#FFF1F2] dark:bg-rose-950/60">
            <AlertTriangle
              className="h-4 w-4 text-[#9F1239] dark:text-rose-400"
              aria-hidden="true"
            />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-slate-50">
              <span
                className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${
                  isSevere
                    ? 'border-[#FDA4AF] bg-[#FFF1F2] text-[#881337] dark:border-rose-800 dark:bg-rose-950/70 dark:text-rose-200'
                    : 'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239] dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                {isSevere ? t.severeTitle : t.veryPoorTitle}
              </span>
              <span className="font-mono tabular-nums text-xs sm:text-sm text-[#0F172A] dark:text-slate-200">
                {cityName} {t.aqiLabel} {aqi}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
              {t.riskPrefix} <span className="font-semibold text-[#0F172A] dark:text-slate-100">{profileLabel}</span>. {t.riskSuffix}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-label={expanded ? t.hideSymptoms : t.showSymptoms}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-[#0F172A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-150 ease-out active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
        >
          <span>{expanded ? t.hideSymptoms : t.showSymptoms}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5 text-[#475569] dark:text-slate-400" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-[#475569] dark:text-slate-400" aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 grid gap-4 border-t border-[#E2E8F0] dark:border-slate-800 pt-4 sm:grid-cols-2">
          <div>
            <div className="text-xs font-semibold text-[#0F172A] dark:text-slate-100">
              {t.symptomsHeading}
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
              {t.symptomsList.map((symptom, idx) => (
                <li key={idx}>- {symptom}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col justify-between gap-2 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] dark:text-slate-100">
              <PhoneCall className="h-4 w-4 text-[#9F1239] dark:text-rose-400" aria-hidden="true" />
              <span>{t.helplinesHeading}</span>
            </div>
            <p className="font-mono tabular-nums text-xs font-semibold text-[#0F172A] dark:text-slate-200">
              {t.helplinesNumbers}
            </p>
            <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
              {t.commuteWarning}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
