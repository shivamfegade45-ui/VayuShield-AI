/** @module App — Main VayuShield AI dashboard shell orchestrating preferences, telemetry, and UI sections. */
import {
  AqiGaugeAndPollutants,
  AuthModal,
  ControlWorkspaceBar,
  CopilotAssistant,
  EmergencyAlertBanner,
  ForecastChart,
  HealthPlanSection,
  HomePurificationGuide,
  ReadinessChecklist,
  StaggerSection,
  TopHeader,
} from './components';
import { FAMILY_PROFILES, INDIAN_CITIES } from './data/indianCities';
import { useAirQuality, useAppPreferences } from './hooks';
import { UI_TRANSLATIONS } from './i18n/translations';
import { AuthSession } from './types/vayu';

/**
 * Root VayuShield AI application shell composing preferences, live telemetry,
 * AI health plan synthesis, home air purification guidance, and family readiness tools.
 */
export default function App() {
  const prefs = useAppPreferences();
  const aq = useAirQuality(prefs.language, prefs.session);

  function handleAuthSuccess(newSession: AuthSession) {
    prefs.setSession(newSession);
    aq.applyAuthDefaults(newSession);
    prefs.closeAuthModal();
  }

  const footerCopy = UI_TRANSLATIONS[prefs.language].footer;
  const sectionTriggerKey = `${aq.selectedCityId}-${prefs.language}`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#090D16] dark:text-slate-100 transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#0D9488] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:outline-none"
      >
        Skip to main content
      </a>

      <TopHeader
        theme={prefs.theme}
        onToggleTheme={prefs.toggleTheme}
        language={prefs.language}
        onChangeLanguage={prefs.setLanguage}
        session={prefs.session}
        onOpenAuthModal={prefs.openAuthModal}
        onLogout={prefs.handleLogout}
      />

      <main id="main-content" className="mx-auto max-w-[1280px] space-y-7 px-4 py-8 sm:px-6 lg:px-8">
        <EmergencyAlertBanner
          aqi={aq.activeAqi}
          cityName={aq.localizedCityName}
          profileLabel={aq.localizedProfile.label}
          language={prefs.language}
        />

        <StaggerSection index={0} triggerKey={sectionTriggerKey}>
          <ControlWorkspaceBar
            cities={INDIAN_CITIES} activeCity={aq.activeCity} selectedCityId={aq.selectedCityId}
            onSelectCity={aq.handleSelectCity} onSelectSearchedCity={aq.handleSelectSearchedCity}
            liveReadingsByCity={aq.liveReadingsByCity} profiles={FAMILY_PROFILES}
            selectedProfileId={aq.selectedProfileId} onSelectProfile={aq.setSelectedProfileId}
            isCustomAqi={aq.isCustomAqi} onToggleCustomAqi={aq.handleToggleCustomAqi}
            customAqiValue={aq.customAqiValue} onChangeCustomAqi={aq.setCustomAqiValue}
            activeAqi={aq.activeAqi} language={prefs.language}
          />
        </StaggerSection>

        <StaggerSection index={1} triggerKey={sectionTriggerKey}>
          <AqiGaugeAndPollutants
            city={aq.activeCity} activeAqi={aq.activeAqi} dominantPollutant={aq.dominantPollutant}
            temperatureC={aq.temperatureC} humidityPct={aq.humidityPct} windKmh={aq.windKmh}
            isCustomAqi={aq.isCustomAqi} dataStatus={aq.dataStatus}
            lastUpdatedIso={aq.currentLiveReading?.updatedAt ?? null}
            onRefreshLive={() => void aq.loadLiveTelemetry(aq.activeCity)}
            profile={aq.activeProfile} pollutants={aq.pollutants} language={prefs.language}
          />
        </StaggerSection>

        <StaggerSection index={2} triggerKey={sectionTriggerKey}>
          <ForecastChart cityName={aq.localizedCityName} forecast={aq.forecast} language={prefs.language} />
        </StaggerSection>

        <StaggerSection index={3} triggerKey={sectionTriggerKey}>
          <HealthPlanSection
            cityName={aq.localizedCityName} aqi={aq.activeAqi} profileLabel={aq.localizedProfile.label}
            plan={aq.healthPlan} loading={aq.planLoading} error={aq.planError}
            onRegenerate={() => void aq.generateHealthPlan()}
            language={prefs.language} session={prefs.session}
          />
        </StaggerSection>

        <StaggerSection index={4} triggerKey={sectionTriggerKey}>
          <HomePurificationGuide
            cityName={aq.localizedCityName} aqi={aq.activeAqi}
            safestWindowLabel={aq.forecast.safestWindowLabel} checkedIds={prefs.homeCheckedIds}
            onToggleItem={prefs.toggleHomeGuideItem} onReset={prefs.resetHomeGuide} language={prefs.language}
          />
        </StaggerSection>

        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          <StaggerSection index={5} triggerKey={sectionTriggerKey} className="lg:col-span-7 flex flex-col">
            <CopilotAssistant
              cityName={aq.localizedCityName} aqi={aq.activeAqi} categoryName={aq.activeCategory.name}
              pm25={aq.pm25Value} pm10={aq.pm10Value} profileLabel={aq.localizedProfile.label}
              safestWindowLabel={aq.forecast.safestWindowLabel} language={prefs.language}
            />
          </StaggerSection>
          <StaggerSection index={6} triggerKey={sectionTriggerKey} className="lg:col-span-5 flex flex-col">
            <ReadinessChecklist
              items={aq.checklistItems} checkedIds={prefs.checkedIds}
              onToggleItem={prefs.toggleChecklistItem} onReset={prefs.resetChecklist}
              profileLabel={aq.localizedProfile.label} language={prefs.language}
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
        isOpen={prefs.authModalOpen}
        onClose={prefs.closeAuthModal}
        language={prefs.language}
        currentCityId={aq.selectedCityId}
        currentProfileId={aq.selectedProfileId}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
