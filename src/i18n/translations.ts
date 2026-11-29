/** @module i18n/translations — English, Hindi, and Marathi translation dictionaries and localization helpers. */
import {
  AirPurifyingPlant,
  AppLanguage,
  AqiCategoryName,
  AuthErrorCode,
  ChecklistItem,
  FamilyProfileId,
  HealthPlanPillar,
  HomePurificationItem,
  PollutantBase,
  PollutantMetric,
  VentilationTier,
} from '../types/vayu';

export interface UiDictionary {
  brandName: string;
  nav: {
    overview: string;
    forecast: string;
    healthPlan: string;
    copilot: string;
  };
  theme: {
    darkMode: string;
    lightMode: string;
    switchToDark: string;
    switchToLight: string;
  };
  languageLabel: string;
  emergency: {
    severeTitle: string;
    veryPoorTitle: string;
    aqiLabel: string;
    riskPrefix: string;
    riskSuffix: string;
    showSymptoms: string;
    hideSymptoms: string;
    symptomsHeading: string;
    symptomsList: string[];
    helplinesHeading: string;
    helplinesNumbers: string;
    commuteWarning: string;
  };
  controls: {
    title: string;
    subtitle: string;
    liveModeBtn: string;
    customModeBtn: string;
    selectCity: string;
    activeCityPrefix: string;
    searchPlaceholder: string;
    searchLabel: string;
    clearSearch: string;
    searchingCities: string;
    searchUnavailable: string;
    noCitiesFound: string;
    simulatedAqiLevel: string;
    presetGood: string;
    presetModerate: string;
    presetPoor: string;
    presetSevere: string;
    selectProfile: string;
    focusPrefix: string;
    riskTierSuffix: string;
    tiers: Record<'Critical' | 'High' | 'Elevated' | 'Standard', string>;
  };
  gauge: {
    title: string;
    customSimulation: string;
    simulatedModeActive: string;
    liveBadgePrefix: string;
    fetchingLive: string;
    fallbackBadge: string;
    refreshLiveBtn: string;
    naqiLabel: string;
    primaryPrefix: string;
    pollutantHeading: string;
    pollutantSubCustom: string;
    pollutantSubLive: string;
    pollutantSubBaseline: string;
    unitsLabel: string;
    whoLimit: string;
    cpcbLimit: string;
    customCitySmogNote: string;
  };
  forecast: {
    headingPrefix: string;
    subtitle: string;
    safestWindow: string;
    peakSmogHours: string;
    avgLabel: string;
    maxLabel: string;
    projectedAqi: string;
    statusSafest: string;
    statusPeak: string;
    statusTransitional: string;
  };
  healthPlan: {
    heading: string;
    tailoredPrefix: string;
    inWord: string;
    regenerateBtn: string;
    generatingBtn: string;
    retryBtn: string;
    pillars: {
      mask: string;
      outdoor: string;
      indoor: string;
      diet: string;
    };
    priorities: Record<HealthPlanPillar['priority'], string>;
  };
  copilot: {
    heading: string;
    subtitlePrefix: string;
    andWord: string;
    clearBtn: string;
    quickHeading: string;
    emptyTitle: string;
    emptySubtitle: string;
    thinkingPrefix: string;
    inputLabel: string;
    inputPlaceholderPrefix: string;
    orWord: string;
    askBtn: string;
    quickPrompts: string[];
  };
  checklist: {
    heading: string;
    subtitlePrefix: string;
    resetBtn: string;
    progressLabel: string;
    completedSuffix: string;
    criticalBadge: string;
    categories: Record<ChecklistItem['category'], string>;
  };
  homeGuide: {
    heading: string;
    subtitle: string;
    checklistTitle: string;
    checklistSubtitle: string;
    scoreLabel: string;
    completedSuffix: string;
    resetBtn: string;
    items: HomePurificationItem[];
    plantsTitle: string;
    plantsSubtitle: string;
    reducesLabel: string;
    plantsFootnote: string;
    plants: AirPurifyingPlant[];
    ventilation: {
      heading: string;
      windowLabel: string;
      tiers: Record<
        VentilationTier,
        {
          badge: string;
          headline: string;
          guidance: string;
        }
      >;
    };
  };
  auth: {
    loginSignUpBtn: string;
    hiPrefix: string;
    guestName: string;
    guestBadge: string;
    logoutBtn: string;
    modalTitle: string;
    modalSubtitle: string;
    loginTab: string;
    signUpTab: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    defaultCityLabel: string;
    defaultProfileLabel: string;
    loginSubmitBtn: string;
    signUpSubmitBtn: string;
    orDivider: string;
    guestBtn: string;
    guestSubnote: string;
    closeModalLabel: string;
    errors: Record<AuthErrorCode, string>;
  };
  footer: {
    left: string;
    right: string;
  };
}

export const UI_TRANSLATIONS: Record<AppLanguage, UiDictionary> = {
  en: {
    brandName: 'VayuShield AI',
    nav: {
      overview: 'Overview',
      forecast: '24h Forecast',
      healthPlan: 'Health Plan',
      copilot: 'Ask VayuShield',
    },
    theme: {
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      switchToDark: 'Switch to dark mode',
      switchToLight: 'Switch to light mode',
    },
    languageLabel: 'Select language',
    emergency: {
      severeTitle: 'Severe Air Quality Emergency (AQI > 400)',
      veryPoorTitle: 'Very Poor Air Quality Alert (AQI > 300)',
      aqiLabel: 'AQI',
      riskPrefix: 'High respiratory distress risk for',
      riskSuffix:
        'Suspend outdoor exertion, keep rescue medications accessible, and switch indoor purifiers to high.',
      showSymptoms: 'Emergency Symptoms & Help',
      hideSymptoms: 'Hide Emergency Symptoms',
      symptomsHeading: 'Seek Immediate Medical Care If Experiencing:',
      symptomsList: [
        'Persistent wheezing, chest tightness, or difficulty speaking full sentences',
        'Resting pulse oximeter reading (SpO2) dropping below 94%',
        'Bluish lips/fingertips or acute shortness of breath unresponsive to reliever inhaler',
      ],
      helplinesHeading: 'India Emergency Medical Helplines',
      helplinesNumbers: 'National Emergency: 112 · Ambulance: 108 / 102',
      commuteWarning:
        'If commuting outdoors is unavoidable, wear a sealed N95/N99 mask and limit exposure under 15 minutes.',
    },
    controls: {
      title: 'Urban Air Quality & Family Protection Console',
      subtitle:
        'Monitor live Indian city air quality, identify safe outdoor hours, and generate tailored clinical guidance for vulnerable household members.',
      liveModeBtn: 'Live City Data',
      customModeBtn: 'Custom AQI Test',
      selectCity: 'Select Indian City',
      activeCityPrefix: 'Active:',
      searchPlaceholder: 'Search any Indian city (Jaipur, Kochi...)',
      searchLabel: 'Search any Indian city',
      clearSearch: 'Clear city search',
      searchingCities: 'Searching Indian cities...',
      searchUnavailable: 'City search unavailable right now.',
      noCitiesFound: 'No matching cities found for',
      simulatedAqiLevel: 'Simulated AQI Level',
      presetGood: 'Good',
      presetModerate: 'Moderate',
      presetPoor: 'Poor',
      presetSevere: 'Severe',
      selectProfile: 'Select Vulnerable Family Profile',
      focusPrefix: 'Focus:',
      riskTierSuffix: 'Risk Tier',
      tiers: {
        Critical: 'Critical',
        High: 'High',
        Elevated: 'Elevated',
        Standard: 'Standard',
      },
    },
    gauge: {
      title: 'Air Quality Index',
      customSimulation: 'Custom Simulation',
      simulatedModeActive: 'Simulated AQI Mode Active',
      liveBadgePrefix: 'LIVE • Updated',
      fetchingLive: 'Fetching Open-Meteo live telemetry...',
      fallbackBadge: 'Fallback Baseline Active · Live API unreachable',
      refreshLiveBtn: 'Refresh Live Data',
      naqiLabel: 'Indian CPCB NAQI',
      primaryPrefix: 'Primary:',
      pollutantHeading: 'Pollutant Concentration Breakdown',
      pollutantSubCustom: 'Simulated pollutant concentrations scaled to custom AQI',
      pollutantSubLive: 'Live Open-Meteo readings benchmarked against WHO 2021 & India CPCB limits',
      pollutantSubBaseline: 'Baseline concentrations benchmarked against WHO 2021 & India CPCB limits',
      unitsLabel: 'Units: µg/m³',
      whoLimit: 'WHO Limit:',
      cpcbLimit: 'CPCB Limit:',
      customCitySmogNote: 'Live Open-Meteo atmospheric composition and 24-hour dispersion telemetry.',
    },
    forecast: {
      headingPrefix: '24-Hour Winter Smog Forecast —',
      subtitle:
        'Diurnal boundary-layer curve showing morning/evening inversion peaks and midday thermal dispersion.',
      safestWindow: 'Safest Outdoor Window',
      peakSmogHours: 'High Smog Peak Hours',
      avgLabel: 'Avg',
      maxLabel: 'Max',
      projectedAqi: 'Projected AQI',
      statusSafest: 'Recommended window for brief outdoor transit',
      statusPeak: 'Peak smog inversion — avoid outdoor exposure',
      statusTransitional: 'Transitional dispersion hour',
    },
    healthPlan: {
      heading: 'Personalized Daily Health & Action Plan',
      tailoredPrefix: 'Tailored by Gemini AI for',
      inWord: 'in',
      regenerateBtn: 'Regenerate AI Plan',
      generatingBtn: 'Generating Plan...',
      retryBtn: 'Retry Generation',
      pillars: {
        mask: 'Mask Type & Filtration',
        outdoor: 'Outdoor Activity & Exercise',
        indoor: 'Indoor Air Care & Ventilation',
        diet: 'Lung-Protective Diet & Hydration',
      },
      priorities: {
        Essential: 'Essential Priority',
        High: 'High Priority',
        Recommended: 'Recommended Priority',
      },
    },
    copilot: {
      heading: 'Ask VayuShield Copilot',
      subtitlePrefix: 'Medically-grounded guidance aware of',
      andWord: 'and',
      clearBtn: 'Clear',
      quickHeading: 'Quick Family Questions',
      emptyTitle:
        'Select a quick question above or ask about masks, morning walks, air purifiers, or symptoms.',
      emptySubtitle: 'Responses adapt automatically to the active city AQI and family profile.',
      thinkingPrefix: 'Reviewing clinical air-quality guidance for',
      inputLabel: 'Ask VayuShield a health or air quality question',
      inputPlaceholderPrefix: 'Ask about',
      orWord: 'air quality or',
      askBtn: 'Ask',
      quickPrompts: [
        'Is it safe for my asthmatic father to walk at 7 AM?',
        'Best indoor plants for PM2.5?',
        'How to seal windows against winter smog?',
        'Which N95 mask fits children under 12 best?',
      ],
    },
    checklist: {
      heading: 'Commute & School Readiness',
      subtitlePrefix: 'Clean-route & morning departure verification for',
      resetBtn: 'Reset',
      progressLabel: 'Readiness Progress',
      completedSuffix: 'completed',
      criticalBadge: 'Critical at current AQI',
      categories: {
        Commute: 'Commute',
        'School & Family': 'School & Family',
        'Emergency Kit': 'Emergency Kit',
      },
    },
    homeGuide: {
      heading: 'Low-Cost Home Air Purification Guide',
      subtitle:
        'Practical zero-to-low-cost Indian household habits, NASA-studied indoor plants, and AQI-timed window ventilation.',
      checklistTitle: 'Indian Household Dust & Smog Checklist',
      checklistSubtitle: 'Zero-cost daily actions to cut indoor PM2.5 buildup',
      scoreLabel: 'Home Protection Score',
      completedSuffix: 'actions done',
      resetBtn: 'Reset',
      items: [
        {
          id: 'wet-mop',
          text: 'Wet-mop floors instead of dry sweeping',
          detail:
            'Dry broom sweeping kicks settled PM2.5 & road dust back into breathing height; wipe shelves with a damp cloth.',
          costLabel: 'Zero cost',
        },
        {
          id: 'damp-seal',
          text: 'Seal window & door gaps with damp towels during peak smog',
          detail:
            'Place rolled damp towels along balcony sliding tracks and door bottoms when morning/evening smog peaks.',
          costLabel: 'Zero cost',
        },
        {
          id: 'kitchen-exhaust',
          text: 'Use kitchen exhaust fans only while cooking',
          detail:
            'Run exhaust during tadka/frying to clear cooking smoke, then switch off immediately so outdoor smog isn’t pulled indoors.',
          costLabel: 'Zero cost',
        },
        {
          id: 'no-agarbatti-coils',
          text: 'Avoid incense (agarbatti), dhoop, or mosquito coils indoors',
          detail:
            'Burning sticks or coils inside closed winter rooms spikes indoor PM2.5 past 400 µg/m³; use bed nets or liquid vaporizers.',
          costLabel: 'Zero cost',
        },
        {
          id: 'shoes-entryway',
          text: 'Leave outdoor footwear outside & wipe fan blades weekly',
          detail:
            'Prevents toxic tire/brake dust from tracking into bedrooms where children and seniors spend most of the day.',
          costLabel: 'Zero cost',
        },
      ],
      plantsTitle: 'NASA-Approved Air Purifying Plants',
      plantsSubtitle: 'Hardy indoor plants suited for Indian homes',
      reducesLabel: 'Helps reduce:',
      plantsFootnote:
        'Plants help absorb indoor gaseous VOCs; pair them with wet mopping & gap sealing for PM2.5 particulate control.',
      plants: [
        {
          id: 'snake-plant',
          name: 'Snake Plant',
          botanicalName: 'Dracaena trifasciata',
          pollutants: ['Formaldehyde', 'Benzene', 'NO₂'],
          careTip: 'Water every 10–14 days once soil dries; releases oxygen at night.',
          lightLevel: 'Low–Bright Indirect',
        },
        {
          id: 'areca-palm',
          name: 'Areca Palm',
          botanicalName: 'Dypsis lutescens',
          pollutants: ['Formaldehyde', 'Xylene', 'Toluene'],
          careTip: 'Keep soil lightly moist; wipe dusty fronds weekly with a damp cloth.',
          lightLevel: 'Bright Indirect',
        },
        {
          id: 'peace-lily',
          name: 'Peace Lily',
          botanicalName: 'Spathiphyllum',
          pollutants: ['Benzene', 'Ammonia', 'Trichloroethylene'],
          careTip: 'Water weekly when leaves slightly droop; keep away from curious pets.',
          lightLevel: 'Shade / Low Light',
        },
        {
          id: 'spider-plant',
          name: 'Spider Plant',
          botanicalName: 'Chlorophytum comosum',
          pollutants: ['Carbon Monoxide', 'Formaldehyde', 'Xylene'],
          careTip: 'Water 1–2× weekly; thrives easily on Indian window sills & balconies.',
          lightLevel: 'Moderate Indirect',
        },
      ],
      ventilation: {
        heading: 'Smart Ventilation Timer Tip',
        windowLabel: 'Best Window Today:',
        tiers: {
          'open-freely': {
            badge: 'Open Freely',
            headline: 'Safe to open windows for natural cross-ventilation',
            guidance:
              'Outdoor air is clean enough to flush stale indoor CO₂. Keep balcony & opposite windows open 30–60 minutes, especially during',
          },
          'timed-window': {
            badge: 'Timed Window Only',
            headline: 'Open windows briefly only during midday dispersion',
            guidance:
              'Keep windows shut during morning & night inversion. Open for 15–20 minutes for fresh air only during your safest window:',
          },
          'keep-shut': {
            badge: 'Keep Tightly Shut',
            headline: 'Keep all exterior windows tightly closed & seal gaps',
            guidance:
              'Outdoor smog will rapidly worsen indoor air. Seal drafts with damp towels; only crack a window 5 minutes for cooking smoke during',
          },
        },
      },
    },
    auth: {
      loginSignUpBtn: 'Login / Sign Up',
      hiPrefix: 'Hi,',
      guestName: 'Guest',
      guestBadge: 'Demo Mode',
      logoutBtn: 'Logout',
      modalTitle: 'VayuShield Family Account',
      modalSubtitle: 'Save your home city & family health profile locally for personalized daily alerts.',
      loginTab: 'Login',
      signUpTab: 'Sign Up',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g. Aarav Mehta',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Minimum 6 characters',
      defaultCityLabel: 'Default City',
      defaultProfileLabel: 'Family Health Profile',
      loginSubmitBtn: 'Login to Dashboard',
      signUpSubmitBtn: 'Create Account & Apply Profile',
      orDivider: 'or',
      guestBtn: 'Continue as Guest (Demo Mode)',
      guestSubnote: 'Instant access to all live telemetry and Gemini AI tools without registration.',
      closeModalLabel: 'Close authentication dialog',
      errors: {
        invalid_name: 'Please enter your name (at least 2 characters).',
        invalid_email: 'Please enter a valid email address.',
        invalid_password: 'Password must be at least 6 characters.',
        email_exists: 'An account with this email already exists. Please login instead.',
        invalid_credentials: 'Incorrect email or password. Please check and try again.',
      },
    },
    footer: {
      left: 'VayuShield AI · Live Telemetry via Open-Meteo & CPCB NAQI Standards',
      right: 'Clinical guidance supplements, and does not replace, emergency medical care.',
    },
  },

  hi: {
    brandName: 'VayuShield AI',
    nav: {
      overview: 'अवलोकन',
      forecast: '24 घंटे का पूर्वानुमान',
      healthPlan: 'स्वास्थ्य योजना',
      copilot: 'वायुशील्ड से पूछें',
    },
    theme: {
      darkMode: 'डार्क मोड',
      lightMode: 'लाइट मोड',
      switchToDark: 'डार्क मोड चालू करें',
      switchToLight: 'लाइट मोड चालू करें',
    },
    languageLabel: 'भाषा चुनें',
    emergency: {
      severeTitle: 'गंभीर वायु गुणवत्ता आपातकाल (AQI > 400)',
      veryPoorTitle: 'अत्यंत खराब वायु गुणवत्ता चेतावनी (AQI > 300)',
      aqiLabel: 'AQI',
      riskPrefix: 'इनके लिए श्वसन संकट का उच्च जोखिम:',
      riskSuffix:
        'बाहरी व्यायाम तुरंत रोकें, आपातकालीन दवाएं पास रखें और घर के एयर प्यूरीफायर को तेज़ मोड पर चलाएं।',
      showSymptoms: 'आपातकालीन लक्षण व सहायता',
      hideSymptoms: 'लक्षण सूची छिपाएं',
      symptomsHeading: 'ये लक्षण दिखने पर तुरंत डॉक्टर से संपर्क करें:',
      symptomsList: [
        'लगातार घरघराहट, सीने में जकड़न या पूरा वाक्य बोलने में सांस फूलना',
        'पल्स ऑक्सीमीटर पर ऑक्सीजन स्तर (SpO2) 94% से कम होना',
        'होंठ/नाखून नीले पड़ना या इनहेलर के बाद भी सांस की तकलीफ बनी रहना',
      ],
      helplinesHeading: 'भारत आपातकालीन चिकित्सा हेल्पलाइन',
      helplinesNumbers: 'राष्ट्रीय आपातकाल: 112 · एम्बुलेंस: 108 / 102',
      commuteWarning:
        'यदि बाहर जाना अत्यंत आवश्यक हो, तो अच्छी फिटिंग वाला N95/N99 मास्क पहनें और बाहर रहने का समय 15 मिनट से कम रखें।',
    },
    controls: {
      title: 'शहरी वायु गुणवत्ता और परिवार सुरक्षा कंसोल',
      subtitle:
        'भारतीय शहरों की लाइव वायु गुणवत्ता देखें, बाहर जाने का सुरक्षित समय जानें और संवेदनशील सदस्यों के लिए स्वास्थ्य मार्गदर्शन प्राप्त करें।',
      liveModeBtn: 'लाइव शहर डेटा',
      customModeBtn: 'कस्टम AQI परीक्षण',
      selectCity: 'भारतीय शहर चुनें',
      activeCityPrefix: 'सक्रिय:',
      searchPlaceholder: 'कोई भी भारतीय शहर खोजें (जयपुर, कोच्चि...)',
      searchLabel: 'कोई भी भारतीय शहर खोजें',
      clearSearch: 'खोज साफ़ करें',
      searchingCities: 'भारतीय शहर खोजे जा रहे हैं...',
      searchUnavailable: 'शहर खोज सेवा अभी उपलब्ध नहीं है।',
      noCitiesFound: 'कोई मिलता-जुलता शहर नहीं मिला:',
      simulatedAqiLevel: 'सिम्युलेटेड AQI स्तर',
      presetGood: 'अच्छा',
      presetModerate: 'मध्यम',
      presetPoor: 'खराब',
      presetSevere: 'गंभीर',
      selectProfile: 'संवेदनशील पारिवारिक प्रोफ़ाइल चुनें',
      focusPrefix: 'मुख्य ध्यान:',
      riskTierSuffix: 'जोखिम स्तर',
      tiers: {
        Critical: 'अति गंभीर',
        High: 'उच्च',
        Elevated: 'मध्यम-उच्च',
        Standard: 'सामान्य',
      },
    },
    gauge: {
      title: 'वायु गुणवत्ता सूचकांक (AQI)',
      customSimulation: 'कस्टम सिम्युलेशन',
      simulatedModeActive: 'कस्टम AQI परीक्षण मोड सक्रिय',
      liveBadgePrefix: 'LIVE • अपडेटेड',
      fetchingLive: 'Open-Meteo से लाइव डेटा लाया जा रहा है...',
      fallbackBadge: 'फ़ॉलबैक डेटा सक्रिय · लाइव API उपलब्ध नहीं',
      refreshLiveBtn: 'लाइव डेटा रिफ्रेश करें',
      naqiLabel: 'भारतीय CPCB NAQI',
      primaryPrefix: 'मुख्य प्रदूषक:',
      pollutantHeading: 'प्रदूषक तत्वों का विवरण',
      pollutantSubCustom: 'कस्टम AQI के अनुसार अनुमानित प्रदूषक स्तर',
      pollutantSubLive: 'WHO 2021 और भारतीय CPCB मानकों की तुलना में लाइव Open-Meteo स्तर',
      pollutantSubBaseline: 'WHO 2021 और भारतीय CPCB मानकों की तुलना में आधारभूत स्तर',
      unitsLabel: 'इकाई: µg/m³',
      whoLimit: 'WHO सीमा:',
      cpcbLimit: 'CPCB सीमा:',
      customCitySmogNote: 'Open-Meteo से प्राप्त लाइव वायु संरचना और 24 घंटे का फैलाव पूर्वानुमान।',
    },
    forecast: {
      headingPrefix: '24 घंटे का शीतकालीन स्मॉग पूर्वानुमान —',
      subtitle: 'सुबह/रात के स्मॉग शिखर और दोपहर के फैलाव को दर्शाता 24 घंटे का ग्राफ़।',
      safestWindow: 'बाहर जाने का सबसे सुरक्षित समय',
      peakSmogHours: 'अधिकतम स्मॉग के घंटे',
      avgLabel: 'औसत',
      maxLabel: 'अधिकतम',
      projectedAqi: 'अनुमानित AQI',
      statusSafest: 'ज़रूरी काम के लिए बाहर निकलने का सबसे उपयुक्त समय',
      statusPeak: 'तेज़ स्मॉग स्तर — बाहर जाने से बचें',
      statusTransitional: 'परिवर्तनशील वायु गुणवत्ता समय',
    },
    healthPlan: {
      heading: 'व्यक्तिगत दैनिक स्वास्थ्य और सुरक्षा योजना',
      tailoredPrefix: 'Gemini AI द्वारा विशेष रूप से तैयार:',
      inWord: '—',
      regenerateBtn: 'योजना फिर से बनाएं',
      generatingBtn: 'योजना बन रही है...',
      retryBtn: 'पुनः प्रयास करें',
      pillars: {
        mask: 'मास्क और फ़िल्ट्रेशन',
        outdoor: 'बाहरी गतिविधि और व्यायाम',
        indoor: 'घर के अंदर की हवा और वेंटिलेशन',
        diet: 'फेफड़ों की रक्षा के लिए आहार व पानी',
      },
      priorities: {
        Essential: 'अति आवश्यक',
        High: 'उच्च प्राथमिकता',
        Recommended: 'अनुशंसित',
      },
    },
    copilot: {
      heading: 'वायुशील्ड AI सहायक से पूछें',
      subtitlePrefix: 'चिकित्सीय आधार पर मार्गदर्शन — संदर्भ:',
      andWord: 'और',
      clearBtn: 'साफ़ करें',
      quickHeading: 'परिवार के त्वरित प्रश्न',
      emptyTitle: 'ऊपर दिए गए किसी प्रश्न को चुनें या मास्क, सुबह की सैर, एयर प्यूरीफायर या लक्षणों के बारे में पूछें।',
      emptySubtitle: 'उत्तर सक्रिय शहर के AQI और पारिवारिक प्रोफ़ाइल के अनुसार अपने आप बदलते हैं।',
      thinkingPrefix: 'सुरक्षा मार्गदर्शन तैयार किया जा रहा है:',
      inputLabel: 'वायुशील्ड से स्वास्थ्य या वायु गुणवत्ता प्रश्न पूछें',
      inputPlaceholderPrefix: 'पूछें:',
      orWord: 'की हवा या',
      askBtn: 'पूछें',
      quickPrompts: [
        'क्या अस्थमा से पीड़ित मेरे पिताजी के लिए सुबह 7 बजे टहलना सुरक्षित है?',
        'PM2.5 कम करने के लिए घर के अंदर के सबसे अच्छे पौधे कौन से हैं?',
        'सर्दियों के स्मॉग से खिड़कियों को सील कैसे करें?',
        '12 साल से कम उम्र के बच्चों के लिए कौन सा N95 मास्क सबसे सही है?',
      ],
    },
    checklist: {
      heading: 'सफ़र और स्कूल तैयारी सूची',
      subtitlePrefix: 'घर से निकलने से पहले सुरक्षा जांच —',
      resetBtn: 'रीसेट',
      progressLabel: 'तैयारी प्रगति',
      completedSuffix: 'पूर्ण',
      criticalBadge: 'मौजूदा AQI पर अति आवश्यक',
      categories: {
        Commute: 'यात्रा सुरक्षा',
        'School & Family': 'स्कूल व परिवार',
        'Emergency Kit': 'आपातकालीन किट',
      },
    },
    homeGuide: {
      heading: 'किफायती घरेलू वायु शुद्धिकरण गाइड',
      subtitle:
        'सर्दियों के स्मॉग में घर के अंदर PM2.5 कम करने के आसान भारतीय उपाय, NASA द्वारा अध्ययन किए गए पौधे और स्मार्ट वेंटिलेशन सलाह।',
      checklistTitle: 'भारतीय घरेलू धूल व स्मॉग सुरक्षा सूची',
      checklistSubtitle: 'बिना अतिरिक्त खर्च के घर की हवा साफ रखने के दैनिक उपाय',
      scoreLabel: 'घर सुरक्षा स्कोर',
      completedSuffix: 'उपाय पूर्ण',
      resetBtn: 'रीसेट',
      items: [
        {
          id: 'wet-mop',
          text: 'सूखी झाड़ू की जगह गीला पोंछा लगाएं',
          detail:
            'सूखी झाड़ू लगाने से ज़मीन पर बैठा PM2.5 और धूल फिर से हवा में उड़ती है; टेबल-खिड़की भी गीले कपड़े से पोंछें।',
          costLabel: 'निःशुल्क',
        },
        {
          id: 'damp-seal',
          text: 'स्मॉग के समय खिड़की-दरवाज़ों के गैप गीले तौलिये से बंद करें',
          detail:
            'सुबह और शाम के तेज़ स्मॉग में बालकनी की स्लाइडिंग और दरवाज़ों के नीचे मुड़ा हुआ गीला कपड़ा या तौलिया रखें।',
          costLabel: 'निःशुल्क',
        },
        {
          id: 'kitchen-exhaust',
          text: 'किचन एग्जॉस्ट फैन केवल खाना पकाते समय ही चलाएं',
          detail:
            'तड़का या तलते समय धुआं निकालने के लिए चलाएं और तुरंत बंद कर दें ताकि बाहर की खराब हवा अंदर न खिंचे।',
          costLabel: 'निःशुल्क',
        },
        {
          id: 'no-agarbatti-coils',
          text: 'बंद कमरे में अगरबत्ती, धूप या मच्छर कॉइल न जलाएं',
          detail:
            'बंद सर्द कमरे में अगरबत्ती या कॉइल से PM2.5 का स्तर 400 µg/m³ से पार जा सकता है; मच्छरदानी या लिक्विड वेपोराइज़र अपनाएं।',
          costLabel: 'निःशुल्क',
        },
        {
          id: 'shoes-entryway',
          text: 'बाहर के जूते-चप्पल दरवाज़े पर उतारें और पंखे हर हफ्ते पोंछें',
          detail:
            'सड़क की धूल और टायर के कण बेडरूम में आने से रुकते हैं, जिससे बच्चों और बुजुर्गों के फेफड़े सुरक्षित रहते हैं।',
          costLabel: 'निःशुल्क',
        },
      ],
      plantsTitle: 'NASA द्वारा प्रमाणित वायु शुद्ध करने वाले पौधे',
      plantsSubtitle: 'भारतीय घरों में आसानी से लगने वाले इनडोर पौधे',
      reducesLabel: 'कम करने में सहायक:',
      plantsFootnote:
        'पौधे हानिकारक गैसों (VOCs) को सोखने में मदद करते हैं; PM2.5 धूल कणों के लिए गीले पोंछे व खिड़की सीलिंग के साथ अपनाएं।',
      plants: [
        {
          id: 'snake-plant',
          name: 'स्नेक प्लांट (Snake Plant)',
          botanicalName: 'Dracaena trifasciata',
          pollutants: ['फ़ॉर्मल्डिहाइड', 'बेंज़ीन', 'NO₂'],
          careTip: 'मिट्टी सूखने पर हर 10–14 दिन में पानी दें; रात में भी ऑक्सीजन छोड़ता है।',
          lightLevel: 'कम से मध्यम रोशनी',
        },
        {
          id: 'areca-palm',
          name: 'एरेका पाम (Areca Palm)',
          botanicalName: 'Dypsis lutescens',
          pollutants: ['फ़ॉर्मल्डिहाइड', 'ज़ाइलीन', 'टॉल्यूईन'],
          careTip: 'मिट्टी में हल्की नमी रखें; पत्तियों पर जमी धूल हर हफ्ते गीले कपड़े से पोंछें।',
          lightLevel: 'तेज़ अप्रत्यक्ष धूप',
        },
        {
          id: 'peace-lily',
          name: 'पीस लिली (Peace Lily)',
          botanicalName: 'Spathiphyllum',
          pollutants: ['बेंज़ीन', 'अमोनिया', 'ट्राईक्लोरोएथिलीन'],
          careTip: 'पत्तियां हल्की झुकने पर हफ्ते में एक बार पानी दें; पालतू पशुओं से दूर रखें।',
          lightLevel: 'छाया / कम रोशनी',
        },
        {
          id: 'spider-plant',
          name: 'स्पाइडर प्लांट (Spider Plant)',
          botanicalName: 'Chlorophytum comosum',
          pollutants: ['कार्बन मोनोऑक्साइड', 'फ़ॉर्मल्डिहाइड', 'ज़ाइलीन'],
          careTip: 'हफ्ते में 1–2 बार पानी दें; भारतीय बालकनी व खिड़की के पास आसानी से बढ़ता है।',
          lightLevel: 'मध्यम अप्रत्यक्ष रोशनी',
        },
      ],
      ventilation: {
        heading: 'स्मार्ट वेंटिलेशन टाइमर सलाह',
        windowLabel: 'आज का सुरक्षित समय:',
        tiers: {
          'open-freely': {
            badge: 'खिड़कियां खोल सकते हैं',
            headline: 'ताज़ी हवा के लिए क्रॉस-वेंटिलेशन सुरक्षित है',
            guidance:
              'बाहर की हवा स्वच्छ है। कमरे की बासी हवा निकालने के लिए 30–60 मिनट खिड़कियां खोलें, विशेषकर इस समय:',
          },
          'timed-window': {
            badge: 'केवल दोपहर में खोलें',
            headline: 'केवल दोपहर के सुरक्षित समय में ही खिड़कियां थोड़ी देर खोलें',
            guidance:
              'सुबह और रात के स्मॉग में खिड़कियां बंद रखें। ताज़ी हवा के लिए केवल 15–20 मिनट इस सुरक्षित समय में खोलें:',
          },
          'keep-shut': {
            badge: 'पूरी तरह बंद रखें',
            headline: 'सभी बाहरी खिड़कियां कसकर बंद रखें और गैप सील करें',
            guidance:
              'बाहर का भारी स्मॉग कमरे की हवा तुरंत खराब कर देगा। खिड़कियां गीले तौलिये से सील करें; खाना बनाते समय धुआं होने पर ही 5 मिनट खोलें:',
          },
        },
      },
    },
    auth: {
      loginSignUpBtn: 'लॉगिन / साइन अप',
      hiPrefix: 'नमस्ते,',
      guestName: 'अतिथि',
      guestBadge: 'डेमो मोड',
      logoutBtn: 'लॉगआउट',
      modalTitle: 'वायुशील्ड परिवार खाता',
      modalSubtitle: 'व्यक्तिगत दैनिक अलर्ट के लिए अपना शहर और पारिवारिक स्वास्थ्य प्रोफ़ाइल ब्राउज़र में सहेजें।',
      loginTab: 'लॉगिन',
      signUpTab: 'साइन अप',
      nameLabel: 'पूरा नाम',
      namePlaceholder: 'उदा. आरव मेहता',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'कम से कम 6 अक्षर',
      defaultCityLabel: 'डिफ़ॉल्ट शहर',
      defaultProfileLabel: 'पारिवारिक स्वास्थ्य प्रोफ़ाइल',
      loginSubmitBtn: 'डैशबोर्ड में लॉगिन करें',
      signUpSubmitBtn: 'खाता बनाएं और प्रोफ़ाइल लागू करें',
      orDivider: 'या',
      guestBtn: 'अतिथि के रूप में जारी रखें (डेमो मोड)',
      guestSubnote: 'बिना पंजीकरण के सभी लाइव AQI और Gemini AI सुविधाओं का तुरंत उपयोग करें।',
      closeModalLabel: 'लॉगिन विंडो बंद करें',
      errors: {
        invalid_name: 'कृपया कम से कम 2 अक्षरों का नाम दर्ज करें।',
        invalid_email: 'कृपया एक मान्य ईमेल पता दर्ज करें।',
        invalid_password: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
        email_exists: 'इस ईमेल से खाता पहले से मौजूद है। कृपया लॉगिन करें।',
        invalid_credentials: 'ईमेल या पासवर्ड गलत है। कृपया जांच कर पुनः प्रयास करें।',
      },
    },
    footer: {
      left: 'VayuShield AI · Open-Meteo लाइव डेटा और CPCB NAQI मानक',
      right: 'यह स्वास्थ्य मार्गदर्शन सहायक है; आपात स्थिति में डॉक्टर की सलाह सर्वोपरि है।',
    },
  },

  mr: {
    brandName: 'VayuShield AI',
    nav: {
      overview: 'आढावा',
      forecast: '24 तासांचा अंदाज',
      healthPlan: 'आरोग्य योजना',
      copilot: 'वायुशील्डला विचारा',
    },
    theme: {
      darkMode: 'डार्क मोड',
      lightMode: 'लाइट मोड',
      switchToDark: 'डार्क मोड सुरू करा',
      switchToLight: 'लाइट मोड सुरू करा',
    },
    languageLabel: 'भाषा निवडा',
    emergency: {
      severeTitle: 'तीव्र हवा प्रदूषण आणीबाणी (AQI > 400)',
      veryPoorTitle: 'अत्यंत खराब हवा गुणवत्ता इशारा (AQI > 300)',
      aqiLabel: 'AQI',
      riskPrefix: 'श्वसनाच्या त्रासाचा उच्च धोका:',
      riskSuffix:
        'बाहेरील व्यायाम थांबवा, आवश्यक औषधे जवळ ठेवा आणि घरातील एअर प्युरिफायर उच्च वेगावर सुरू करा.',
      showSymptoms: 'तातडीची लक्षणे व मदत',
      hideSymptoms: 'लक्षणांची माहिती लपवा',
      symptomsHeading: 'ही लक्षणे दिसल्यास त्वरित वैद्यकीय मदत घ्या:',
      symptomsList: [
        'सतत घरघर, छातीत घट्टपणा किंवा पूर्ण वाक्य बोलताना धाप लागणे',
        'पल्स ऑक्सीमीटरवर ऑक्सिजन पातळी (SpO2) 94% पेक्षा कमी होणे',
        'ओठ/नखे निळसर पडणे किंवा इनहेलर घेऊनही श्वास घेण्यास त्रास होणे',
      ],
      helplinesHeading: 'भारत आपत्कालीन वैद्यकीय हेल्पलाइन',
      helplinesNumbers: 'राष्ट्रीय आणीबाणी: 112 · रुग्णवाहिका: 108 / 102',
      commuteWarning:
        'बाहेर जाणे अत्यावश्यक असल्यास घट्ट बसणारा N95/N99 मास्क वापरा आणि बाहेरचा वेळ 15 मिनिटांपेक्षा कमी ठेवा.',
    },
    controls: {
      title: 'शहरी हवा गुणवत्ता आणि कुटुंब संरक्षण कन्सोल',
      subtitle:
        'भारतीय शहरांतील थेट हवा गुणवत्ता तपासा, बाहेर पडण्याची सुरक्षित वेळ जाणून घ्या आणि कुटुंबासाठी तज्ज्ञ आरोग्य सल्ला मिळवा.',
      liveModeBtn: 'लाइव्ह शहर डेटा',
      customModeBtn: 'कस्टम AQI चाचणी',
      selectCity: 'भारतीय शहर निवडा',
      activeCityPrefix: 'सक्रिय:',
      searchPlaceholder: 'कोणतेही भारतीय शहर शोधा (जयपूर, कोची...)',
      searchLabel: 'कोणतेही भारतीय शहर शोधा',
      clearSearch: 'शोध साफ करा',
      searchingCities: 'भारतीय शहरे शोधत आहे...',
      searchUnavailable: 'शहर शोध सेवा सध्या उपलब्ध नाही.',
      noCitiesFound: 'जुळणारे शहर सापडले नाही:',
      simulatedAqiLevel: 'सिम्युलेटेड AQI पातळी',
      presetGood: 'चांगले',
      presetModerate: 'मध्यम',
      presetPoor: 'खराब',
      presetSevere: 'तीव्र',
      selectProfile: 'संवेदनशील कौटुंबिक प्रोफाइल निवडा',
      focusPrefix: 'मुख्य लक्ष:',
      riskTierSuffix: 'धोका स्तर',
      tiers: {
        Critical: 'अती गंभीर',
        High: 'उच्च',
        Elevated: 'मध्यम-उच्च',
        Standard: 'सामान्य',
      },
    },
    gauge: {
      title: 'हवा गुणवत्ता निर्देशांक (AQI)',
      customSimulation: 'कस्टम सिम्युलेशन',
      simulatedModeActive: 'कस्टम AQI चाचणी मोड सुरू',
      liveBadgePrefix: 'LIVE • अपडेटेड',
      fetchingLive: 'Open-Meteo कडून थेट डेटा आणत आहे...',
      fallbackBadge: 'पर्यायी डेटा सुरू · लाइव्ह API अनुपलब्ध',
      refreshLiveBtn: 'लाइव्ह डेटा रिफ्रेश करा',
      naqiLabel: 'भारतीय CPCB NAQI',
      primaryPrefix: 'मुख्य प्रदूषक:',
      pollutantHeading: 'प्रदूषक घटकांचे विश्लेषण',
      pollutantSubCustom: 'कस्टम AQI नुसार अंदाजित प्रदूषक पातळी',
      pollutantSubLive: 'WHO 2021 आणि भारतीय CPCB मर्यादांशी तुलना केलेले थेट Open-Meteo वाचन',
      pollutantSubBaseline: 'WHO 2021 आणि भारतीय CPCB मर्यादांशी तुलना केलेली मूळ पातळी',
      unitsLabel: 'एकक: µg/m³',
      whoLimit: 'WHO मर्यादा:',
      cpcbLimit: 'CPCB मर्यादा:',
      customCitySmogNote: 'Open-Meteo कडील थेट हवा रचना आणि 24 तासांचा प्रदूषण अंदाज.',
    },
    forecast: {
      headingPrefix: '24 तासांचा हिवाळी धुके व प्रदूषण अंदाज —',
      subtitle: 'सकाळ/रात्रीचे उच्च प्रदूषण आणि दुपारची स्वच्छ विरळ हवा दर्शवणारा 24 तासांचा आलेख.',
      safestWindow: 'बाहेर पडण्यासाठी सुरक्षित वेळ',
      peakSmogHours: 'तीव्र धुके व प्रदूषणाचे तास',
      avgLabel: 'सरासरी',
      maxLabel: 'कमाल',
      projectedAqi: 'अंदाजित AQI',
      statusSafest: 'अत्यावश्यक कामासाठी बाहेर पडण्याची सर्वोत्तम वेळ',
      statusPeak: 'तीव्र प्रदूषण पातळी — बाहेर जाणे टाळा',
      statusTransitional: 'बदलती हवा गुणवत्ता वेळ',
    },
    healthPlan: {
      heading: 'वैयक्तिक दैनंदिन आरोग्य आणि संरक्षण योजना',
      tailoredPrefix: 'Gemini AI ने खास तयार केलेली योजना:',
      inWord: '—',
      regenerateBtn: 'नवीन योजना तयार करा',
      generatingBtn: 'योजना तयार होत आहे...',
      retryBtn: 'पुन्हा प्रयत्न करा',
      pillars: {
        mask: 'मास्क प्रकार आणि गाळण',
        outdoor: 'बाहेरील हालचाल आणि व्यायाम',
        indoor: 'घरातील हवा आणि वायुवीजन',
        diet: 'फुफ्फुसांच्या संरक्षणासाठी आहार व पाणी',
      },
      priorities: {
        Essential: 'अत्यावश्यक',
        High: 'उच्च प्राधान्य',
        Recommended: 'शिफारस केलेले',
      },
    },
    copilot: {
      heading: 'वायुशील्ड AI सहाय्यकाला विचारा',
      subtitlePrefix: 'सक्रिय संदर्भानुसार वैद्यकीय मार्गदर्शन:',
      andWord: 'आणि',
      clearBtn: 'साफ करा',
      quickHeading: 'कुटुंबासाठी झटपट प्रश्न',
      emptyTitle: 'वरील एखादा प्रश्न निवडा किंवा मास्क, सकाळची फेरफटका, एअर प्युरिफायर किंवा लक्षणांबद्दल विचारा.',
      emptySubtitle: 'उत्तरे सक्रिय शहराचा AQI आणि कौटुंबिक प्रोफाइलनुसार आपोआप बदलतात.',
      thinkingPrefix: 'आरोग्य मार्गदर्शन तपासत आहे:',
      inputLabel: 'वायुशील्डला आरोग्य किंवा हवा गुणवत्ता प्रश्न विचारा',
      inputPlaceholderPrefix: 'विचारा:',
      orWord: 'ची हवा किंवा',
      askBtn: 'विचारा',
      quickPrompts: [
        'अस्थमा असलेल्या माझ्या वडिलांसाठी सकाळी 7 वाजता चालणे सुरक्षित आहे का?',
        'PM2.5 कमी करण्यासाठी घरातील सर्वोत्तम झाडे कोणती?',
        'हिवाळ्यातील धुरक्यापासून खिडक्या सील कशा कराव्यात?',
        '12 वर्षांखालील मुलांसाठी कोणता N95 मास्क योग्य आहे?',
      ],
    },
    checklist: {
      heading: 'प्रवास आणि शाळा पूर्वतयारी यादी',
      subtitlePrefix: 'बाहेर पडण्यापूर्वीची सुरक्षा तपासणी —',
      resetBtn: 'रीसेट',
      progressLabel: 'तयारी प्रगती',
      completedSuffix: 'पूर्ण',
      criticalBadge: 'सध्याच्या AQI मध्ये अत्यावश्यक',
      categories: {
        Commute: 'प्रवास सुरक्षा',
        'School & Family': 'शाळा व कुटुंब',
        'Emergency Kit': 'आपत्कालीन किट',
      },
    },
    homeGuide: {
      heading: 'कमी खर्चात घरगुती हवा शुद्धीकरण मार्गदर्शक',
      subtitle:
        'हिवाळ्यातील प्रदूषणात घरातील PM2.5 कमी करण्याचे सोपे उपाय, NASA-मान्य झाडे आणि थेट AQI नुसार खिडकी उघडण्याची वेळ.',
      checklistTitle: 'भारतीय घरगुती धूळ व धुरके नियंत्रण यादी',
      checklistSubtitle: 'शून्य खर्चात घरातील हवा स्वच्छ ठेवण्याच्या दैनंदिन सवयी',
      scoreLabel: 'घर संरक्षण गुण',
      completedSuffix: 'कृती पूर्ण',
      resetBtn: 'रीसेट',
      items: [
        {
          id: 'wet-mop',
          text: 'कोरड्या झाडूऐवजी ओल्या फडक्याने फरशी पुसा',
          detail:
            'कोरडा झाडू मारल्याने खाली बसलेला PM2.5 आणि धूळ पुन्हा हवेत उडते; कपाटे-खिडक्या ओल्या कापडाने पुसा.',
          costLabel: 'शून्य खर्च',
        },
        {
          id: 'damp-seal',
          text: 'तीव्र धुरक्याच्या वेळी खिडक्या-दारांच्या फटी ओल्या टॉवेलने बंद करा',
          detail:
            'सकाळ व संध्याकाळच्या उच्च प्रदूषणात बाल्कनीचे स्लायडिंग व दाराच्या खालील फटी ओल्या टॉवेलने अडवा.',
          costLabel: 'शून्य खर्च',
        },
        {
          id: 'kitchen-exhaust',
          text: 'स्वयंपाकघरातील एक्झॉस्ट फॅन फक्त स्वयंपाक करतानाच सुरू ठेवा',
          detail:
            'फोडणी किंवा तळताना धूर काढण्यासाठी वापरा आणि लगेच बंद करा, जेणेकरून बाहेरील धुरके घरात खेचले जाणार नाही.',
          costLabel: 'शून्य खर्च',
        },
        {
          id: 'no-agarbatti-coils',
          text: 'घरात बंद खोलीत अगरबत्ती, धूप किंवा मॉस्किटो कॉईल लावणे टाळा',
          detail:
            'बंद खोलीत धूप-कॉईल लावल्याने PM2.5 पातळी 400 µg/m³ पेक्षा जास्त वाढते; मच्छरदाणी किंवा लिक्विड व्हेपोरायझर वापरा.',
          costLabel: 'शून्य खर्च',
        },
        {
          id: 'shoes-entryway',
          text: 'बाहेरील चप्पल-बूट दाराबाहेरच ठेवा आणि आठवड्यातून पंखे पुसा',
          detail:
            'रस्त्यावरील धूळ व गाड्यांचे सूक्ष्म कण बेडरूममध्ये येत नाहीत, त्यामुळे मुले व ज्येष्ठांचे आरोग्य सुरक्षित राहते.',
          costLabel: 'शून्य खर्च',
        },
      ],
      plantsTitle: 'NASA-मान्य हवा शुद्ध करणारी झाडे',
      plantsSubtitle: 'भारतीय घरांमध्ये सहज वाढणारी इनडोअर झाडे',
      reducesLabel: 'कमी करण्यास मदत:',
      plantsFootnote:
        'झाडे हवेतील हानिकारक वायू (VOCs) शोषून घेतात; PM2.5 धूलिकणांसाठी ओला पुसारा व खिडकी सीलिंगसोबत वापरा.',
      plants: [
        {
          id: 'snake-plant',
          name: 'स्नेक प्लांट (Snake Plant)',
          botanicalName: 'Dracaena trifasciata',
          pollutants: ['फॉर्मल्डिहाइड', 'बेंझिन', 'NO₂'],
          careTip: 'माती कोरडी झाल्यावर दर 10–14 दिवसांनी पाणी द्या; रात्रीही ऑक्सिजन देते.',
          lightLevel: 'कमी ते मध्यम प्रकाश',
        },
        {
          id: 'areca-palm',
          name: 'अरेका पाम (Areca Palm)',
          botanicalName: 'Dypsis lutescens',
          pollutants: ['फॉर्मल्डिहाइड', 'झायलीन', 'टॉल्युईन'],
          careTip: 'मातीत थोडा ओलावा ठेवा; पानांवरील धूळ दर आठवड्याला ओल्या कापडाने पुसा.',
          lightLevel: 'प्रखर अप्रत्यक्ष सूर्यप्रकाश',
        },
        {
          id: 'peace-lily',
          name: 'पीस लिली (Peace Lily)',
          botanicalName: 'Spathiphyllum',
          pollutants: ['बेंझिन', 'अमोनिया', 'ट्रायक्लोरोएथिलीन'],
          careTip: 'पाने किंचित झुकल्यावर आठवड्यातून एकदा पाणी द्या; पाळीव प्राण्यांपासून दूर ठेवा.',
          lightLevel: 'सावली / कमी प्रकाश',
        },
        {
          id: 'spider-plant',
          name: 'स्पायडर प्लांट (Spider Plant)',
          botanicalName: 'Chlorophytum comosum',
          pollutants: ['कार्बन मोनॉक्साइड', 'फॉर्मल्डिहाइड', 'झायलीन'],
          careTip: 'आठवड्यातून 1–2 वेळा पाणी द्या; भारतीय खिडक्या व बाल्कनीत सहज वाढते.',
          lightLevel: 'मध्यम अप्रत्यक्ष प्रकाश',
        },
      ],
      ventilation: {
        heading: 'स्मार्ट व्हेंटिलेशन टाइमर सल्ला',
        windowLabel: 'आजची योग्य वेळ:',
        tiers: {
          'open-freely': {
            badge: 'खिडक्या उघडाव्यात',
            headline: 'मोकळ्या खेळत्या हवेसाठी खिडक्या उघडणे सुरक्षित आहे',
            guidance:
              'बाहेरील हवा स्वच्छ आहे. घरातील हवा ताजी ठेवण्यासाठी 30–60 मिनिटे खिडक्या उघड्या ठेवा, विशेषतः या वेळेत:',
          },
          'timed-window': {
            badge: 'फक्त दुपारी थोडा वेळ',
            headline: 'फक्त दुपारच्या सुरक्षित वेळेतच खिडक्या थोड्या वेळासाठी उघडा',
            guidance:
              'सकाळ व रात्रीच्या प्रदूषणात खिडक्या बंद ठेवा. ताज्या हवेसाठी फक्त 15–20 मिनिटे या सुरक्षित वेळेत उघडा:',
          },
          'keep-shut': {
            badge: 'घट्ट बंद ठेवा',
            headline: 'बाहेरील सर्व खिडक्या घट्ट बंद ठेवा आणि फटी सील करा',
            guidance:
              'बाहेरील तीव्र प्रदूषणामुळे घरातील हवा झपाट्याने खराब होईल. ओल्या टॉवेलने फटी बंद करा; स्वयंपाकाचा धूर झाल्यासच 5 मिनिटे उघडा:',
          },
        },
      },
    },
    auth: {
      loginSignUpBtn: 'लॉगिन / साइन अप',
      hiPrefix: 'नमस्कार,',
      guestName: 'पाहुणे',
      guestBadge: 'डेमो मोड',
      logoutBtn: 'लॉगआउट',
      modalTitle: 'वायुशील्ड कौटुंबिक खाते',
      modalSubtitle: 'वैयक्तिक दैनंदिन सूचनांसाठी तुमचे शहर आणि कौटुंबिक आरोग्य प्रोफाइल ब्राउझरमध्ये जतन करा.',
      loginTab: 'लॉगिन',
      signUpTab: 'साइन अप',
      nameLabel: 'पूर्ण नाव',
      namePlaceholder: 'उदा. आरव कुलकर्णी',
      emailLabel: 'ईमेल पत्ता',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'किमान 6 अक्षरे',
      defaultCityLabel: 'मूळ शहर',
      defaultProfileLabel: 'कौटुंबिक आरोग्य प्रोफाइल',
      loginSubmitBtn: 'डॅशबोर्डवर लॉगिन करा',
      signUpSubmitBtn: 'खाते तयार करा व प्रोफाइल लागू करा',
      orDivider: 'किंवा',
      guestBtn: 'पाहुणे म्हणून सुरू ठेवा (डेमो मोड)',
      guestSubnote: 'नोंदणीशिवाय सर्व थेट हवा डेटा आणि Gemini AI सुविधा त्वरित वापरा.',
      closeModalLabel: 'लॉगिन विंडो बंद करा',
      errors: {
        invalid_name: 'कृपया किमान 2 अक्षरांचे नाव प्रविष्ट करा.',
        invalid_email: 'कृपया वैध ईमेल पत्ता प्रविष्ट करा.',
        invalid_password: 'पासवर्ड किमान 6 अक्षरांचा असावा.',
        email_exists: 'या ईमेलवर खाते आधीच अस्तित्वात आहे. कृपया लॉगिन करा.',
        invalid_credentials: 'ईमेल किंवा पासवर्ड चुकीचा आहे. कृपया तपासून पुन्हा प्रयत्न करा.',
      },
    },
    footer: {
      left: 'VayuShield AI · Open-Meteo थेट डेटा आणि CPCB NAQI मानके',
      right: 'हा सल्ला मार्गदर्शक आहे; तातडीच्या परिस्थितीत डॉक्टरांचा सल्ला अवश्य घ्या.',
    },
  },
};

const CITY_NAME_TRANSLATIONS: Record<string, Record<AppLanguage, string>> = {
  delhi: { en: 'Delhi', hi: 'दिल्ली', mr: 'दिल्ली' },
  lucknow: { en: 'Lucknow', hi: 'लखनऊ', mr: 'लखनौ' },
  kolkata: { en: 'Kolkata', hi: 'कोलकाता', mr: 'कोलकाता' },
  ahmedabad: { en: 'Ahmedabad', hi: 'अहमदाबाद', mr: 'अहमदाबाद' },
  mumbai: { en: 'Mumbai', hi: 'मुंबई', mr: 'मुंबई' },
  pune: { en: 'Pune', hi: 'पुणे', mr: 'पुणे' },
  bengaluru: { en: 'Bengaluru', hi: 'बेंगलुरु', mr: 'बेंगळुरू' },
};

/** Returns the localized display name for a preset Indian city, falling back to `fallbackName`. */
export function getLocalizedCityName(cityId: string, fallbackName: string, lang: AppLanguage): string {
  return CITY_NAME_TRANSLATIONS[cityId]?.[lang] ?? fallbackName;
}

const SMOG_NOTES_TRANSLATIONS: Record<string, Record<AppLanguage, string>> = {
  delhi: {
    en: 'Severe winter boundary-layer inversion trapping vehicular & biomass particulate plumes.',
    hi: 'सर्दियों की ठंडी हवा वाहनों और धुएं के सूक्ष्म कणों को ज़मीन के पास रोके हुए है।',
    mr: 'हिवाळ्यातील स्थिर हवेमुळे वाहने आणि धुराचे सूक्ष्म कण जमिनीजवळ अडकले आहेत.',
  },
  lucknow: {
    en: 'Dense Gangetic plain winter mist combined with fine particulate accumulation.',
    hi: 'गंगा के मैदानी इलाकों की घनी सर्द धुंध में सूक्ष्म धूल कणों का जमाव।',
    mr: 'गंगेच्या मैदानी प्रदेशातील दाट हिवाळी धुक्यामुळे सूक्ष्म धूलिकणांचा साठा वाढला आहे.',
  },
  kolkata: {
    en: 'Calm winter winds slowing coastal dispersion across urban traffic corridors.',
    hi: 'धीमी हवा के कारण शहरी यातायात क्षेत्रों से प्रदूषण का फैलाव कम हुआ है।',
    mr: 'मंद वाऱ्यामुळे शहरी वाहतूक मार्गांवरील प्रदूषणाचा निचरा मंदावला आहे.',
  },
  ahmedabad: {
    en: 'Elevated coarse dust and industrial particulates during cool morning hours.',
    hi: 'सुबह के ठंडे समय में धूल के कणों और औद्योगिक धुएं का स्तर अधिक रहता है।',
    mr: 'सकाळच्या गारव्यात धुळीचे कण आणि औद्योगिक प्रदूषणाची पातळी जास्त राहते.',
  },
  mumbai: {
    en: 'Coastal haze mixed with construction dust; afternoon sea breeze improves clearance.',
    hi: 'तटीय धुंध और निर्माण कार्य की धूल; दोपहर की समुद्री हवा से कुछ राहत मिलती है।',
    mr: 'किनारपट्टीचे धुके आणि बांधकामाची धूळ; दुपारच्या समुद्री वाऱ्यामुळे हवा थोडी स्वच्छ होते.',
  },
  pune: {
    en: 'Moderate morning valley mist with clear afternoon thermal mixing.',
    hi: 'सुबह हल्की धुंध रहती है, जबकि दोपहर में हवा का फैलाव बेहतर हो जाता है।',
    mr: 'सकाळी सौम्य धुके असते, तर दुपारी उन्हामुळे हवा बऱ्यापैकी मोकळी होते.',
  },
  bengaluru: {
    en: 'Favorable plateau wind ventilation keeps particulate concentrations relatively controlled.',
    hi: 'अनुकूल हवा के बहाव से प्रदूषण कणों का स्तर तुलनात्मक रूप से नियंत्रित रहता है।',
    mr: 'पठारी भागातील अनुकूल वाऱ्यामुळे प्रदूषणाची पातळी तुलनेने नियंत्रणात आहे.',
  },
};

/** Returns the localized winter smog dispersion summary for a preset Indian city. */
export function getLocalizedSmogNote(cityId: string, fallbackNote: string, lang: AppLanguage): string {
  return SMOG_NOTES_TRANSLATIONS[cityId]?.[lang] ?? fallbackNote;
}

const CATEGORY_TRANSLATIONS: Record<
  AqiCategoryName,
  Record<AppLanguage, { name: string; riskSummary: string }>
> = {
  Good: {
    en: {
      name: 'Good',
      riskSummary: 'Minimal health impact. Outdoor ventilation and normal activities are safe.',
    },
    hi: {
      name: 'अच्छा (Good)',
      riskSummary: 'स्वास्थ्य पर न्यूनतम प्रभाव। घर की खिड़कियां खोलना और बाहरी गतिविधियां सुरक्षित हैं।',
    },
    mr: {
      name: 'चांगले (Good)',
      riskSummary: 'आरोग्यावर अत्यल्प परिणाम. घरातील वायुवीजन आणि बाहेरील हालचाली सुरक्षित आहेत.',
    },
  },
  Satisfactory: {
    en: {
      name: 'Satisfactory',
      riskSummary: 'Minor breathing discomfort possible for ultra-sensitive respiratory groups.',
    },
    hi: {
      name: 'संतोषजनक',
      riskSummary: 'अत्यंत संवेदनशील श्वसन रोगियों को हल्की असुविधा हो सकती है।',
    },
    mr: {
      name: 'समाधानकारक',
      riskSummary: 'अतिसंवेदनशील श्वसन रुग्णांना किरकोळ त्रास जाणवू शकतो.',
    },
  },
  Moderate: {
    en: {
      name: 'Moderate',
      riskSummary: 'Breathing discomfort to people with asthma, children, and older adults.',
    },
    hi: {
      name: 'मध्यम',
      riskSummary: 'अस्थमा रोगियों, बच्चों और बुजुर्गों को सांस लेने में असुविधा हो सकती है।',
    },
    mr: {
      name: 'मध्यम',
      riskSummary: 'अस्थमा रुग्ण, लहान मुले आणि ज्येष्ठ नागरिकांना श्वास घेण्यास त्रास होऊ शकतो.',
    },
  },
  Poor: {
    en: {
      name: 'Poor',
      riskSummary: 'Prolonged exposure causes breathing discomfort across most healthy individuals.',
    },
    hi: {
      name: 'खराब',
      riskSummary: 'लंबे समय तक बाहर रहने पर स्वस्थ लोगों को भी सांस लेने में तकलीफ हो सकती है।',
    },
    mr: {
      name: 'खराब',
      riskSummary: 'दीर्घकाळ बाहेर राहिल्यास निरोगी व्यक्तींनाही श्वास घेण्यास त्रास होऊ शकतो.',
    },
  },
  'Very Poor': {
    en: {
      name: 'Very Poor',
      riskSummary: 'Respiratory illness risk on prolonged exposure. Vulnerable groups must stay indoors.',
    },
    hi: {
      name: 'अत्यंत खराब',
      riskSummary: 'लंबे समय तक संपर्क में रहने से श्वसन रोग का खतरा। संवेदनशील लोग घर के अंदर रहें।',
    },
    mr: {
      name: 'अत्यंत खराब',
      riskSummary: 'दीर्घकाळ संपर्कामुळे श्वसन आजाराचा धोका. संवेदनशील व्यक्तींनी घरातच राहावे.',
    },
  },
  Severe: {
    en: {
      name: 'Severe',
      riskSummary:
        'Health emergency. Affects healthy people and seriously impacts existing respiratory/cardiac patients.',
    },
    hi: {
      name: 'गंभीर',
      riskSummary: 'स्वास्थ्य आपातकाल। यह स्वस्थ लोगों और हृदय/श्वसन रोगियों दोनों पर गंभीर असर डालता है।',
    },
    mr: {
      name: 'तीव्र (Severe)',
      riskSummary: 'आरोग्य आणीबाणी. निरोगी व्यक्तींसह श्वसन व हृदय रुग्णांवर गंभीर परिणाम होतो.',
    },
  },
};

/** Returns the localized CPCB NAQI category label and clinical risk summary. */
export function getLocalizedCategory(
  name: AqiCategoryName,
  lang: AppLanguage,
): { name: string; riskSummary: string } {
  return CATEGORY_TRANSLATIONS[name][lang];
}

const PROFILE_TRANSLATIONS: Record<
  FamilyProfileId,
  Record<AppLanguage, { label: string; shortLabel: string; clinicalFocus: string }>
> = {
  asthma: {
    en: {
      label: 'Asthma / Respiratory Patient',
      shortLabel: 'Asthma / COPD',
      clinicalFocus: 'Airway hyper-reactivity, bronchospasm prevention, and rescue inhaler readiness.',
    },
    hi: {
      label: 'अस्थमा / श्वसन रोगी',
      shortLabel: 'अस्थमा / COPD',
      clinicalFocus: 'श्वास नली की सूजन रोकथाम और तुरंत राहत देने वाला इनहेलर पास रखना।',
    },
    mr: {
      label: 'अस्थमा / श्वसन रुग्ण',
      shortLabel: 'अस्थमा / COPD',
      clinicalFocus: 'श्वसननलिकेचा दाह टाळणे आणि तातडीचा इनहेलर जवळ ठेवणे.',
    },
  },
  child: {
    en: {
      label: 'Child (Under 12)',
      shortLabel: 'Child (<12 yrs)',
      clinicalFocus: 'Developing alveoli, higher minute ventilation per kg, and school commute shielding.',
    },
    hi: {
      label: 'बच्चे (12 वर्ष से कम)',
      shortLabel: 'बच्चे (<12 वर्ष)',
      clinicalFocus: 'विकसित होते फेफड़े और स्कूल आने-जाने के समय धूल-धुएं से सुरक्षा।',
    },
    mr: {
      label: 'लहान मुले (12 वर्षांखालील)',
      shortLabel: 'मुले (<12 वर्षे)',
      clinicalFocus: 'विकसित होणारी फुफ्फुसे आणि शाळेच्या प्रवासात धूळ-धुरापासून संरक्षण.',
    },
  },
  senior: {
    en: {
      label: 'Senior Citizen (60+)',
      shortLabel: 'Senior (60+)',
      clinicalFocus: 'Cardiopulmonary strain, morning walk timing adjustments, and blood pressure monitoring.',
    },
    hi: {
      label: 'वरिष्ठ नागरिक (60+)',
      shortLabel: 'वरिष्ठ (60+)',
      clinicalFocus: 'हृदय-फेफड़ों पर दबाव कम करना, सुबह की सैर का समय बदलना और बीपी निगरानी।',
    },
    mr: {
      label: 'ज्येष्ठ नागरिक (60+)',
      shortLabel: 'ज्येष्ठ (60+)',
      clinicalFocus: 'हृदय व फुफ्फुसांवरील ताण कमी करणे, सकाळच्या चालण्याची वेळ बदलणे आणि रक्तदाब तपासणी.',
    },
  },
  pregnant: {
    en: {
      label: 'Pregnant Woman',
      shortLabel: 'Pregnant',
      clinicalFocus: 'Minimizing ultrafine PM2.5 systemic inflammation and indoor air filtration.',
    },
    hi: {
      label: 'गर्भवती महिला',
      shortLabel: 'गर्भवती',
      clinicalFocus: 'अतिसूक्ष्म PM2.5 कणों से बचाव और घर के अंदर स्वच्छ हवा का फ़िल्ट्रेशन।',
    },
    mr: {
      label: 'गर्भवती महिला',
      shortLabel: 'गर्भवती',
      clinicalFocus: 'अतिसूक्ष्म PM2.5 कणांपासून बचाव आणि घरातील हवेचे शुद्धीकरण.',
    },
  },
  athlete: {
    en: {
      label: 'Outdoor Athlete',
      shortLabel: 'Athlete',
      clinicalFocus: 'High tidal volume inhalation risks during aerobic training and VO2 session rescheduling.',
    },
    hi: {
      label: 'आउटडोर खिलाड़ी',
      shortLabel: 'खिलाड़ी',
      clinicalFocus: 'तेज़ दौड़ या अभ्यास के दौरान गहरी सांस से प्रदूषक अंदर जाने से रोकना।',
    },
    mr: {
      label: 'मैदानी खेळाडू',
      shortLabel: 'खेळाडू',
      clinicalFocus: 'तीव्र व्यायामादरम्यान खोल श्वासातून जाणारे प्रदूषक टाळणे आणि सराव वेळ बदलणे.',
    },
  },
  adult: {
    en: {
      label: 'Healthy Adult',
      shortLabel: 'Healthy Adult',
      clinicalFocus: 'Commute filtration, office ventilation management, and cumulative PM2.5 reduction.',
    },
    hi: {
      label: 'स्वस्थ वयस्क',
      shortLabel: 'स्वस्थ वयस्क',
      clinicalFocus: 'ऑफिस/यात्रा के दौरान मास्क सुरक्षा और दैनिक PM2.5 संपर्क कम करना।',
    },
    mr: {
      label: 'निरोगी प्रौढ',
      shortLabel: 'निरोगी प्रौढ',
      clinicalFocus: 'प्रवासात मास्कचा वापर, कार्यालयातील हवा व्यवस्थापन आणि PM2.5 संपर्क कमी करणे.',
    },
  },
};

/** Returns localized labels and clinical focus guidance for a vulnerable family profile. */
export function getLocalizedProfile(
  id: FamilyProfileId,
  lang: AppLanguage,
): { label: string; shortLabel: string; clinicalFocus: string } {
  return PROFILE_TRANSLATIONS[id][lang];
}

const POLLUTANT_TRANSLATIONS: Record<
  keyof PollutantBase,
  Record<AppLanguage, { name: string; healthImpact: string }>
> = {
  pm25: {
    en: {
      name: 'Fine Particulate Matter',
      healthImpact: 'Penetrates deep alveoli and enters systemic circulation.',
    },
    hi: {
      name: 'अतिसूक्ष्म कण (PM2.5)',
      healthImpact: 'फेफड़ों की गहराई तक जाकर रक्त प्रवाह में प्रवेश कर सकते हैं।',
    },
    mr: {
      name: 'अतिसूक्ष्म कण (PM2.5)',
      healthImpact: 'फुफ्फुसांच्या खोल भागात जाऊन रक्तप्रवाहात मिसळू शकतात.',
    },
  },
  pm10: {
    en: {
      name: 'Coarse Inhalable Dust',
      healthImpact: 'Irritates upper airways, nasal passages, and bronchi.',
    },
    hi: {
      name: 'मोटे धूल कण (PM10)',
      healthImpact: 'नाक, गले और ऊपरी श्वास नली में जलन व खराश पैदा करते हैं।',
    },
    mr: {
      name: 'स्थूल धूलिकण (PM10)',
      healthImpact: 'नाक, घसा आणि वरच्या श्वसनमार्गात जळजळ व खवखव निर्माण करतात.',
    },
  },
  no2: {
    en: {
      name: 'Nitrogen Dioxide',
      healthImpact: 'Triggers airway inflammation and worsens asthma attacks.',
    },
    hi: {
      name: 'नाइट्रोजन डाइऑक्साइड',
      healthImpact: 'श्वास नली में सूजन बढ़ाता है और अस्थमा के दौरों को ट्रिगर करता है।',
    },
    mr: {
      name: 'नायट्रोजन डायऑक्साइड',
      healthImpact: 'श्वसननलिकेत सूज आणतो आणि अस्थमाचा त्रास वाढवतो.',
    },
  },
  so2: {
    en: {
      name: 'Sulfur Dioxide',
      healthImpact: 'Causes bronchial constriction during cold winter mornings.',
    },
    hi: {
      name: 'सल्फर डाइऑक्साइड',
      healthImpact: 'सर्द सुबह के समय श्वसन मार्ग में जकड़न और खांसी पैदा करता है।',
    },
    mr: {
      name: 'सल्फर डायऑक्साइड',
      healthImpact: 'थंड सकाळच्या वेळी श्वसनमार्ग आकुंचन पावण्यास कारणीभूत ठरतो.',
    },
  },
  o3: {
    en: {
      name: 'Ground-Level Ozone',
      healthImpact: 'Reduces lung function during afternoon sunlight peaks.',
    },
    hi: {
      name: 'ज़मीनी ओज़ोन',
      healthImpact: 'दोपहर की तेज धूप के दौरान फेफड़ों की कार्यक्षमता को कम कर सकता है।',
    },
    mr: {
      name: 'भू-स्तरीय ओझोन',
      healthImpact: 'दुपारच्या कडक उन्हात फुफ्फुसांची कार्यक्षमता कमी करू शकतो.',
    },
  },
};

const POLLUTANT_STATUS_TRANSLATIONS: Record<
  PollutantMetric['status'],
  Record<AppLanguage, string>
> = {
  'Within WHO': { en: 'Within WHO', hi: 'WHO सीमा में', mr: 'WHO मर्यादेत' },
  'Above WHO': { en: 'Above WHO', hi: 'WHO से अधिक', mr: 'WHO पेक्षा जास्त' },
  'Exceeds CPCB': { en: 'Exceeds CPCB', hi: 'CPCB से अधिक', mr: 'CPCB पेक्षा जास्त' },
  Critical: { en: 'Critical', hi: 'अति गंभीर', mr: 'अत्यंत गंभीर' },
};

/** Returns localized pollutant name, health impact text, and WHO/CPCB status badge label. */
export function getLocalizedPollutantText(
  key: keyof PollutantBase,
  status: PollutantMetric['status'],
  lang: AppLanguage,
): { name: string; healthImpact: string; statusLabel: string } {
  return {
    ...POLLUTANT_TRANSLATIONS[key][lang],
    statusLabel: POLLUTANT_STATUS_TRANSLATIONS[status][lang],
  };
}

const CHECKLIST_ITEM_TRANSLATIONS: Record<
  string,
  Record<AppLanguage, { text: string; detail: string }>
> = {
  'commute-mask-high': {
    en: {
      text: 'Fit-test certified N95 / N99 respirator before stepping out',
      detail: 'Ensure zero air gap around the nose bridge; surgical or cloth masks do not block PM2.5.',
    },
    hi: {
      text: 'बाहर निकलने से पहले प्रमाणित N95 / N99 मास्क की फिटिंग जांचें',
      detail: 'नाक के पास कोई खाली जगह न रहे; कपड़े या सर्जिकल मास्क PM2.5 को नहीं रोकते।',
    },
    mr: {
      text: 'बाहेर पडण्यापूर्वी प्रमाणित N95 / N99 मास्क व्यवस्थित बसल्याची खात्री करा',
      detail: 'नाकाजवळ फट राहू देऊ नका; कापडी किंवा साधे मास्क PM2.5 कण रोखू शकत नाहीत.',
    },
  },
  'commute-mask-low': {
    en: {
      text: 'Keep a NIOSH/BIS-certified N95 mask in commute bag',
      detail: 'Ensure zero air gap around the nose bridge; surgical or cloth masks do not block PM2.5.',
    },
    hi: {
      text: 'यात्रा बैग में एक प्रमाणित N95 मास्क साथ रखें',
      detail: 'अचानक धूल या ट्रैफिक धुएं से बचने के लिए हमेशा तैयार रहें।',
    },
    mr: {
      text: 'प्रवासाच्या बॅगेत प्रमाणित N95 मास्क सोबत ठेवा',
      detail: 'अचानक वाढणारी धूळ किंवा वाहनांच्या धुरापासून संरक्षणासाठी सज्ज राहा.',
    },
  },
  'commute-recirculate': {
    en: {
      text: 'Switch vehicle cabin AC to internal recirculation mode',
      detail: 'Prevents roadside exhaust NO₂ and brake dust from entering car or cab vents.',
    },
    hi: {
      text: 'कार या कैब का एसी इंटरनल रीसर्क्युलेशन मोड पर रखें',
      detail: 'इससे सड़क का जहरीला धुआं और NO₂ वाहन के अंदर नहीं आता।',
    },
    mr: {
      text: 'वाहनाचा एसी इंटरनल रिसर्क्युलेशन मोडवर ठेवा',
      detail: 'रस्त्यावरील वाहनांचा धूर व NO₂ गाडीच्या केबिनमध्ये येणे यामुळे टळते.',
    },
  },
  'school-timing-high': {
    en: {
      text: 'Request indoor recess / cancel early-morning outdoor assembly',
      detail: 'Morning inversion concentrates ground-level smog between 6:00 AM and 9:30 AM.',
    },
    hi: {
      text: 'सुबह की खुली प्रार्थना सभा व बाहरी खेल रद्द करें',
      detail: 'सुबह 6:00 से 9:30 बजे के बीच ज़मीन के पास सबसे अधिक स्मॉग जमा रहता है।',
    },
    mr: {
      text: 'सकाळची मोकळ्या मैदानावरील प्रार्थना व खेळ रद्द करा',
      detail: 'सकाळी 6:00 ते 9:30 दरम्यान जमिनीलगत सर्वाधिक धुरके साचलेले असते.',
    },
  },
  'school-timing-low': {
    en: {
      text: 'Schedule essential errands during afternoon dispersion window',
      detail: 'Morning inversion concentrates ground-level smog between 6:00 AM and 9:30 AM.',
    },
    hi: {
      text: 'जरूरी बाहरी काम दोपहर के सुरक्षित समय में ही निपटाएं',
      detail: 'दोपहर की धूप में प्रदूषण कण ऊपर उठकर बिखर जाते हैं।',
    },
    mr: {
      text: 'अत्यावश्यक बाहेरील कामे दुपारच्या सुरक्षित वेळेतच उरकून घ्या',
      detail: 'दुपारच्या उन्हामुळे प्रदूषक कण विरळ होऊन हवेची गुणवत्ता सुधारते.',
    },
  },
  'home-seal': {
    en: {
      text: 'Seal window gaps & delay cross-ventilation until midday peak dispersion',
      detail: 'Use damp draft stoppers along balcony doors when outdoor AQI exceeds 200.',
    },
    hi: {
      text: 'खिड़कियों के गैप बंद करें और दोपहर से पहले क्रॉस-वेंटिलेशन न करें',
      detail: 'जब बाहर का AQI 200 से अधिक हो, तो बालकनी के दरवाज़ों के नीचे गीला कपड़ा या डोर-सील लगाएं।',
    },
    mr: {
      text: 'खिडक्यांच्या फटी बंद करा आणि दुपारपर्यंत क्रॉस-व्हेंटिलेशन टाळा',
      detail: 'बाहेरील AQI 200 पेक्षा जास्त असताना बाल्कनीच्या दाराखाली ओले कापड किंवा सील लावा.',
    },
  },
  'hydration-saline': {
    en: {
      text: 'Carry sterile saline nasal spray & warm hydration flask',
      detail: 'Flushes trapped particulate matter from nasal mucosa after outdoor transit.',
    },
    hi: {
      text: 'सलाइन नेज़ल स्प्रे और गुनगुने पानी की बोतल साथ रखें',
      detail: 'बाहर से आने के बाद नाक में फंसे धूल कणों को साफ करने में मदद करता है।',
    },
    mr: {
      text: 'सलाइन नेझल स्प्रे आणि कोमट पाण्याची बाटली सोबत ठेवा',
      detail: 'बाहेरून आल्यानंतर नाकात अडकलेले सूक्ष्म धूलिकण स्वच्छ करण्यास मदत होते.',
    },
  },
  'asthma-inhaler': {
    en: {
      text: 'Pack quick-relief bronchodilator (SABA) inhaler & spacer',
      detail: 'Keep within arm’s reach during commute; check dose counter before leaving home.',
    },
    hi: {
      text: 'तुरंत राहत देने वाला इनहेलर और स्पेसर साथ रखें',
      detail: 'निकलने से पहले दवा की मात्रा जांच लें और इसे हमेशा पास रखें।',
    },
    mr: {
      text: 'तातडीचा रिलीव्हर इनहेलर आणि स्पेसर सोबत पॅक करा',
      detail: 'घरातून निघण्यापूर्वी डोस काउंटर तपासा आणि इनहेलर सहज हाताला मिळेल असा ठेवा.',
    },
  },
  'child-mask-size': {
    en: {
      text: 'Verify child-sized N95 ear-loop tension & spare mask in school bag',
      detail: 'Adult masks leak around a child’s jawline; pack a clean replacement for bus return.',
    },
    hi: {
      text: 'बच्चे के साइज का N95 मास्क और स्कूल बैग में अतिरिक्त मास्क जांचें',
      detail: 'बड़ों का मास्क बच्चे के चेहरे पर ढीला रहता है; वापसी के लिए एक साफ मास्क बैग में रखें।',
    },
    mr: {
      text: 'मुलांच्या मापाचा N95 मास्क व दप्तरात जादा स्वच्छ मास्क तपासा',
      detail: 'मोठ्यांचा मास्क मुलांच्या चेहऱ्यावर सैल राहतो; परतीच्या प्रवासासाठी अतिरिक्त मास्क ठेवा.',
    },
  },
  'senior-walk': {
    en: {
      text: 'Shift morning walk indoors or to 1:00 PM – 4:00 PM window',
      detail: 'Cold morning air + PM2.5 spikes increase cardiac workload and airway resistance.',
    },
    hi: {
      text: 'सुबह की सैर घर के अंदर या दोपहर 1:00 – 4:00 बजे के बीच करें',
      detail: 'सुबह की ठंडी हवा और स्मॉग हृदय व फेफड़ों पर अतिरिक्त दबाव डालते हैं।',
    },
    mr: {
      text: 'सकाळची फेरफटका घरात किंवा दुपारी 1:00 – 4:00 या वेळेत करा',
      detail: 'सकाळची थंड हवा व PM2.5 मुळे हृदय आणि श्वसनमार्गावर ताण येतो.',
    },
  },
  'pregnant-purifier': {
    en: {
      text: 'Run HEPA H13 air purifier continuously in bedroom',
      detail: 'Maintaining indoor PM2.5 below 25 µg/m³ reduces maternal oxidative stress.',
    },
    hi: {
      text: 'बेडरूम में HEPA H13 एयर प्यूरीफायर लगातार चालू रखें',
      detail: 'कमरे में PM2.5 को 25 µg/m³ से कम रखना मां और शिशु दोनों के लिए सुरक्षित है।',
    },
    mr: {
      text: 'बेडरूममध्ये HEPA H13 एअर प्युरिफायर सतत सुरू ठेवा',
      detail: 'घरातील PM2.5 पातळी 25 µg/m³ च्या खाली ठेवल्याने माता व बाळाचे आरोग्य सुरक्षित राहते.',
    },
  },
  'athlete-indoor-high': {
    en: {
      text: 'Move high-intensity cardio indoors with filtered air',
      detail: 'Heavy mouth breathing bypasses nasal filtration and multiplies PM2.5 deposition.',
    },
    hi: {
      text: 'तेज़ कार्डियो और दौड़ घर के अंदर फ़िल्टर्ड हवा में करें',
      detail: 'व्यायाम में मुंह से सांस लेने पर कई गुना अधिक प्रदूषक फेफड़ों में जाते हैं।',
    },
    mr: {
      text: 'तीव्र कार्डिओ व्यायाम घरातील शुद्ध हवेतच करा',
      detail: 'व्यायामादरम्यान तोंडावाटे श्वास घेतल्याने प्रदूषक कण थेट फुफ्फुसांत जातात.',
    },
  },
  'athlete-indoor-low': {
    en: {
      text: 'Cap outdoor intervals to low-traffic green corridors in midday window',
      detail: 'Heavy mouth breathing bypasses nasal filtration and multiplies PM2.5 deposition.',
    },
    hi: {
      text: 'बाहरी अभ्यास दोपहर में कम ट्रैफिक वाले हरे-भरे क्षेत्रों में ही करें',
      detail: 'मुख्य सड़कों के धुएं से दूर रहने से फेफड़ों पर बोझ कम होता है।',
    },
    mr: {
      text: 'बाहेरील सराव दुपारी कमी वर्दळीच्या हरित भागात मर्यादित ठेवा',
      detail: 'मुख्य रस्त्यांवरील धुरापासून दूर राहिल्यास श्वसनाचा त्रास टळतो.',
    },
  },
};

/** Localizes a context-adapted readiness checklist item into the active UI language. */
export function localizeChecklistItem(
  item: ChecklistItem,
  aqi: number,
  lang: AppLanguage,
): ChecklistItem {
  if (lang === 'en') return item;

  let key: string = item.id;
  if (item.id === 'commute-mask') {
    key = aqi > 200 ? 'commute-mask-high' : 'commute-mask-low';
  } else if (item.id === 'school-timing') {
    key = aqi > 300 ? 'school-timing-high' : 'school-timing-low';
  } else if (item.id === 'athlete-indoor') {
    key = aqi > 200 ? 'athlete-indoor-high' : 'athlete-indoor-low';
  }

  const localized = CHECKLIST_ITEM_TRANSLATIONS[key]?.[lang];
  if (!localized) return item;

  return {
    ...item,
    text: localized.text,
    detail: localized.detail,
  };
}
