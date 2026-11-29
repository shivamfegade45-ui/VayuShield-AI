/** @module hooks/useAirQuality — Live Open-Meteo telemetry, NAQI computation, Custom AQI simulation, and AI health plans. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  API_CONFIG,
  AQI_THRESHOLDS,
  DEFAULT_HOURLY_MULTIPLIERS,
} from '../constants/config';
import { FAMILY_PROFILES, INDIAN_CITIES } from '../data/indianCities';
import {
  getLocalizedCityName,
  getLocalizedProfile,
  localizeChecklistItem,
} from '../i18n/translations';
import { fetchLiveCityAirQuality } from '../services/openMeteo';
import {
  AppLanguage,
  AqiCategoryInfo,
  AuthSession,
  ChecklistItem,
  CityId,
  CityPreset,
  DataSourceStatus,
  FamilyProfile,
  FamilyProfileId,
  ForecastSummary,
  GeocodingResult,
  LiveCityReading,
  PersonalizedHealthPlan,
  PollutantMetric,
} from '../types/vayu';
import {
  buildPollutantMetrics,
  computeForecastFromSeries,
  computeHourlyForecast,
  getAqiCategory,
  getChecklistForContext,
  scalePollutantsForAqi,
} from '../utils/aqiLogic';
import { sanitizeTextInput } from '../utils/security';

export interface UseAirQualityReturn {
  selectedCityId: CityId;
  activeCity: CityPreset;
  selectedProfileId: FamilyProfileId;
  activeProfile: FamilyProfile;
  isCustomAqi: boolean;
  customAqiValue: number;
  liveReadingsByCity: Record<string, LiveCityReading>;
  currentLiveReading: LiveCityReading | undefined;
  dataStatus: DataSourceStatus;
  activeAqi: number;
  activeCategory: AqiCategoryInfo;
  dominantPollutant: string;
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  pollutants: PollutantMetric[];
  forecast: ForecastSummary;
  localizedCityName: string;
  localizedProfile: { label: string; shortLabel: string; clinicalFocus: string };
  checklistItems: ChecklistItem[];
  pm25Value: number;
  pm10Value: number;
  healthPlan: PersonalizedHealthPlan | null;
  planLoading: boolean;
  planError: string | null;
  setSelectedProfileId: (id: FamilyProfileId) => void;
  setCustomAqiValue: (aqi: number) => void;
  handleSelectCity: (id: CityId) => void;
  handleSelectSearchedCity: (result: GeocodingResult) => void;
  handleToggleCustomAqi: (custom: boolean) => void;
  applyAuthDefaults: (session: AuthSession) => void;
  loadLiveTelemetry: (city: CityPreset) => Promise<void>;
  generateHealthPlan: () => Promise<void>;
}

/**
 * Orchestrates live Open-Meteo air quality telemetry with deterministic baseline fallback,
 * Indian CPCB NAQI computation, Custom AQI simulation, 24h forecasting, and Gemini AI
 * personalized daily health plan generation.
 */
export function useAirQuality(
  language: AppLanguage,
  initialSession: AuthSession | null,
): UseAirQualityReturn {
  const [selectedCityId, setSelectedCityId] = useState<CityId>(() => {
    if (
      initialSession &&
      !initialSession.isGuest &&
      INDIAN_CITIES.some((c) => c.id === initialSession.defaultCityId)
    ) {
      return initialSession.defaultCityId;
    }
    return 'delhi';
  });

  const [customCity, setCustomCity] = useState<CityPreset | null>(null);

  const [selectedProfileId, setSelectedProfileId] = useState<FamilyProfileId>(() => {
    if (
      initialSession &&
      !initialSession.isGuest &&
      FAMILY_PROFILES.some((p) => p.id === initialSession.defaultProfileId)
    ) {
      return initialSession.defaultProfileId;
    }
    return 'asthma';
  });

  const [isCustomAqi, setIsCustomAqi] = useState(false);
  const [customAqiValue, setCustomAqiValue] = useState<number>(AQI_THRESHOLDS.defaultDelhiAqi);
  const [liveReadingsByCity, setLiveReadingsByCity] = useState<Record<string, LiveCityReading>>({});
  const [dataStatus, setDataStatus] = useState<DataSourceStatus>('loading');

  const [healthPlan, setHealthPlan] = useState<PersonalizedHealthPlan | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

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
    const timeout = setTimeout(() => controller.abort(), API_CONFIG.liveTelemetryTimeoutMs);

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
      const response = await fetch(API_CONFIG.healthPlanEndpoint, {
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

      const data = (await response.json()) as PersonalizedHealthPlan & { error?: string };
      if (requestId !== planRequestSeq.current) return;

      if (!response.ok) {
        throw new Error(data.error || 'Unable to generate personalized protection plan.');
      }

      setHealthPlan(data);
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

  useEffect(() => {
    if (!isCustomAqi && dataStatus === 'loading') return;
    const timer = setTimeout(() => {
      void generateHealthPlan();
    }, API_CONFIG.healthPlanDebounceMs);
    return () => clearTimeout(timer);
  }, [generateHealthPlan, isCustomAqi, dataStatus]);

  const handleSelectCity = useCallback(
    (id: CityId) => {
      setSelectedCityId(id);
      const city = INDIAN_CITIES.find((c) => c.id === id);
      if (city && !isCustomAqi) {
        const cached = liveReadingsByCity[id];
        setCustomAqiValue(cached ? cached.aqi : city.baseAqi);
      }
    },
    [isCustomAqi, liveReadingsByCity],
  );

  const handleSelectSearchedCity = useCallback((result: GeocodingResult) => {
    const cleanName = sanitizeTextInput(result.name, 80) || result.name;
    const cleanState = sanitizeTextInput(result.state, 80) || result.state;
    const newId = `geo-${result.id}`;
    const newCity: CityPreset = {
      id: newId,
      name: cleanName,
      state: cleanState,
      station: `Open-Meteo CAMS · ${cleanName}`,
      latitude: result.latitude,
      longitude: result.longitude,
      baseAqi: 145,
      temperatureC: 22,
      humidityPct: 58,
      windKmh: 9,
      dominantPollutant: 'PM2.5',
      smogNote: `Live Open-Meteo atmospheric composition and 24-hour dispersion telemetry for ${cleanName}, ${cleanState}.`,
      pollutants: { pm25: 72, pm10: 138, no2: 42, so2: 14, o3: 48 },
      hourlyMultipliers: [...DEFAULT_HOURLY_MULTIPLIERS],
      isCustomCity: true,
    };
    setCustomCity(newCity);
    setSelectedCityId(newId);
    setIsCustomAqi(false);
  }, []);

  const handleToggleCustomAqi = useCallback(
    (custom: boolean) => {
      setIsCustomAqi(custom);
      if (custom) {
        setCustomAqiValue(baseAqiForCity);
      }
    },
    [baseAqiForCity],
  );

  const applyAuthDefaults = useCallback((authSession: AuthSession) => {
    if (authSession.isGuest) return;
    if (INDIAN_CITIES.some((c) => c.id === authSession.defaultCityId)) {
      setSelectedCityId(authSession.defaultCityId);
      setIsCustomAqi(false);
    }
    if (FAMILY_PROFILES.some((p) => p.id === authSession.defaultProfileId)) {
      setSelectedProfileId(authSession.defaultProfileId);
    }
  }, []);

  return {
    selectedCityId,
    activeCity,
    selectedProfileId,
    activeProfile,
    isCustomAqi,
    customAqiValue,
    liveReadingsByCity,
    currentLiveReading,
    dataStatus,
    activeAqi,
    activeCategory,
    dominantPollutant,
    temperatureC,
    humidityPct,
    windKmh,
    pollutants,
    forecast,
    localizedCityName,
    localizedProfile,
    checklistItems,
    pm25Value,
    pm10Value,
    healthPlan,
    planLoading,
    planError,
    setSelectedProfileId,
    setCustomAqiValue,
    handleSelectCity,
    handleSelectSearchedCity,
    handleToggleCustomAqi,
    applyAuthDefaults,
    loadLiveTelemetry,
    generateHealthPlan,
  };
}
