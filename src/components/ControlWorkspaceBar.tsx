/** @module components/ControlWorkspaceBar — City presets, geocoding search, Custom AQI slider, and profile selector. */
import { useEffect, useRef, useState } from 'react';
import { MapPin, Search, SlidersHorizontal, Users, X } from 'lucide-react';
import {
  AppLanguage,
  CityId,
  CityPreset,
  FamilyProfile,
  FamilyProfileId,
  GeocodingResult,
  LiveCityReading,
} from '../types/vayu';
import { clampAqi, getAqiCategory } from '../utils/aqiLogic';
import { searchIndianCities } from '../services/openMeteo';
import { API_CONFIG, AQI_THRESHOLDS, INPUT_LIMITS } from '../constants/config';
import {
  UI_TRANSLATIONS,
  getLocalizedCategory,
  getLocalizedCityName,
  getLocalizedProfile,
} from '../i18n/translations';

interface ControlWorkspaceBarProps {
  cities: CityPreset[];
  activeCity: CityPreset;
  selectedCityId: CityId;
  onSelectCity: (id: CityId) => void;
  onSelectSearchedCity: (result: GeocodingResult) => void;
  liveReadingsByCity: Record<string, LiveCityReading>;
  profiles: FamilyProfile[];
  selectedProfileId: FamilyProfileId;
  onSelectProfile: (id: FamilyProfileId) => void;
  isCustomAqi: boolean;
  onToggleCustomAqi: (custom: boolean) => void;
  customAqiValue: number;
  onChangeCustomAqi: (aqi: number) => void;
  activeAqi: number;
  language: AppLanguage;
}

/**
 * Primary workspace control bar for switching live vs. simulated AQI modes,
 * picking or searching Indian cities, and choosing the household clinical profile.
 */
export function ControlWorkspaceBar({
  cities,
  activeCity,
  selectedCityId,
  onSelectCity,
  onSelectSearchedCity,
  liveReadingsByCity,
  profiles,
  selectedProfileId,
  onSelectProfile,
  isCustomAqi,
  onToggleCustomAqi,
  customAqiValue,
  onChangeCustomAqi,
  activeAqi,
  language,
}: ControlWorkspaceBarProps) {
  const t = UI_TRANSLATIONS[language].controls;
  const activeProfile = profiles.find((p) => p.id === selectedProfileId) ?? profiles[0];
  const localizedActiveProfile = getLocalizedProfile(activeProfile.id, language);
  const activeCategory = getAqiCategory(activeAqi);
  const localizedActiveCat = getLocalizedCategory(activeCategory.name, language);
  const localizedActiveCityName = getLocalizedCityName(activeCity.id, activeCity.name, language);

  const TEST_AQI_PRESETS = [
    { label: t.presetGood, value: 38 },
    { label: t.presetModerate, value: 148 },
    { label: t.presetPoor, value: 256 },
    { label: t.presetSevere, value: 392 },
  ];

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      setSearchError(null);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const results = await searchIndianCities(trimmed, controller.signal);
        setSearchResults(results);
        setDropdownOpen(true);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setSearchError(t.searchUnavailable);
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, API_CONFIG.citySearchDebounceMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, t.searchUnavailable]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handlePickResult(result: GeocodingResult) {
    onSelectSearchedCity(result);
    setSearchQuery('');
    setSearchResults([]);
    setDropdownOpen(false);
  }

  return (
    <section
      id="overview"
      aria-label={t.title}
      className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7"
    >
      <div className="flex flex-col gap-6">
        {/* Intro + Mode Switch Row */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-[#E2E8F0] dark:border-slate-800 pb-5">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50 text-balance">
              {t.title}
            </h1>
            <p className="mt-1.5 text-sm text-[#475569] dark:text-slate-400 leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="AQI data source mode"
              className="inline-flex items-center rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 p-1"
            >
              <button
                type="button"
                onClick={() => onToggleCustomAqi(false)}
                aria-pressed={!isCustomAqi}
                aria-label={t.liveModeBtn}
                className={`min-h-9 rounded-md px-3.5 py-1.5 text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                  !isCustomAqi
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-200'
                }`}
              >
                {t.liveModeBtn}
              </button>
              <button
                type="button"
                onClick={() => onToggleCustomAqi(true)}
                aria-pressed={isCustomAqi}
                aria-label={t.customModeBtn}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                  isCustomAqi
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-200'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.customModeBtn}</span>
              </button>
            </div>
          </div>
        </div>

        {/* City Selector + Custom City Search Row */}
        <div className="space-y-3.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#0D9488] dark:text-teal-400" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#0F172A] dark:text-slate-200">
                {t.selectCity}
              </span>
              {activeCity.isCustomCity && (
                <span className="text-xs font-medium text-[#0D9488] dark:text-teal-400">
                  · {t.activeCityPrefix} {localizedActiveCityName}, {activeCity.state}
                </span>
              )}
            </div>

            {/* Open-Meteo Geocoding City Search */}
            <div ref={searchContainerRef} className="relative w-full sm:w-80">
              <label htmlFor="city-search-input" className="sr-only">
                {t.searchLabel}
              </label>
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="city-search-input"
                  type="text"
                  maxLength={INPUT_LIMITS.maxCitySearchLength}
                  aria-label={t.searchLabel}
                  value={searchQuery}
                  onFocus={() => {
                    if (searchResults.length > 0 || searchQuery.trim().length >= 2) {
                      setDropdownOpen(true);
                    }
                  }}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="min-h-10 w-full rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 pl-8 pr-8 py-1.5 text-xs text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                      setDropdownOpen(false);
                    }}
                    aria-label={t.clearSearch}
                    className="absolute right-2 rounded p-1 text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {dropdownOpen && searchQuery.trim().length >= 2 && (
                <div
                  role="listbox"
                  aria-label={t.selectCity}
                  className="absolute right-0 z-30 mt-1.5 w-full rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
                >
                  {searching ? (
                    <div className="px-3.5 py-2.5 text-xs text-[#475569] dark:text-slate-400">
                      {t.searchingCities}
                    </div>
                  ) : searchError ? (
                    <div className="px-3.5 py-2.5 text-xs text-[#9F1239] dark:text-rose-400">
                      {searchError}
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="px-3.5 py-2.5 text-xs text-[#475569] dark:text-slate-400">
                      {t.noCitiesFound} “{searchQuery.trim()}”.
                    </div>
                  ) : (
                    searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        role="option"
                        aria-selected={false}
                        aria-label={`${res.name}, ${res.state}`}
                        onClick={() => handlePickResult(res)}
                        className="flex w-full min-h-10 items-center justify-between border-b last:border-b-0 border-[#E2E8F0] dark:border-slate-800 px-3.5 py-2 text-left text-xs hover:bg-[#F8FAFC] dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0D9488]"
                      >
                        <span className="font-semibold text-[#0F172A] dark:text-slate-100">
                          {res.name}
                        </span>
                        <span className="text-[#475569] dark:text-slate-400">
                          {res.state}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {cities.map((city) => {
              const selected = city.id === selectedCityId;
              const liveReading = liveReadingsByCity[city.id];
              const displayAqi = liveReading ? liveReading.aqi : city.baseAqi;
              const cat = getAqiCategory(displayAqi);
              const localizedCat = getLocalizedCategory(cat.name, language);
              const localizedCity = getLocalizedCityName(city.id, city.name, language);
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => onSelectCity(city.id)}
                  aria-pressed={selected}
                  aria-label={`${localizedCity}, AQI ${displayAqi}, ${localizedCat.name}`}
                  className={`flex min-h-12 flex-col items-start justify-between rounded-lg border px-3.5 py-2.5 text-left transition-all duration-150 ease-out active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                    selected
                      ? 'border-[#0D9488] dark:border-teal-400 bg-[#F0FDFA] dark:bg-teal-950/50 text-[#0F172A] dark:text-slate-50'
                      : 'border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 text-[#475569] dark:text-slate-300 hover:border-[#CBD5E1] dark:hover:border-slate-700 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="text-xs font-semibold text-[#0F172A] dark:text-slate-100 whitespace-nowrap truncate w-full">
                    {localizedCity}
                  </span>
                  <span className="mt-1 flex items-center gap-1.5 font-mono tabular-nums text-[11px] text-[#475569] dark:text-slate-400 whitespace-nowrap truncate w-full">
                    <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                      {displayAqi}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{localizedCat.name}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom AQI Slider Drawer */}
        {isCustomAqi && (
          <div
            data-testid="custom-aqi-controls"
            className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 p-4 sm:p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <label
                  htmlFor="custom-aqi-slider"
                  className="text-xs font-semibold text-[#0F172A] dark:text-slate-200 whitespace-nowrap"
                >
                  {t.simulatedAqiLevel}
                </label>
                <span className="font-mono tabular-nums text-sm font-bold text-[#0F172A] dark:text-white">
                  {customAqiValue} · {localizedActiveCat.name}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {TEST_AQI_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => onChangeCustomAqi(preset.value)}
                    aria-label={`${preset.label} AQI ${preset.value}`}
                    className={`min-h-8 rounded-md border px-2.5 py-1 text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                      Math.abs(customAqiValue - preset.value) < 6
                        ? 'border-[#0D9488] bg-[#0D9488] text-white'
                        : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#475569] dark:text-slate-300 hover:text-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {preset.label} ({preset.value})
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3.5 flex items-center gap-3">
              <span className="font-mono tabular-nums text-[11px] text-[#475569] dark:text-slate-400">
                0
              </span>
              <input
                id="custom-aqi-slider"
                type="range"
                aria-label={t.simulatedAqiLevel}
                min={AQI_THRESHOLDS.sliderMin}
                max={AQI_THRESHOLDS.max}
                step={1}
                value={customAqiValue}
                onChange={(e) => onChangeCustomAqi(clampAqi(Number(e.target.value)))}
                className="h-2 w-full cursor-pointer accent-[#0D9488] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] rounded"
              />
              <span className="font-mono tabular-nums text-[11px] text-[#475569] dark:text-slate-400">
                500
              </span>
            </div>
          </div>
        )}

        {/* Family Health Profile Selector */}
        <div className="space-y-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-slate-200">
              <Users className="h-3.5 w-3.5 text-[#0D9488] dark:text-teal-400" aria-hidden="true" />
              <span>{t.selectProfile}</span>
            </span>
            <span className="text-xs text-[#475569] dark:text-slate-400">
              {t.focusPrefix} {localizedActiveProfile.clinicalFocus}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {profiles.map((profile) => {
              const selected = profile.id === selectedProfileId;
              const locProfile = getLocalizedProfile(profile.id, language);
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => onSelectProfile(profile.id)}
                  aria-pressed={selected}
                  aria-label={locProfile.label}
                  title={locProfile.label}
                  className={`flex min-h-12 flex-col items-start justify-center rounded-lg border px-3.5 py-2.5 text-left transition-all duration-150 ease-out active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                    selected
                      ? 'border-[#0D9488] dark:border-teal-400 bg-[#0D9488] text-white'
                      : 'border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 text-[#0F172A] dark:text-slate-300 hover:border-[#CBD5E1] dark:hover:border-slate-700 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="text-xs font-semibold whitespace-nowrap w-full truncate">
                    {locProfile.shortLabel}
                  </span>
                  <span
                    className={`mt-0.5 text-[11px] whitespace-nowrap ${
                      selected
                        ? 'text-teal-50'
                        : 'text-[#475569] dark:text-slate-400'
                    }`}
                  >
                    {t.tiers[profile.vulnerabilityTier]} {t.riskTierSuffix}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
