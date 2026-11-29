/** @module components/ReadinessChecklist — Context-aware commute and school readiness checklist. */
import { CheckSquare, RotateCcw } from 'lucide-react';
import { AppLanguage, ChecklistItem } from '../types/vayu';
import { UI_TRANSLATIONS } from '../i18n/translations';

interface ReadinessChecklistProps {
  items: ChecklistItem[];
  checkedIds: Record<string, boolean>;
  onToggleItem: (id: string) => void;
  onReset: () => void;
  profileLabel: string;
  language: AppLanguage;
}

/**
 * Interactive Commute & School Readiness checklist tailored to the selected
 * vulnerable family profile and real-time AQI severity, with live completion tracking.
 */
export function ReadinessChecklist({
  items,
  checkedIds,
  onToggleItem,
  onReset,
  profileLabel,
  language,
}: ReadinessChecklistProps) {
  const t = UI_TRANSLATIONS[language].checklist;
  const completedCount = items.filter((item) => Boolean(checkedIds[item.id])).length;
  const totalCount = items.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section
      aria-label={t.heading}
      className="flex-1 flex flex-col justify-between rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7"
    >
      <div>
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <CheckSquare
                className="h-5 w-5 text-[#0D9488] dark:text-teal-400 shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-50">
                {t.heading}
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
              {t.subtitlePrefix} {profileLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={onReset}
            disabled={completedCount === 0}
            aria-label={t.resetBtn}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-[#475569] dark:text-slate-300 hover:text-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-all duration-150 ease-out active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.resetBtn}</span>
          </button>
        </div>

        {/* Completion Meter */}
        <div aria-live="polite" className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#0F172A] dark:text-slate-300">
              {t.progressLabel}
            </span>
            <span
              data-testid="checklist-progress-label"
              className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-slate-100"
            >
              {completedCount} / {totalCount} {t.completedSuffix}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0] dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-[#0D9488] dark:bg-teal-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Checklist Items */}
        <ul className="mt-5 space-y-2.5">
          {items.map((item) => {
            const checked = Boolean(checkedIds[item.id]);
            return (
              <li key={item.id}>
                <label
                  className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-all duration-200 ease-out hover:-translate-y-0.5 ${
                    checked
                      ? 'border-[#99F6E4] dark:border-teal-800/70 bg-[#F0FDFA] dark:bg-teal-950/30 hover:border-[#5EEAD4] dark:hover:border-teal-700'
                      : 'border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 hover:border-[#CBD5E1] dark:hover:border-slate-700 hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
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
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span
                        className={`text-xs sm:text-sm font-medium ${
                          checked
                            ? 'line-through text-[#475569] dark:text-slate-400'
                            : 'text-[#0F172A] dark:text-slate-100'
                        }`}
                      >
                        {item.text}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#475569] dark:text-slate-400">
                      <span>{t.categories[item.category]}</span>
                      {item.critical && (
                        <span className="rounded border border-[#FECDD3] bg-[#FFF1F2] px-1.5 py-0.5 font-semibold text-[#9F1239] dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300">
                          {t.criticalBadge}
                        </span>
                      )}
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
    </section>
  );
}
