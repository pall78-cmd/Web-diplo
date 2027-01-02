import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextResetCountdown,
  calculateEconomyEstimate,
  calculateBattlePlan,
  calculateAcademyUpgrade,
  computeIntroVideoLayout,
  computeSwipePreview,
  evaluateChapterSwipe,
  formatWhatsAppSummary,
  getAdjacentTabId,
  isSwipeEdgeBlocked,
  REG_CLICKED_STORAGE_KEY,
  resolveInitialRegistrationPhase,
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

test('getNextResetCountdown targets 04:00 WIB (21:00 UTC / 00:00 TRT) same day when before 04:00 WIB', () => {
  // 2026-12-29 02:30:00 WIB === 2026-12-28 19:30:00 UTC (22:30 TRT)
  const beforeResetMs = Date.UTC(2026, 11, 28, 19, 30, 0);
  const result = getNextResetCountdown(beforeResetMs);
  assert.equal(result.hours, '01');
  assert.equal(result.minutes, '30');
  assert.equal(result.seconds, '00');
  assert.equal(result.formatted, '01:30:00');
});

test('getNextResetCountdown rolls over to next day at/after 04:00 WIB', () => {
  // 2026-12-29 04:00:00 WIB === 2026-12-28 21:00:00 UTC (00:00 TRT)
  const exactResetMs = Date.UTC(2026, 11, 28, 21, 0, 0);
  const result = getNextResetCountdown(exactResetMs);
  assert.equal(result.hours, '24');
  assert.equal(result.minutes, '00');
  assert.equal(result.seconds, '00');

  // 2026-12-29 10:15:45 WIB === 2026-12-29 03:15:45 UTC (06:15:45 TRT)
  const afterResetMs = Date.UTC(2026, 11, 29, 3, 15, 45);
  const after = getNextResetCountdown(afterResetMs);
  assert.equal(after.formatted, '17:44:15');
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
  assert.ok(text.includes('Reset: 04:00 WIB'));
  assert.ok(text.includes('https://diplomacia.com.tr/world/region/mindanao'));
  assert.ok(text.includes('https://diplomacia.com.tr/world/region/sanghay'));
  assert.ok(text.includes('https://diplomacia.com.tr/world/region/karaci'));
  assert.ok(text.includes('https://diplomacia.com.tr/world/region/ulanbatur'));
  assert.ok(text.includes('https://chat.whatsapp.com/IB2Oq0i6d9BAOVkKHpcSzD'));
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

test('resolveInitialRegistrationPhase opens avatar guide when member previously clicked registration', () => {
  assert.equal(REG_CLICKED_STORAGE_KEY, 'diplomacia_id_reg_clicked_v1');
  assert.equal(resolveInitialRegistrationPhase(false), 'form');
  assert.equal(resolveInitialRegistrationPhase(true), 'avatar');
});

test('computeIntroVideoLayout keeps logo/text bold and uncropped across every gadget ratio', () => {
  const phone = computeIntroVideoLayout(390, 844);
  // Larger than viewport width so logo is bold (not a tiny 390x219 strip), with edge fade
  assert.ok(phone.width > 700 && phone.width < 900);
  assert.ok(phone.width * 0.347 <= 390 * 0.9, 'Subtitle text must fit comfortably inside phone width');
  assert.equal(phone.needsEdgeFade, true);

  const laptop = computeIntroVideoLayout(1440, 900);
  assert.equal(laptop.width, 1600);
  assert.equal(laptop.height, 900);
  assert.equal(laptop.needsEdgeFade, false);

  const desktop = computeIntroVideoLayout(1920, 1080);
  assert.equal(desktop.width, 1920);
  assert.equal(desktop.height, 1080);
  assert.equal(desktop.needsEdgeFade, false);

  const ultrawide = computeIntroVideoLayout(2560, 1080);
  assert.ok(ultrawide.height * 0.765 <= 1080 * 0.92, 'Crest and tagline must not clip on ultrawide');
  assert.equal(ultrawide.needsEdgeFade, true);

  const phoneLandscape = computeIntroVideoLayout(844, 390);
  assert.ok(phoneLandscape.height * 0.765 <= 390 * 0.92, 'Crest and tagline must fit on rotated phone');
});

test('chapter swipe helpers accept deliberate horizontal swipes and reject taps, diagonal scrolls, and edge swipes', () => {
  const order = TABS.map((t) => t.id);

  // Adjacent navigation bounds
  assert.equal(getAdjacentTabId(order, 'hari-pertama', 'prev'), null);
  assert.equal(getAdjacentTabId(order, 'hari-pertama', 'next'), 'ekonomi');
  assert.equal(getAdjacentTabId(order, 'akademi', 'prev'), 'health');
  assert.equal(getAdjacentTabId(order, 'akademi', 'next'), null);

  // Edge guard protects iOS/Android system back swipe
  assert.equal(isSwipeEdgeBlocked(12, 390), true);
  assert.equal(isSwipeEdgeBlocked(378, 390), true);
  assert.equal(isSwipeEdgeBlocked(195, 390), false);

  // Deliberate swipe left -> next chapter
  assert.equal(
    evaluateChapterSwipe({
      startX: 280,
      startY: 400,
      endX: 180,
      endY: 410,
      durationMs: 260,
      viewportWidth: 390,
    }),
    'next'
  );

  // Deliberate swipe right -> prev chapter
  assert.equal(
    evaluateChapterSwipe({
      startX: 110,
      startY: 400,
      endX: 220,
      endY: 390,
      durationMs: 280,
      viewportWidth: 390,
    }),
    'prev'
  );

  // Reject short tap jitter
  assert.equal(
    evaluateChapterSwipe({
      startX: 200,
      startY: 400,
      endX: 165,
      endY: 404,
      durationMs: 120,
      viewportWidth: 390,
    }),
    null
  );

  // Reject diagonal vertical scrolling
  assert.equal(
    evaluateChapterSwipe({
      startX: 260,
      startY: 500,
      endX: 170,
      endY: 420,
      durationMs: 250,
      viewportWidth: 390,
    }),
    null
  );

  // Reject edge swipe, multi-touch, and very slow drags
  assert.equal(
    evaluateChapterSwipe({
      startX: 10,
      startY: 400,
      endX: 180,
      endY: 400,
      durationMs: 200,
      viewportWidth: 390,
    }),
    null
  );
  assert.equal(
    evaluateChapterSwipe({
      startX: 280,
      startY: 400,
      endX: 140,
      endY: 400,
      durationMs: 200,
      viewportWidth: 390,
      multiTouch: true,
    }),
    null
  );
  assert.equal(
    evaluateChapterSwipe({
      startX: 280,
      startY: 400,
      endX: 140,
      endY: 400,
      durationMs: 1200,
      viewportWidth: 390,
    }),
    null
  );

  // Dead-zone keeps taps and vertical scrolls locked at null (0px movement)
  assert.equal(computeSwipePreview(-16, 2, true), null);
  assert.equal(computeSwipePreview(-40, 35, true), null);
  assert.equal(computeSwipePreview(-60, 5, false), null);
  const preview = computeSwipePreview(-72, 4, true);
  assert.ok(preview);
  assert.equal(preview.direction, 'next');
  assert.equal(preview.progress, 1);
  assert.ok(preview.offsetX < 0);
});

