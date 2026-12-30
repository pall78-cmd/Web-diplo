import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextResetCountdown,
  calculateEconomyEstimate,
  calculateBattlePlan,
  calculateAcademyUpgrade,
  formatWhatsAppSummary,
  TOUR_STORAGE_KEY,
} from './guideLogic';
import {
  ACADEMY_BUILDING_SPECS,
  CHAPTER_FEATURE_MAP,
  MEMBER_REGISTRATION_FORM_URL,
  SITE_WIDE_FEATURES,
  TABS,
  TOUR_STEPS,
} from '../data/guideData';

test('getNextResetCountdown targets 07:00 WIB (00:00 UTC) same day when before 07:00 WIB', () => {
  // 2026-12-29 05:30:00 WIB === 2026-12-28 22:30:00 UTC
  const beforeResetMs = Date.UTC(2026, 11, 28, 22, 30, 0);
  const result = getNextResetCountdown(beforeResetMs);
  assert.equal(result.hours, '01');
  assert.equal(result.minutes, '30');
  assert.equal(result.seconds, '00');
  assert.equal(result.formatted, '01:30:00');
});

test('getNextResetCountdown rolls over to next day after 07:00 WIB', () => {
  // 2026-12-29 07:00:00 WIB === 2026-12-29 00:00:00 UTC
  const exactResetMs = Date.UTC(2026, 11, 29, 0, 0, 0);
  const result = getNextResetCountdown(exactResetMs);
  assert.equal(result.hours, '24');
  assert.equal(result.minutes, '00');
  assert.equal(result.seconds, '00');

  // 2026-12-29 10:15:45 WIB === 2026-12-29 03:15:45 UTC
  const afterResetMs = Date.UTC(2026, 11, 29, 3, 15, 45);
  const after = getNextResetCountdown(afterResetMs);
  assert.equal(after.formatted, '20:44:15');
});

test('CHAPTER_FEATURE_MAP and SITE_WIDE_FEATURES describe every website chapter and tool clearly', () => {
  for (const tab of TABS) {
    const info = CHAPTER_FEATURE_MAP[tab.id];
    assert.ok(info, `Missing feature summary for ${tab.id}`);
    assert.ok(info.description.length > 10);
    assert.ok(info.tools.length >= 3, `Expected at least 3 explicit tools listed for ${tab.id}`);
  }
  assert.ok(SITE_WIDE_FEATURES.length >= 5);
  assert.ok(
    SITE_WIDE_FEATURES.every((item) => item.label.length > 0 && item.detail.length > 15)
  );
  assert.equal(
    SITE_WIDE_FEATURES.some((item) => /cari|search/i.test(item.label + item.detail)),
    false
  );
});

test('calculateEconomyEstimate computes earnings, net cash, and diamond conversion accurately', () => {
  const est = calculateEconomyEstimate({
    shiftsPerDay: 3,
    wagePerShift: 25000,
    days: 7,
    pillsPerDay: 6,
    visaCost: 50000,
  });
  assert.equal(est.dailyGross, 75000);
  assert.equal(est.grossEarnings, 525000);
  assert.equal(est.netCashAfterVisa, 475000);
  assert.equal(est.totalPills, 42);
  // ceil(42 / 5) = 9 diamonds
  assert.equal(est.diamondCost, 9);
});

test('calculateBattlePlan calculates free hits, pill cooldown cycles, diamond cost, and 3-hit combos', () => {
  const plan = calculateBattlePlan({
    hoursActive: 4,
    currentHp: 100,
    hpPerHit: 10,
    pillsToUse: 10,
    hpPerPill: 20,
    damagePerHit: 500,
    hospitalSavingPercent: 0,
  });
  assert.equal(plan.freeHits, 4);
  assert.equal(plan.hpPoolAvailable, 300); // 100 + 200
  assert.equal(plan.hpHits, 30);
  assert.equal(plan.totalHits, 34);
  assert.equal(plan.estimatedDamage, 17000);
  assert.equal(plan.diamondCost, 2); // 10 / 5
  assert.equal(plan.fullRefillCycles, 2); // 200 / 100
  assert.equal(plan.totalCooldownMinutes, 20); // 2 * 10
  assert.equal(plan.threeHitCombos, 11); // floor(34 / 3)
});

test('formatWhatsAppSummary reflects completed count and community details', () => {
  const text = formatWhatsAppSummary(['lengkapi-sk47', 'ubah-username']);
  assert.ok(text.includes('Progres: 2/6 selesai'));
  assert.ok(text.includes('[x] 01.'));
  assert.ok(text.includes('[x] 02.'));
  assert.ok(text.includes('[ ] 03.'));
  assert.ok(text.includes('Karachi'));
  assert.ok(text.includes('https://diplomacia.com.tr/world/region/mindanao'));
  assert.ok(text.includes('https://diplomacia.com.tr/world/region/sanghay'));
  assert.ok(text.includes('https://diplomacia.com.tr/world/region/karaci'));
  assert.ok(text.includes('https://diplomacia.com.tr/world/region/ulanbatur'));
  assert.ok(text.includes('PDIP'));
  assert.ok(text.includes('@Diplomacia Indonesia'));
  assert.ok(!text.toLowerCase().includes('verberos'));
});

test('calculateAcademyUpgrade matches real in-game Artileri and Teknik screenshots', () => {
  // Screenshot Artileri: 47 bangunan aktif -> bonus +12%, butuh +2 lagi untuk +15% (49 bangunan)
  const artileri = calculateAcademyUpgrade(ACADEMY_BUILDING_SPECS.artileri, 47, 15);
  assert.equal(artileri.currentBonusPercent, 12);
  assert.equal(artileri.nextTierBonusPercent, 15);
  assert.equal(artileri.nextTierRemaining, 2);
  assert.equal(artileri.buildingsNeeded, 2);
  assert.equal(artileri.totalCost, 500000);

  // Screenshot Teknik: 72 bangunan aktif -> bonus +15%, butuh +133 lagi untuk +20% (205 bangunan)
  const teknik = calculateAcademyUpgrade(ACADEMY_BUILDING_SPECS.teknik, 72, 20);
  assert.equal(teknik.currentBonusPercent, 15);
  assert.equal(teknik.nextTierBonusPercent, 20);
  assert.equal(teknik.nextTierRemaining, 133);
  assert.equal(teknik.buildingsNeeded, 133);
  assert.equal(teknik.totalCost, 33250000);

  // Jika sudah melewati ambang target, butuh 0 bangunan tambahan
  const maxed = calculateAcademyUpgrade(ACADEMY_BUILDING_SPECS.teknik, 210, 20);
  assert.equal(maxed.currentBonusPercent, 20);
  assert.equal(maxed.buildingsNeeded, 0);
  assert.equal(maxed.totalCost, 0);
  assert.equal(maxed.nextTierBonusPercent, null);
});

test('TOUR_STEPS covers every tab, site-wide utility, menu drawer, and registration form with no search or spreadsheet', async () => {
  const guideData = await import('../data/guideData');
  assert.equal(MEMBER_REGISTRATION_FORM_URL, 'https://forms.gle/C3nn514SBUCUpbnq5');
  assert.equal('MEMBER_SPREADSHEET_URL' in guideData, false);
  assert.equal('SEARCHABLE_ENTRIES' in guideData, false);
  assert.equal(TOUR_STORAGE_KEY, 'diplomacia_id_tour_seen_v2');
  assert.equal(TOUR_STEPS.length, 10);
  assert.equal(TOUR_STEPS[TOUR_STEPS.length - 1].kind, 'registration');

  const coveredTabs = new Set(TOUR_STEPS.map((s) => s.tab).filter(Boolean));
  for (const tab of TABS) {
    assert.ok(coveredTabs.has(tab.id), `Expected TOUR_STEPS to walk through tab ${tab.id}`);
  }
  assert.ok(TOUR_STEPS.some((s) => s.targets.includes('#utilityStrip')));
  assert.ok(TOUR_STEPS.some((s) => s.targets.includes('#mainMenuBtn')));
  assert.equal(
    TOUR_STEPS.some((s) => s.targets.includes('#searchInput')),
    false
  );
  for (const step of TOUR_STEPS) {
    if (step.kind === 'info') {
      assert.ok(
        Array.isArray(step.items) && step.items.length >= 3,
        `Expected explicit feature items for tour step ${step.id}`
      );
    }
  }
});
