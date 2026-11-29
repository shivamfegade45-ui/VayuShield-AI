/** @module hooks/useAppPreferences — Persisted theme, EN/HI/MR language, auth session, and checklist preferences. */
import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../constants/config';
import { AppLanguage, AuthSession } from '../types/vayu';
import { getActiveSession, logoutSession } from '../utils/authStorage';
import { isBooleanRecord, safeJsonParse } from '../utils/security';

export interface UseAppPreferencesReturn {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  session: AuthSession | null;
  setSession: (session: AuthSession | null) => void;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  checkedIds: Record<string, boolean>;
  toggleChecklistItem: (id: string) => void;
  resetChecklist: () => void;
  homeCheckedIds: Record<string, boolean>;
  toggleHomeGuideItem: (id: string) => void;
  resetHomeGuide: () => void;
  handleLogout: () => void;
}

/**
 * Manages persisted user preferences (theme, language, demo auth session, and
 * interactive household/commute checklists) with guarded `localStorage` parsing.
 */
export function useAppPreferences(): UseAppPreferencesReturn {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  const [language, setLanguage] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.language);
      if (saved === 'en' || saved === 'hi' || saved === 'mr') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const [session, setSession] = useState<AuthSession | null>(() => getActiveSession());
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      return safeJsonParse(
        localStorage.getItem(STORAGE_KEYS.checklist),
        isBooleanRecord,
        {},
      );
    } catch {
      return {};
    }
  });

  const [homeCheckedIds, setHomeCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      return safeJsonParse(
        localStorage.getItem(STORAGE_KEYS.homeGuide),
        isBooleanRecord,
        {},
      );
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.homeGuide, JSON.stringify(homeCheckedIds));
    } catch {
      // ignore storage errors
    }
  }, [homeCheckedIds]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(STORAGE_KEYS.language, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const toggleChecklistItem = useCallback((id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const resetChecklist = useCallback(() => setCheckedIds({}), []);

  const toggleHomeGuideItem = useCallback((id: string) => {
    setHomeCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const resetHomeGuide = useCallback(() => setHomeCheckedIds({}), []);

  const handleLogout = useCallback(() => {
    logoutSession();
    setSession(null);
  }, []);

  return {
    theme,
    toggleTheme,
    language,
    setLanguage,
    session,
    setSession,
    authModalOpen,
    openAuthModal,
    closeAuthModal,
    checkedIds,
    toggleChecklistItem,
    resetChecklist,
    homeCheckedIds,
    toggleHomeGuideItem,
    resetHomeGuide,
    handleLogout,
  };
}
