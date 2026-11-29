/** @module i18n/translations.test — Multilingual key parity and helper tests across EN, HI, and MR. */
import { describe, expect, it } from 'vitest';
import {
  UI_TRANSLATIONS,
  getLocalizedCategory,
  getLocalizedCityName,
  getLocalizedPollutantText,
  getLocalizedProfile,
  localizeChecklistItem,
} from './translations';
import { getChecklistForContext } from '../utils/aqiLogic';

const HAS_DEVANAGARI = /[\u0900-\u097F]/;

function assertDeepStructureAndNonEmptyStrings(
  reference: unknown,
  candidate: unknown,
  path: string,
): void {
  if (typeof reference === 'string') {
    expect(typeof candidate, `Expected string at ${path}`).toBe('string');
    expect((candidate as string).trim().length, `Expected non-empty string at ${path}`).toBeGreaterThan(0);
    return;
  }

  if (Array.isArray(reference)) {
    expect(Array.isArray(candidate), `Expected array at ${path}`).toBe(true);
    const candArr = candidate as unknown[];
    expect(candArr.length, `Array length mismatch at ${path}`).toBe(reference.length);
    for (let i = 0; i < reference.length; i += 1) {
      assertDeepStructureAndNonEmptyStrings(reference[i], candArr[i], `${path}[${i}]`);
    }
    return;
  }

  if (reference && typeof reference === 'object') {
    expect(candidate && typeof candidate === 'object', `Expected object at ${path}`).toBe(true);
    const refKeys = Object.keys(reference as Record<string, unknown>).sort();
    const candKeys = Object.keys(candidate as Record<string, unknown>).sort();
    expect(candKeys, `Key parity mismatch at ${path}`).toEqual(refKeys);
    for (const key of refKeys) {
      assertDeepStructureAndNonEmptyStrings(
        (reference as Record<string, unknown>)[key],
        (candidate as Record<string, unknown>)[key],
        `${path}.${key}`,
      );
    }
  }
}

describe('i18n translations', () => {
  it('maintains 100% recursive key parity and non-empty strings across English, Hindi, and Marathi', () => {
    assertDeepStructureAndNonEmptyStrings(UI_TRANSLATIONS.en, UI_TRANSLATIONS.hi, 'hi');
    assertDeepStructureAndNonEmptyStrings(UI_TRANSLATIONS.en, UI_TRANSLATIONS.mr, 'mr');
  });

  it('provides Devanagari translations for core Hindi and Marathi UI dictionaries', () => {
    expect(UI_TRANSLATIONS.en.nav.overview).toBe('Overview');
    expect(HAS_DEVANAGARI.test(UI_TRANSLATIONS.hi.nav.overview)).toBe(true);
    expect(HAS_DEVANAGARI.test(UI_TRANSLATIONS.mr.nav.overview)).toBe(true);

    expect(UI_TRANSLATIONS.en.copilot.quickPrompts).toHaveLength(4);
    expect(UI_TRANSLATIONS.hi.copilot.quickPrompts).toHaveLength(4);
    expect(UI_TRANSLATIONS.mr.copilot.quickPrompts).toHaveLength(4);

    for (const prompt of UI_TRANSLATIONS.hi.copilot.quickPrompts) {
      expect(HAS_DEVANAGARI.test(prompt)).toBe(true);
    }
    for (const prompt of UI_TRANSLATIONS.mr.copilot.quickPrompts) {
      expect(HAS_DEVANAGARI.test(prompt)).toBe(true);
    }
  });

  it('localizes AQI categories, city names, profiles, pollutants, and checklists accurately', () => {
    expect(HAS_DEVANAGARI.test(getLocalizedCategory('Severe', 'hi').name)).toBe(true);
    expect(HAS_DEVANAGARI.test(getLocalizedCategory('Very Poor', 'mr').riskSummary)).toBe(true);

    expect(getLocalizedCityName('delhi', 'Delhi', 'hi')).toBe('दिल्ली');
    expect(getLocalizedCityName('bengaluru', 'Bengaluru', 'mr')).toBe('बेंगळुरू');
    expect(getLocalizedCityName('geo-999', 'Jaipur', 'hi')).toBe('Jaipur');

    expect(HAS_DEVANAGARI.test(getLocalizedProfile('asthma', 'hi').label)).toBe(true);
    expect(HAS_DEVANAGARI.test(getLocalizedProfile('pregnant', 'mr').clinicalFocus)).toBe(true);

    expect(HAS_DEVANAGARI.test(getLocalizedPollutantText('pm25', 'Critical', 'hi').statusLabel)).toBe(true);
    expect(HAS_DEVANAGARI.test(getLocalizedPollutantText('o3', 'Within WHO', 'mr').healthImpact)).toBe(true);

    const baseChecklist = getChecklistForContext('asthma', 350);
    const localizedHi = baseChecklist.map((item) => localizeChecklistItem(item, 350, 'hi'));
    const localizedMr = baseChecklist.map((item) => localizeChecklistItem(item, 350, 'mr'));
    expect(localizedHi.every((item) => HAS_DEVANAGARI.test(item.text))).toBe(true);
    expect(localizedMr.every((item) => HAS_DEVANAGARI.test(item.text))).toBe(true);
  });

  it('translates Home Air Purification Guide checklist, 4 NASA plants, and ventilation tips', () => {
    for (const lang of ['en', 'hi', 'mr'] as const) {
      const guide = UI_TRANSLATIONS[lang].homeGuide;
      expect(guide.items).toHaveLength(5);
      expect(guide.plants).toHaveLength(4);
      expect(guide.ventilation.tiers['open-freely'].headline.length).toBeGreaterThan(5);
      expect(guide.ventilation.tiers['timed-window'].headline.length).toBeGreaterThan(5);
      expect(guide.ventilation.tiers['keep-shut'].headline.length).toBeGreaterThan(5);
      if (lang !== 'en') {
        expect(HAS_DEVANAGARI.test(guide.heading)).toBe(true);
        expect(guide.items.every((item) => HAS_DEVANAGARI.test(item.text))).toBe(true);
        expect(
          guide.plants.every(
            (plant) => HAS_DEVANAGARI.test(plant.name) && HAS_DEVANAGARI.test(plant.careTip),
          ),
        ).toBe(true);
        expect(HAS_DEVANAGARI.test(guide.ventilation.tiers['keep-shut'].guidance)).toBe(true);
      }
    }
  });
});
