import test from 'node:test';
import assert from 'node:assert/strict';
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

test('Hindi and Marathi UI dictionaries contain complete non-empty Devanagari translations', () => {
  assert.equal(UI_TRANSLATIONS.en.nav.overview, 'Overview');
  assert.ok(HAS_DEVANAGARI.test(UI_TRANSLATIONS.hi.nav.overview));
  assert.ok(HAS_DEVANAGARI.test(UI_TRANSLATIONS.mr.nav.overview));

  assert.equal(UI_TRANSLATIONS.en.copilot.quickPrompts.length, 4);
  assert.equal(UI_TRANSLATIONS.hi.copilot.quickPrompts.length, 4);
  assert.equal(UI_TRANSLATIONS.mr.copilot.quickPrompts.length, 4);

  for (const prompt of UI_TRANSLATIONS.hi.copilot.quickPrompts) {
    assert.ok(HAS_DEVANAGARI.test(prompt), `Expected Devanagari in Hindi prompt: ${prompt}`);
  }
  for (const prompt of UI_TRANSLATIONS.mr.copilot.quickPrompts) {
    assert.ok(HAS_DEVANAGARI.test(prompt), `Expected Devanagari in Marathi prompt: ${prompt}`);
  }
});

test('AQI categories, city names, profiles, pollutants, and checklist localize accurately', () => {
  assert.ok(HAS_DEVANAGARI.test(getLocalizedCategory('Severe', 'hi').name));
  assert.ok(HAS_DEVANAGARI.test(getLocalizedCategory('Very Poor', 'mr').riskSummary));

  assert.equal(getLocalizedCityName('delhi', 'Delhi', 'hi'), 'दिल्ली');
  assert.equal(getLocalizedCityName('bengaluru', 'Bengaluru', 'mr'), 'बेंगळुरू');
  assert.equal(getLocalizedCityName('geo-999', 'Jaipur', 'hi'), 'Jaipur');

  assert.ok(HAS_DEVANAGARI.test(getLocalizedProfile('asthma', 'hi').label));
  assert.ok(HAS_DEVANAGARI.test(getLocalizedProfile('pregnant', 'mr').clinicalFocus));

  assert.ok(HAS_DEVANAGARI.test(getLocalizedPollutantText('pm25', 'Critical', 'hi').statusLabel));
  assert.ok(HAS_DEVANAGARI.test(getLocalizedPollutantText('o3', 'Within WHO', 'mr').healthImpact));

  const baseChecklist = getChecklistForContext('asthma', 350);
  const localizedHi = baseChecklist.map((item) => localizeChecklistItem(item, 350, 'hi'));
  const localizedMr = baseChecklist.map((item) => localizeChecklistItem(item, 350, 'mr'));
  assert.ok(localizedHi.every((item) => HAS_DEVANAGARI.test(item.text)));
  assert.ok(localizedMr.every((item) => HAS_DEVANAGARI.test(item.text)));
});

test('Low-Cost Home Air Purification Guide translates checklist, 4 NASA plants, and ventilation tips into Hindi and Marathi', () => {
  for (const lang of ['en', 'hi', 'mr'] as const) {
    const guide = UI_TRANSLATIONS[lang].homeGuide;
    assert.equal(guide.items.length, 5);
    assert.equal(guide.plants.length, 4);
    assert.ok(guide.ventilation.tiers['open-freely'].headline.length > 5);
    assert.ok(guide.ventilation.tiers['timed-window'].headline.length > 5);
    assert.ok(guide.ventilation.tiers['keep-shut'].headline.length > 5);
    if (lang !== 'en') {
      assert.ok(HAS_DEVANAGARI.test(guide.heading));
      assert.ok(guide.items.every((item) => HAS_DEVANAGARI.test(item.text)));
      assert.ok(guide.plants.every((plant) => HAS_DEVANAGARI.test(plant.name) && HAS_DEVANAGARI.test(plant.careTip)));
      assert.ok(HAS_DEVANAGARI.test(guide.ventilation.tiers['keep-shut'].guidance));
    }
  }
});

test('Authentication UI and validation messages are translated across English, Hindi, and Marathi', () => {
  for (const lang of ['en', 'hi', 'mr'] as const) {
    const auth = UI_TRANSLATIONS[lang].auth;
    assert.ok(auth.loginSignUpBtn.length > 0);
    assert.ok(auth.guestBtn.length > 0);
    assert.ok(auth.logoutBtn.length > 0);
    assert.ok(auth.errors.invalid_email.length > 0);
    assert.ok(auth.errors.invalid_credentials.length > 0);
    if (lang !== 'en') {
      assert.ok(HAS_DEVANAGARI.test(auth.loginSignUpBtn));
      assert.ok(HAS_DEVANAGARI.test(auth.hiPrefix));
      assert.ok(HAS_DEVANAGARI.test(auth.guestBtn));
      assert.ok(HAS_DEVANAGARI.test(auth.errors.invalid_credentials));
    }
  }
});

