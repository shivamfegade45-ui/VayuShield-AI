/** @module data/indianCities — Presets for Indian urban cities and vulnerable family profiles. */
import { FAMILY_PROFILE_PRESETS, INDIAN_CITY_PRESETS } from '../constants/config';
import { CityPreset, FamilyProfile } from '../types/vayu';

/** Preset list of major Indian cities with winter baseline AQI and coordinates. */
export const INDIAN_CITIES: CityPreset[] = [...INDIAN_CITY_PRESETS];

/** Supported vulnerable household clinical profiles for tailored safety guidance. */
export const FAMILY_PROFILES: FamilyProfile[] = [...FAMILY_PROFILE_PRESETS];
