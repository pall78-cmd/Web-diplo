import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextResetCountdown,
  searchGuideEntries,
  calculateEconomyEstimate,
  calculateBattlePlan,
  calculateAcademyUpgrade,
  formatWhatsAppSummary,
} from './guideLogic';
import { ACADEMY_BUILDING_SPECS } from '../data/guideData';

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

test('searchGuideEntries finds relevant entries case-insensitively and returns empty for blank query', () => {
  assert.deepEqual(searchGuideEntries('   '), []);
  const karachiResults = searchGuideEntries('KARACHI');
  assert.ok(karachiResults.length >= 2);
  assert.ok(karachiResults.some((item) => item.tab === 'ekonomi'));

  const multiToken = searchGuideEntries('3 hit');
  assert.ok(multiToken.length >= 1);
  assert.ok(multiToken.some((item) => item.tab === 'perang' || item.tab === 'akademi'));

  for (const stateQuery of ['mindanao', 'shanghai', 'ulan batur']) {
    const stateResults = searchGuideEntries(stateQuery);
    assert.ok(
      stateResults.some((item) => item.tab === 'visa'),
      `Expected search for ${stateQuery} to return a Visa & Peta entry`
    );
  }

  const leaderResults = searchGuideEntries('state leader');
  assert.ok(leaderResults.some((item) => item.id === 'pdip-profile' && item.snippet.includes('Ulan Batur')));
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
