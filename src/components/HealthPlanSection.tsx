/** @module components/HealthPlanSection — Gemini AI 4-pillar daily health plan and loading skeleton. */
import {
  Activity,
  Apple,
  Home,
  RefreshCw,
  Shield,
  AlertTriangle,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  AppLanguage,
  AuthSession,
  HealthPlanPillar,
  PersonalizedHealthPlan,
} from '../types/vayu';
import { UI_TRANSLATIONS } from '../i18n/translations';

interface HealthPlanSectionProps {
  cityName: string;
  aqi: number;
  profileLabel: string;
  plan: PersonalizedHealthPlan | null;
  loading: boolean;
  error: string | null;
  onRegenerate: () => void;
  language: AppLanguage;
  session?: AuthSession | null;
}

function PriorityTag({
  priority,
  label,
}: {
  priority: HealthPlanPillar['priority'];
  label: string;
}) {
  const tone =
    priority === 'Essential'
      ? 'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239] dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300'
      : priority === 'High'
        ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300'
        : 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300';

  return (
    <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${tone}`}>
      {label}
    </span>
  );
}

/**
 * Renders the Gemini-generated 4-pillar daily family protection plan with smooth
 * shimmer skeleton states, error recovery, and personalized greeting badges.
 */
export function HealthPlanSection({
  cityName,
  aqi,
  profileLabel,
  plan,
  loading,
  error,
  onRegenerate,
  language,
  session,
}: HealthPlanSectionProps) {
  const t = UI_TRANSLATIONS[language].healthPlan;
  const tAuth = UI_TRANSLATIONS[language].auth;

  const pillars: Array<{
    key: string;
    label: string;
    icon: typeof Shield;
    data?: HealthPlanPillar;
  }> = [
    {
      key: 'mask',
      label: t.pillars.mask,
      icon: Shield,
      data: plan?.maskGuidance,
    },
    {
      key: 'outdoor',
      label: t.pillars.outdoor,
      icon: Activity,
      data: plan?.outdoorActivity,
    },
    {
      key: 'indoor',
      label: t.pillars.indoor,
      icon: Home,
      data: plan?.indoorAirCare,
    },
    {
      key: 'diet',
      label: t.pillars.diet,
      icon: Apple,
      data: plan?.dietHydration,
    },
  ];

  return (
    <section
      id="action-plan"
      aria-label={t.heading}
      className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#E2E8F0] dark:border-slate-800 pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-50">
              {t.heading}
            </h2>
            {session && (
              <span className="inline-flex items-center rounded-md border border-[#99F6E4] dark:border-teal-800/70 bg-[#F0FDFA] dark:bg-teal-950/40 px-2.5 py-0.5 text-xs font-semibold text-[#0F766E] dark:text-teal-300">
                {tAuth.hiPrefix} {session.isGuest ? tAuth.guestName : session.name}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-slate-400">
            {t.tailoredPrefix}{' '}
            <span className="font-semibold text-[#0F172A] dark:text-slate-200">{profileLabel}</span>{' '}
            {t.inWord}{' '}
            <span className="font-semibold text-[#0F172A] dark:text-slate-200">{cityName}</span>{' '}
            <span className="font-mono tabular-nums">(AQI {aqi})</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onRegenerate}
          disabled={loading}
          aria-label={loading ? t.generatingBtn : t.regenerateBtn}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{loading ? t.generatingBtn : t.regenerateBtn}</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-[#FECDD3] dark:border-rose-800 bg-[#FFF1F2] dark:bg-rose-950/50 p-4 text-xs sm:text-sm text-[#9F1239] dark:text-rose-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#9F1239] dark:text-rose-400" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRegenerate}
            aria-label={t.retryBtn}
            className="min-h-9 rounded-md border border-[#FECDD3] dark:border-rose-700 bg-white dark:bg-rose-950 px-3 py-1.5 text-xs font-semibold text-[#9F1239] dark:text-rose-200 hover:bg-rose-50 dark:hover:bg-rose-900/60 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            {t.retryBtn}
          </button>
        </div>
      )}

      <div role="status" aria-live="polite">
      {loading ? (
        <div
          data-testid="health-plan-skeleton"
          className="mt-6 space-y-5"
          aria-busy="true"
        >
          <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 px-5 py-4 space-y-2.5">
            <div className="h-4 w-3/5 rounded vayu-skeleton" />
            <div className="h-3 w-full rounded vayu-skeleton" />
            <div className="h-3 w-4/5 rounded vayu-skeleton" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="h-4 w-40 rounded vayu-skeleton" />
                  <div className="h-5 w-20 rounded vayu-skeleton" />
                </div>
                <div className="h-3 w-full rounded vayu-skeleton" />
                <div className="h-3 w-5/6 rounded vayu-skeleton" />
                <div className="space-y-1.5 pt-2 border-t border-[#E2E8F0] dark:border-slate-800/80">
                  <div className="h-2.5 w-4/5 rounded vayu-skeleton" />
                  <div className="h-2.5 w-3/4 rounded vayu-skeleton" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : plan ? (
        <motion.div
          key={`${plan.generatedAt}-${language}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 space-y-5"
        >
          <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 px-5 py-4">
            <div className="font-display text-sm sm:text-base font-bold text-[#0F172A] dark:text-slate-50">
              {plan.headline}
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
              {plan.clinicalRationale}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              if (!pillar.data) return null;
              return (
                <article
                  key={pillar.key}
                  className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#CBD5E1] dark:hover:border-slate-700"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-[#0D9488] dark:text-teal-400 shrink-0" aria-hidden="true" />
                        <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-slate-50">
                          {pillar.label}
                        </h3>
                      </div>
                      <PriorityTag
                        priority={pillar.data.priority}
                        label={t.priorities[pillar.data.priority] ?? t.priorities.Recommended}
                      />
                    </div>

                    <p className="mt-2.5 text-xs font-semibold text-[#0F172A] dark:text-slate-200">
                      {pillar.data.title}
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                      {pillar.data.recommendation}
                    </p>
                  </div>

                  <ul className="mt-4 space-y-2 border-t border-[#E2E8F0] dark:border-slate-800/80 pt-3.5 text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                    {pillar.data.actionSteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 rounded-full bg-[#0D9488] dark:bg-teal-400 shrink-0" aria-hidden="true" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </motion.div>
      ) : null}
      </div>
    </section>
  );
}
