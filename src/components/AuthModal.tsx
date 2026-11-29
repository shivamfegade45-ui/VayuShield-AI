/** @module components/AuthModal — Client-side Login, Sign Up, and 1-click Guest Demo authentication modal. */
import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, LogIn, UserCheck, UserPlus, X } from 'lucide-react';
import {
  AppLanguage,
  AuthErrorCode,
  AuthSession,
  CityId,
  FamilyProfileId,
} from '../types/vayu';
import { INPUT_LIMITS } from '../constants/config';
import { FAMILY_PROFILES, INDIAN_CITIES } from '../data/indianCities';
import {
  UI_TRANSLATIONS,
  getLocalizedCityName,
  getLocalizedProfile,
} from '../i18n/translations';
import {
  createGuestSession,
  loginUser,
  registerUser,
} from '../utils/authStorage';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: AppLanguage;
  currentCityId: CityId;
  currentProfileId: FamilyProfileId;
  onAuthSuccess: (session: AuthSession) => void;
}

type AuthTab = 'login' | 'signup';

/**
 * Client-side Login, Sign Up, and 1-click Guest Demo authentication modal
 * with localized validation and automatic loading of saved city & family profile defaults.
 */
export function AuthModal({
  isOpen,
  onClose,
  language,
  currentCityId,
  currentProfileId,
  onAuthSuccess,
}: AuthModalProps) {
  const t = UI_TRANSLATIONS[language].auth;
  const fallbackCityId = INDIAN_CITIES.some((c) => c.id === currentCityId)
    ? currentCityId
    : INDIAN_CITIES[0].id;

  const [activeTab, setActiveTab] = useState<AuthTab>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [defaultCityId, setDefaultCityId] = useState<CityId>(fallbackCityId);
  const [defaultProfileId, setDefaultProfileId] = useState<FamilyProfileId>(currentProfileId);
  const [errorCode, setErrorCode] = useState<AuthErrorCode | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('login');
    setPassword('');
    setErrorCode(null);
    setDefaultCityId(
      INDIAN_CITIES.some((c) => c.id === currentCityId)
        ? currentCityId
        : INDIAN_CITIES[0].id,
    );
    setDefaultProfileId(currentProfileId);
  }, [isOpen, currentCityId, currentProfileId]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleTabChange(tab: AuthTab) {
    setActiveTab(tab);
    setErrorCode(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorCode(null);

    const result =
      activeTab === 'signup'
        ? registerUser({
            name,
            email,
            password,
            defaultCityId,
            defaultProfileId,
          })
        : loginUser({
            email,
            password,
          });

    if (!result.ok) {
      setErrorCode(result.error);
      return;
    }

    onAuthSuccess(result.session);
  }

  function handleContinueAsGuest() {
    const session = createGuestSession(
      fallbackCityId,
      currentProfileId,
      t.guestName,
    );
    onAuthSuccess(session);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 dark:bg-black/70 px-4 py-6 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="vayushield-auth-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="vayushield-auth-title"
              className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-50"
            >
              {t.modalTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-slate-400 leading-relaxed">
              {t.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModalLabel}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label={t.modalTitle}
          className="mt-5 grid grid-cols-2 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-label={t.loginTab}
            aria-selected={activeTab === 'login'}
            onClick={() => handleTabChange('login')}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-150 ease-out active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
              activeTab === 'login'
                ? 'bg-[#0D9488] text-white'
                : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.loginTab}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-label={t.signUpTab}
            aria-selected={activeTab === 'signup'}
            onClick={() => handleTabChange('signup')}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-150 ease-out active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
              activeTab === 'signup'
                ? 'bg-[#0D9488] text-white'
                : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.signUpTab}</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {errorCode && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-[#FECDD3] dark:border-rose-800 bg-[#FFF1F2] dark:bg-rose-950/50 px-3.5 py-2.5 text-xs text-[#9F1239] dark:text-rose-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t.errors[errorCode]}</span>
            </div>
          )}

          {activeTab === 'signup' && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
              >
                {t.nameLabel}
              </label>
              <input
                id="auth-name"
                type="text"
                maxLength={INPUT_LIMITS.maxNameLength}
                aria-label={t.nameLabel}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorCode) setErrorCode(null);
                }}
                placeholder={t.namePlaceholder}
                autoComplete="name"
                className="w-full min-h-10 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-3.5 py-2 text-sm text-[#0F172A] dark:text-slate-100 placeholder:text-[#64748B] focus:border-[#0D9488] focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
            >
              {t.emailLabel}
            </label>
            <input
              id="auth-email"
              type="email"
              maxLength={INPUT_LIMITS.maxEmailLength}
              aria-label={t.emailLabel}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorCode) setErrorCode(null);
              }}
              placeholder={t.emailPlaceholder}
              autoComplete="email"
              className="w-full min-h-10 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-3.5 py-2 text-sm text-[#0F172A] dark:text-slate-100 placeholder:text-[#64748B] focus:border-[#0D9488] focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
            >
              {t.passwordLabel}
            </label>
            <input
              id="auth-password"
              type="password"
              maxLength={INPUT_LIMITS.maxPasswordLength}
              aria-label={t.passwordLabel}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorCode) setErrorCode(null);
              }}
              placeholder={t.passwordPlaceholder}
              autoComplete={activeTab === 'signup' ? 'new-password' : 'current-password'}
              className="w-full min-h-10 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-3.5 py-2 text-sm text-[#0F172A] dark:text-slate-100 placeholder:text-[#64748B] focus:border-[#0D9488] focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
            />
          </div>

          {activeTab === 'signup' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="auth-city"
                  className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
                >
                  {t.defaultCityLabel}
                </label>
                <select
                  id="auth-city"
                  aria-label={t.defaultCityLabel}
                  value={defaultCityId}
                  onChange={(e) => setDefaultCityId(e.target.value as CityId)}
                  className="w-full min-h-10 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm text-[#0F172A] dark:text-slate-100 focus:border-[#0D9488] focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
                >
                  {INDIAN_CITIES.map((city) => (
                    <option key={city.id} value={city.id}>
                      {getLocalizedCityName(city.id, city.name, language)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="auth-profile"
                  className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
                >
                  {t.defaultProfileLabel}
                </label>
                <select
                  id="auth-profile"
                  aria-label={t.defaultProfileLabel}
                  value={defaultProfileId}
                  onChange={(e) => setDefaultProfileId(e.target.value as FamilyProfileId)}
                  className="w-full min-h-10 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm text-[#0F172A] dark:text-slate-100 focus:border-[#0D9488] focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
                >
                  {FAMILY_PROFILES.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {getLocalizedProfile(profile.id, language).label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            aria-label={activeTab === 'signup' ? t.signUpSubmitBtn : t.loginSubmitBtn}
            className="w-full min-h-10 rounded-lg bg-[#0D9488] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#0F766E] transition-all duration-150 ease-out active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            {activeTab === 'signup' ? t.signUpSubmitBtn : t.loginSubmitBtn}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E2E8F0] dark:bg-slate-800" />
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B] dark:text-slate-400">
            {t.orDivider}
          </span>
          <div className="h-px flex-1 bg-[#E2E8F0] dark:bg-slate-800" />
        </div>

        <button
          type="button"
          onClick={handleContinueAsGuest}
          aria-label={t.guestBtn}
          className="inline-flex w-full min-h-10 items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-slate-100 hover:bg-[#F1F5F9] dark:hover:bg-slate-800 transition-all duration-150 ease-out active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
        >
          <UserCheck className="h-4 w-4 text-[#0D9488] dark:text-teal-400 shrink-0" aria-hidden="true" />
          <span>{t.guestBtn}</span>
        </button>
        <p className="mt-2 text-center text-[11px] text-[#475569] dark:text-slate-400 leading-relaxed">
          {t.guestSubnote}
        </p>
      </motion.div>
    </div>
  );
}
