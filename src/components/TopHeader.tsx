/** @module components/TopHeader — Sticky top navbar with language switcher, auth pill, and theme toggle. */
import { LogIn, LogOut, Moon, Sun, User } from 'lucide-react';
import { AppLanguage, AuthSession } from '../types/vayu';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { getFirstName } from '../utils/authStorage';

interface TopHeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  session: AuthSession | null;
  onOpenAuthModal: () => void;
  onLogout: () => void;
}

const LANGUAGE_OPTIONS: Array<{ id: AppLanguage; label: string }> = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिंदी' },
  { id: 'mr', label: 'मराठी' },
];

/**
 * Sticky minimalist top navigation bar with section links, EN/हिंदी/मराठी language
 * switcher, client auth controls, and light/dark mode toggle.
 */
export function TopHeader({
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  session,
  onOpenAuthModal,
  onLogout,
}: TopHeaderProps) {
  const t = UI_TRANSLATIONS[language];
  const displayName = session
    ? session.isGuest
      ? t.auth.guestName
      : getFirstName(session.name)
    : '';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#090D16]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2.5 py-2.5 sm:h-15 sm:flex-nowrap sm:gap-6 sm:py-0 px-3 sm:px-6 lg:px-8">
        <a
          href="#overview"
          className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0F172A] dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] rounded"
        >
          {t.brandName}
        </a>

        <nav
          aria-label="Primary sections"
          className="hidden xl:flex items-center gap-6 text-sm font-medium text-[#475569] dark:text-slate-300"
        >
          <a
            href="#overview"
            className="whitespace-nowrap shrink-0 rounded hover:text-[#0F172A] dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            {t.nav.overview}
          </a>
          <a
            href="#forecast"
            className="whitespace-nowrap shrink-0 rounded hover:text-[#0F172A] dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            {t.nav.forecast}
          </a>
          <a
            href="#action-plan"
            className="whitespace-nowrap shrink-0 rounded hover:text-[#0F172A] dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            {t.nav.healthPlan}
          </a>
          <a
            href="#copilot"
            className="whitespace-nowrap shrink-0 rounded hover:text-[#0F172A] dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            {t.nav.copilot}
          </a>
        </nav>

        <div className="contents sm:flex sm:items-center sm:justify-end sm:gap-2">
          <div
            role="group"
            aria-label={t.languageLabel}
            className="inline-flex items-center rounded-full border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 p-0.5 shrink-0"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeLanguage(opt.id)}
                  aria-pressed={active}
                  aria-label={`${t.languageLabel}: ${opt.label}`}
                  className={`min-h-8 rounded-full px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                    active
                      ? 'bg-[#0D9488] text-white'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex w-full sm:w-auto items-center justify-end gap-2">
            {session ? (
              <div className="inline-flex items-center gap-1.5 min-w-0">
                <div className="inline-flex min-h-9 max-w-[170px] sm:max-w-[200px] items-center gap-1.5 rounded-full border border-[#99F6E4] dark:border-teal-800/70 bg-[#F0FDFA] dark:bg-teal-950/40 px-3 py-1 text-xs font-semibold text-[#0F766E] dark:text-teal-300 whitespace-nowrap truncate">
                  <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {t.auth.hiPrefix} {displayName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label={t.auth.logoutBtn}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#475569] dark:text-slate-200 hover:text-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-150 ease-out active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.auth.logoutBtn}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                aria-label={t.auth.loginSignUpBtn}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#0D9488]/30 dark:border-teal-800 bg-[#F0FDFA] dark:bg-teal-950/40 px-3 py-1.5 text-xs font-semibold text-[#0F766E] dark:text-teal-300 hover:bg-[#CCFBF1]/60 dark:hover:bg-teal-950/70 transition-all duration-150 ease-out active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.auth.loginSignUpBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t.theme.switchToLight : t.theme.switchToDark}
              aria-pressed={theme === 'dark'}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#475569] dark:text-slate-200 hover:text-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-150 ease-out active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                  <span className="hidden md:inline">{t.theme.lightMode}</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#475569] shrink-0" aria-hidden="true" />
                  <span className="hidden md:inline">{t.theme.darkMode}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
