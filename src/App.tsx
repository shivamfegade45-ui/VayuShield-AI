import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FAMILY_PROFILES, INDIAN_CITIES } from './data/indianCities';
import {
  AppLanguage,
  AuthSession,
  CityId,
  CityPreset,
  DataSourceStatus,
  FamilyProfileId,
  GeocodingResult,
  LiveCityReading,
  PersonalizedHealthPlan,
} from './types/vayu';
import {
  getActiveSession,
  logoutSession,
} from './utils/authStorage';
import {
  buildPollutantMetrics,
  computeForecastFromSeries,
  computeHourlyForecast,
  getAqiCategory,
  getChecklistForContext,
  scalePollutantsForAqi,
} from './utils/aqiLogic';
import { fetchLiveCityAirQuality } from './services/openMeteo';
import {
  UI_TRANSLATIONS,
  getLocalizedCityName,
  getLocalizedProfile,
  localizeChecklistItem,
} from './i18n/translations';
import { TopHeader } from './components/TopHeader';
import { EmergencyAlertBanner } from './components/EmergencyAlertBanner';
import { ControlWorkspaceBar } from './components/ControlWorkspaceBar';
import { AqiGaugeAndPollutants } from './components/AqiGaugeAndPollutants';
import { ForecastChart } from './components/ForecastChart';
import { HealthPlanSection } from './components/HealthPlanSection';
import { HomePurificationGuide } from './components/HomePurificationGuide';
import { CopilotAssistant } from './components/CopilotAssistant';
import { ReadinessChecklist } from './components/ReadinessChecklist';
import { AuthModal } from './components/AuthModal';
import { StaggerSection } from './components/StaggerSection';

const CHECKLIST_STORAGE_KEY = 'vayushield_checklist_v1';
const HOME_GUIDE_STORAGE_KEY = 'vayushield_home_guide_v1';
const THEME_STORAGE_KEY = 'vayushield_theme_v1';
const LANG_STORAGE_KEY = 'vayushield_lang_v1';

const DEFAULT_HOURLY_MULTIPLIERS = [
  1.08, 1.1, 1.12, 1.14, 1.16, 1.19,
  1.22, 1.18, 1.09, 0.98, 0.88, 0.79,
  0.72, 0.68, 0.69, 0.74, 0.84, 0.95,
  1.06, 1.14, 1.18, 1.17, 1.13, 1.1,
];

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  const [language, setLanguage] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'hi' || saved === 'mr') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const [session, setSession] = useState<AuthSession | null>(() => getActiveSession());
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [selectedCityId, setSelectedCityId] = useState<CityId>(() => {
    const active = getActiveSession();
    if (active && !active.isGuest && INDIAN_CITIES.some((c) => c.id === active.defaultCityId)) {
      return active.defaultCityId;
    }
    return 'delhi';
  });
  const [customCity, setCustomCity] = useState<CityPreset | null>(null);
  const [selectedProfileId, setSelectedProfileId] = useState<FamilyProfileId>(() => {
    const active = getActiveSession();
    if (active && !active.isGuest && FAMILY_PROFILES.some((p) => p.id === active.defaultProfileId)) {
      return active.defaultProfileId;
    }
    return 'asthma';
  });
  const [isCustomAqi, setIsCustomAqi] = useState(false);
  const [customAqiValue, setCustomAqiValue] = useState(368);

  const [liveReadingsByCity, setLiveReadingsByCity] = useState<Record<string, LiveCityReading>>({});
  const [dataStatus, setDataStatus] = useState<DataSourceStatus>('loading');

  const [healthPlan, setHealthPlan] = useState<PersonalizedHealthPlan | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [homeCheckedIds, setHomeCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(HOME_GUIDE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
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
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore
    }
  }, [checkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(HOME_GUIDE_STORAGE_KEY, JSON.stringify(homeCheckedIds));
    } catch {
      // ignore
    }
  }, [homeCheckedIds]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  const activeCity = useMemo(() => {
    if (customCity && customCity.id === selectedCityId) {
      return customCity;
    }
    return INDIAN_CITIES.find((c) => c.id === selectedCityId) ?? INDIAN_CITIES[0];
  }, [selectedCityId, customCity]);

  const activeProfile = useMemo(
    () => FAMILY_PROFILES.find((p) => p.id === selectedProfileId) ?? FAMILY_PROFILES[0],
    [selectedProfileId],
  );

  const liveFetchSeq = useRef(0);

  const loadLiveTelemetry = useCallback(async (city: CityPreset) => {
    const reqSeq = ++liveFetchSeq.current;
    setDataStatus('loading');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    try {
      const reading = await fetchLiveCityAirQuality(city, controller.signal);
      if (reqSeq !== liveFetchSeq.current) return;

      setLiveReadingsByCity((prev) => ({
        ...prev,
        [city.id]: reading,
      }));
      setDataStatus('live');
    } catch {
      if (reqSeq !== liveFetchSeq.current) return;
      setDataStatus('fallback');
    } finally {
      clearTimeout(timeout);
    }
  }, []);

  useEffect(() => {
    void loadLiveTelemetry(activeCity);
  }, [activeCity, loadLiveTelemetry]);

  const currentLiveReading = liveReadingsByCity[activeCity.id];
  const baseAqiForCity = currentLiveReading ? currentLiveReading.aqi : activeCity.baseAqi;
  const basePollutantsForCity = currentLiveReading
    ? currentLiveReading.pollutants
    : activeCity.pollutants;

  const activeAqi = isCustomAqi ? customAqiValue : baseAqiForCity;
  const activeCategory = useMemo(() => getAqiCategory(activeAqi), [activeAqi]);

  const dominantPollutant = isCustomAqi
    ? activeCity.dominantPollutant
    : currentLiveReading?.dominantPollutant ?? activeCity.dominantPollutant;

  const temperatureC = currentLiveReading?.temperatureC ?? activeCity.temperatureC;
  const humidityPct = currentLiveReading?.humidityPct ?? activeCity.humidityPct;
  const windKmh = currentLiveReading?.windKmh ?? activeCity.windKmh;

  const pollutants = useMemo(() => {
    if (!isCustomAqi && currentLiveReading) {
      return buildPollutantMetrics(currentLiveReading.pollutants);
    }
    return scalePollutantsForAqi(basePollutantsForCity, baseAqiForCity, activeAqi);
  }, [isCustomAqi, currentLiveReading, basePollutantsForCity, baseAqiForCity, activeAqi]);

  const forecast = useMemo(() => {
    if (!isCustomAqi && currentLiveReading && currentLiveReading.hourlyAqis.length === 24) {
      return computeForecastFromSeries(currentLiveReading.hourlyAqis);
    }
    return computeHourlyForecast(activeCity, activeAqi);
  }, [isCustomAqi, currentLiveReading, activeCity, activeAqi]);

  const localizedCityName = useMemo(
    () => getLocalizedCityName(activeCity.id, activeCity.name, language),
    [activeCity.id, activeCity.name, language],
  );

  const localizedProfile = useMemo(
    () => getLocalizedProfile(activeProfile.id, language),
    [activeProfile.id, language],
  );

  const checklistItems = useMemo(
    () =>
      getChecklistForContext(activeProfile.id, activeAqi).map((item) =>
        localizeChecklistItem(item, activeAqi, language),
      ),
    [activeProfile.id, activeAqi, language],
  );

  const pm25Value = pollutants.find((p) => p.key === 'pm25')?.value ?? 0;
  const pm10Value = pollutants.find((p) => p.key === 'pm10')?.value ?? 0;

  const planRequestSeq = useRef(0);

  const generateHealthPlan = useCallback(async () => {
    const requestId = ++planRequestSeq.current;
    setPlanLoading(true);
    setPlanError(null);

    try {
      const response = await fetch('/api/health-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cityName: activeCity.name,
          aqi: activeAqi,
          categoryName: activeCategory.name,
          dominantPollutant,
          pm25: pm25Value,
          pm10: pm10Value,
          profileLabel: activeProfile.label,
          clinicalFocus: activeProfile.clinicalFocus,
          safestWindowLabel: forecast.safestWindowLabel,
          language,
        }),
      });

      const data = await response.json();
      if (requestId !== planRequestSeq.current) return;

      if (!response.ok) {
        throw new Error(data.error || 'Unable to generate personalized protection plan.');
      }

      setHealthPlan(data as PersonalizedHealthPlan);
    } catch (err) {
      if (requestId !== planRequestSeq.current) return;
      setPlanError(
        err instanceof Error
          ? err.message
          : 'Unable to reach Gemini AI service. Please try again.',
      );
    } finally {
      if (requestId === planRequestSeq.current) {
        setPlanLoading(false);
      }
    }
  }, [
    activeCity.name,
    dominantPollutant,
    activeAqi,
    activeCategory.name,
    pm25Value,
    pm10Value,
    activeProfile.label,
    activeProfile.clinicalFocus,
    forecast.safestWindowLabel,
    language,
  ]);

  // Debounced auto-generation once live fetch resolves or context changes
  useEffect(() => {
    if (!isCustomAqi && dataStatus === 'loading') return;
    const timer = setTimeout(() => {
      void generateHealthPlan();
    }, 550);
    return () => clearTimeout(timer);
  }, [generateHealthPlan, isCustomAqi, dataStatus]);

  function handleSelectCity(id: CityId) {
    setSelectedCityId(id);
    const city = INDIAN_CITIES.find((c) => c.id === id);
    if (city && !isCustomAqi) {
      const cached = liveReadingsByCity[id];
      setCustomAqiValue(cached ? cached.aqi : city.baseAqi);
    }
  }

  function handleSelectSearchedCity(result: GeocodingResult) {
    const newId = `geo-${result.id}`;
    const newCity: CityPreset = {
      id: newId,
      name: result.name,
      state: result.state,
      station: `Open-Meteo CAMS · ${result.name}`,
      latitude: result.latitude,
      longitude: result.longitude,
      baseAqi: 145,
      temperatureC: 22,
      humidityPct: 58,
      windKmh: 9,
      dominantPollutant: 'PM2.5',
      smogNote: `Live Open-Meteo atmospheric composition and 24-hour dispersion telemetry for ${result.name}, ${result.state}.`,
      pollutants: {
        pm25: 72,
        pm10: 138,
        no2: 42,
        so2: 14,
        o3: 48,
      },
      hourlyMultipliers: DEFAULT_HOURLY_MULTIPLIERS,
      isCustomCity: true,
    };
    setCustomCity(newCity);
    setSelectedCityId(newId);
    setIsCustomAqi(false);
  }

  function handleToggleCustomAqi(custom: boolean) {
    setIsCustomAqi(custom);
    if (custom) {
      setCustomAqiValue(baseAqiForCity);
    }
  }

  function handleToggleChecklistItem(id: string) {
    setCheckedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  function handleToggleHomeGuideItem(id: string) {
    setHomeCheckedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  function handleAuthSuccess(newSession: AuthSession) {
    setSession(newSession);
    if (!newSession.isGuest) {
      if (INDIAN_CITIES.some((c) => c.id === newSession.defaultCityId)) {
        setSelectedCityId(newSession.defaultCityId);
        setIsCustomAqi(false);
      }
      if (FAMILY_PROFILES.some((p) => p.id === newSession.defaultProfileId)) {
        setSelectedProfileId(newSession.defaultProfileId);
      }
    }
    setAuthModalOpen(false);
  }

  function handleLogout() {
    logoutSession();
    setSession(null);
  }

  const footerCopy = UI_TRANSLATIONS[language].footer;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#090D16] dark:text-slate-100 transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#0D9488] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:outline-none"
      >
        Skip to main content
      </a>

      <TopHeader
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        language={language}
        onChangeLanguage={setLanguage}
        session={session}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      <main id="main-content" className="mx-auto max-w-[1280px] space-y-7 px-4 py-8 sm:px-6 lg:px-8">
        <EmergencyAlertBanner
          aqi={activeAqi}
          cityName={localizedCityName}
          profileLabel={localizedProfile.label}
          language={language}
        />

        <StaggerSection index={0} triggerKey={`${selectedCityId}-${language}`}>
          <ControlWorkspaceBar
            cities={INDIAN_CITIES}
            activeCity={activeCity}
            selectedCityId={selectedCityId}
            onSelectCity={handleSelectCity}
            onSelectSearchedCity={handleSelectSearchedCity}
            liveReadingsByCity={liveReadingsByCity}
            profiles={FAMILY_PROFILES}
            selectedProfileId={selectedProfileId}
            onSelectProfile={setSelectedProfileId}
            isCustomAqi={isCustomAqi}
            onToggleCustomAqi={handleToggleCustomAqi}
            customAqiValue={customAqiValue}
            onChangeCustomAqi={setCustomAqiValue}
            activeAqi={activeAqi}
            language={language}
          />
        </StaggerSection>

        <StaggerSection index={1} triggerKey={`${selectedCityId}-${language}`}>
          <AqiGaugeAndPollutants
            city={activeCity}
            activeAqi={activeAqi}
            dominantPollutant={dominantPollutant}
            temperatureC={temperatureC}
            humidityPct={humidityPct}
            windKmh={windKmh}
            isCustomAqi={isCustomAqi}
            dataStatus={dataStatus}
            lastUpdatedIso={currentLiveReading?.updatedAt ?? null}
            onRefreshLive={() => void loadLiveTelemetry(activeCity)}
            profile={activeProfile}
            pollutants={pollutants}
            language={language}
          />
        </StaggerSection>

        <StaggerSection index={2} triggerKey={`${selectedCityId}-${language}`}>
          <ForecastChart
            cityName={localizedCityName}
            forecast={forecast}
            language={language}
          />
        </StaggerSection>

        <StaggerSection index={3} triggerKey={`${selectedCityId}-${language}`}>
          <HealthPlanSection
            cityName={localizedCityName}
            aqi={activeAqi}
            profileLabel={localizedProfile.label}
            plan={healthPlan}
            loading={planLoading}
            error={planError}
            onRegenerate={() => void generateHealthPlan()}
            language={language}
            session={session}
          />
        </StaggerSection>

        <StaggerSection index={4} triggerKey={`${selectedCityId}-${language}`}>
          <HomePurificationGuide
            cityName={localizedCityName}
            aqi={activeAqi}
            safestWindowLabel={forecast.safestWindowLabel}
            checkedIds={homeCheckedIds}
            onToggleItem={handleToggleHomeGuideItem}
            onReset={() => setHomeCheckedIds({})}
            language={language}
          />
        </StaggerSection>

        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          <StaggerSection
            index={5}
            triggerKey={`${selectedCityId}-${language}`}
            className="lg:col-span-7 flex flex-col"
          >
            <CopilotAssistant
              cityName={localizedCityName}
              aqi={activeAqi}
              categoryName={activeCategory.name}
              pm25={pm25Value}
              pm10={pm10Value}
              profileLabel={localizedProfile.label}
              safestWindowLabel={forecast.safestWindowLabel}
              language={language}
            />
          </StaggerSection>
          <StaggerSection
            index={6}
            triggerKey={`${selectedCityId}-${language}`}
            className="lg:col-span-5 flex flex-col"
          >
            <ReadinessChecklist
              items={checklistItems}
              checkedIds={checkedIds}
              onToggleItem={handleToggleChecklistItem}
              onReset={() => setCheckedIds({})}
              profileLabel={localizedProfile.label}
              language={language}
            />
          </StaggerSection>
        </div>
      </main>

      <footer className="mt-10 border-t border-[#E2E8F0] dark:border-slate-800/80 py-7">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 text-xs text-[#475569] dark:text-slate-400">
          <span>{footerCopy.left}</span>
          <span>{footerCopy.right}</span>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        language={language}
        currentCityId={selectedCityId}
        currentProfileId={selectedProfileId}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
