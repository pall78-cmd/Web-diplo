import {
  DAY_ONE_CHECKLIST,
  PARTY_WHATSAPP_GROUP_URL,
  PDIP_STATES,
  WHATSAPP_GROUP_URL,
  type TabId,
} from '../data/guideData';

export const CHECKLIST_STORAGE_KEY = 'diplomacia_id_day1_checklist_v1';
export const PILLS_PER_DIAMOND = 5;
export const PILL_COOLDOWN_MINUTES = 10;
export const RESET_HOUR_WIB = 4;

export interface ResetCountdown {
  hours: string;
  minutes: string;
  seconds: string;
  formatted: string;
  totalSeconds: number;
}

/**
 * Computes time remaining until the next 04:00 WIB (UTC+7 / 00:00 TRT),
 * independent of the viewer's device timezone.
 */
export function getNextResetCountdown(nowMs: number = Date.now()): ResetCountdown {
  const wibOffsetMs = 7 * 60 * 60 * 1000;
  const wibNow = new Date(nowMs + wibOffsetMs);

  const targetWib = new Date(
    Date.UTC(
      wibNow.getUTCFullYear(),
      wibNow.getUTCMonth(),
      wibNow.getUTCDate(),
      RESET_HOUR_WIB,
      0,
      0,
      0
    )
  );

  if (wibNow.getTime() >= targetWib.getTime()) {
    targetWib.setUTCDate(targetWib.getUTCDate() + 1);
  }

  const diffMs = Math.max(0, targetWib.getTime() - wibNow.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  const hours = String(h).padStart(2, '0');
  const minutes = String(m).padStart(2, '0');
  const seconds = String(s).padStart(2, '0');

  return {
    hours,
    minutes,
    seconds,
    formatted: `${hours}:${minutes}:${seconds}`,
    totalSeconds,
  };
}

export interface EconomyEstimateInput {
  shiftsPerDay: number;
  wagePerShift: number;
  days: number;
  pillsPerDay: number;
  visaCost: number;
}

export interface EconomyEstimateResult {
  grossEarnings: number;
  netCashAfterVisa: number;
  totalPills: number;
  diamondCost: number;
  dailyGross: number;
}

export function calculateEconomyEstimate(
  input: EconomyEstimateInput
): EconomyEstimateResult {
  const shiftsPerDay = Math.max(0, Math.floor(input.shiftsPerDay));
  const wagePerShift = Math.max(0, Math.floor(input.wagePerShift));
  const days = Math.max(1, Math.floor(input.days));
  const pillsPerDay = Math.max(0, Math.floor(input.pillsPerDay));
  const visaCost = Math.max(0, Math.floor(input.visaCost));

  const dailyGross = shiftsPerDay * wagePerShift;
  const grossEarnings = dailyGross * days;
  const netCashAfterVisa = grossEarnings - visaCost;
  const totalPills = pillsPerDay * days;
  const diamondCost = Math.ceil(totalPills / PILLS_PER_DIAMOND);

  return {
    grossEarnings,
    netCashAfterVisa,
    totalPills,
    diamondCost,
    dailyGross,
  };
}

export interface BattlePlanInput {
  hoursActive: number;
  currentHp: number;
  hpPerHit: number;
  pillsToUse: number;
  hpPerPill: number;
  damagePerHit: number;
  hospitalSavingPercent?: number;
}

export interface BattlePlanResult {
  freeHits: number;
  hpPoolAvailable: number;
  hpHits: number;
  totalHits: number;
  estimatedDamage: number;
  diamondCost: number;
  fullRefillCycles: number;
  totalCooldownMinutes: number;
  threeHitCombos: number;
}

export function calculateBattlePlan(input: BattlePlanInput): BattlePlanResult {
  const hoursActive = Math.max(1, Math.floor(input.hoursActive));
  const currentHp = Math.max(0, Math.min(100, Math.floor(input.currentHp)));
  const hpPerHit = Math.max(1, Math.floor(input.hpPerHit));
  const pillsToUse = Math.max(0, Math.floor(input.pillsToUse));
  const hpPerPill = Math.max(1, Math.floor(input.hpPerPill));
  const damagePerHit = Math.max(1, Math.floor(input.damagePerHit));
  const savingPct = Math.max(0, Math.min(60, input.hospitalSavingPercent ?? 0));

  const effectiveHpPerHit = Math.max(1, hpPerHit * (1 - savingPct / 100));
  const freeHits = hoursActive;
  const hpFromPills = pillsToUse * hpPerPill;
  const hpPoolAvailable = currentHp + hpFromPills;
  const hpHits = Math.floor(hpPoolAvailable / effectiveHpPerHit);
  const totalHits = freeHits + hpHits;
  const estimatedDamage = totalHits * damagePerHit;

  const diamondCost = Math.ceil(pillsToUse / PILLS_PER_DIAMOND);
  const fullRefillCycles = Math.floor(hpFromPills / 100);
  const totalCooldownMinutes = fullRefillCycles * PILL_COOLDOWN_MINUTES;
  const threeHitCombos = Math.floor(totalHits / 3);

  return {
    freeHits,
    hpPoolAvailable,
    hpHits,
    totalHits,
    estimatedDamage,
    diamondCost,
    fullRefillCycles,
    totalCooldownMinutes,
    threeHitCombos,
  };
}

export function formatNumberID(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value);
}

export function formatWhatsAppSummary(completedIds: string[]): string {
  const completedSet = new Set(completedIds);
  const doneCount = DAY_ONE_CHECKLIST.filter((s) => completedSet.has(s.id)).length;
  const total = DAY_ONE_CHECKLIST.length;

  const lines = DAY_ONE_CHECKLIST.map((step) => {
    const mark = completedSet.has(step.id) ? '[x]' : '[ ]';
    return `${mark} ${step.order}. ${step.title}`;
  });

  const stateLines = PDIP_STATES.map((state) => `- ${state.name}: ${state.url}`);

  return [
    '*Ringkasan Hari Pertama — Diplomacia Indonesia (PDIP)*',
    `Progres: ${doneCount}/${total} selesai`,
    'Basis: Karachi (Fix Wage · 20 Berlian + Uang/shift) · Reset: 04:00 WIB · 1 Berlian = 5 Pil',
    '',
    ...lines,
    '',
    '4 State milik PDI-P:',
    ...stateLines,
    '',
    'Order perang: @Diplomacia Indonesia',
    'Tanya jawab: @Pertanyaan / @First Movement Academy',
    `Grup WA Partai PDI-P: ${PARTY_WHATSAPP_GROUP_URL}`,
    `Grup WA Komunitas: ${WHATSAPP_GROUP_URL}`,
  ].join('\n');
}

export function loadSavedChecklist(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(DAY_ONE_CHECKLIST.map((s) => s.id));
    return parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
  } catch {
    return [];
  }
}

export function saveChecklist(completedIds: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(completedIds));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

export const TOUR_STORAGE_KEY = 'diplomacia_id_tour_seen_v2';

export function hasSeenTour(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(TOUR_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markTourSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TOUR_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors in restricted browsers
  }
}

export const REG_CLICKED_STORAGE_KEY = 'diplomacia_id_reg_clicked_v1';

export function hasClickedRegistration(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(REG_CLICKED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markRegistrationClicked(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REG_CLICKED_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors in restricted browsers
  }
}

export type RegistrationPhase = 'form' | 'avatar';

/**
 * Rule 1: If the member has previously clicked the new-member registration form,
 * route directly to the player profile-photo guide.
 */
export function resolveInitialRegistrationPhase(
  alreadyClickedForm: boolean
): RegistrationPhase {
  return alreadyClickedForm ? 'avatar' : 'form';
}

export interface IntroVideoLayout {
  width: number;
  height: number;
  /** True when rendered box does not cover both viewport axes (triggers soft edge feathering). */
  needsEdgeFade: boolean;
}

const INTRO_VIDEO_ASPECT = 16 / 9;
// Measured from 1920x1080 intro video frame 4.5s:
// logo + full "Partai Demokrasi Indonesia - Pusat" text spans x=32.5%..67.2% (34.7% W) and y=5.7%..82.2% (76.5% H).
const INTRO_SAFE_WIDTH_FRACTION = 0.44;
const INTRO_SAFE_HEIGHT_FRACTION = 0.9;

/**
 * Computes responsive pixel dimensions for the 16:9 intro MP4 across any device aspect ratio:
 * fills edge-to-edge on standard laptops/desktops/tablets while zooming proportionally on narrow
 * portrait phones (never shrinking to a tiny postage stamp) and clamping on ultrawide/landscape phones
 * so the crest and full subtitle remain 100% visible with comfortable breathing margin.
 */
export function computeIntroVideoLayout(
  viewportWidth: number,
  viewportHeight: number
): IntroVideoLayout {
  const vw = Math.max(1, viewportWidth);
  const vh = Math.max(1, viewportHeight);

  const coverW = Math.max(vw, vh * INTRO_VIDEO_ASPECT);
  const maxWFromSafeWidth = (vw * 0.94) / INTRO_SAFE_WIDTH_FRACTION;
  const maxWFromSafeHeight =
    ((vh * 0.94) / INTRO_SAFE_HEIGHT_FRACTION) * INTRO_VIDEO_ASPECT;

  const width = Math.round(Math.min(coverW, maxWFromSafeWidth, maxWFromSafeHeight));
  const height = Math.round(width / INTRO_VIDEO_ASPECT);

  const needsEdgeFade = width < vw - 1 || height < vh - 1;
  return { width, height, needsEdgeFade };
}

export interface AcademyUpgradeResult {
  currentBonusPercent: number;
  targetBonusPercent: number;
  targetRequiredBuildings: number;
  buildingsNeeded: number;
  totalCost: number;
  nextTierBonusPercent: number | null;
  nextTierRemaining: number;
}

export function calculateAcademyUpgrade(
  spec: {
    costPerBuilding: number;
    tiers: { bonusPercent: number; requiredBuildings: number }[];
  },
  currentBuildingsInput: number,
  targetBonusPercentInput: number
): AcademyUpgradeResult {
  const currentBuildings = Math.max(0, Math.floor(currentBuildingsInput));
  const sortedTiers = [...spec.tiers].sort((a, b) => a.requiredBuildings - b.requiredBuildings);

  let currentBonusPercent = 0;
  for (const tier of sortedTiers) {
    if (currentBuildings >= tier.requiredBuildings) {
      currentBonusPercent = tier.bonusPercent;
    }
  }

  const nextTier = sortedTiers.find((tier) => tier.requiredBuildings > currentBuildings) ?? null;
  const targetTier =
    sortedTiers.find((tier) => tier.bonusPercent === targetBonusPercentInput) ??
    sortedTiers[sortedTiers.length - 1];

  const buildingsNeeded = Math.max(0, targetTier.requiredBuildings - currentBuildings);
  const totalCost = buildingsNeeded * Math.max(0, spec.costPerBuilding);

  return {
    currentBonusPercent,
    targetBonusPercent: targetTier.bonusPercent,
    targetRequiredBuildings: targetTier.requiredBuildings,
    buildingsNeeded,
    totalCost,
    nextTierBonusPercent: nextTier ? nextTier.bonusPercent : null,
    nextTierRemaining: nextTier ? nextTier.requiredBuildings - currentBuildings : 0,
  };
}

export const SWIPE_MIN_DISTANCE_PX = 72;
export const SWIPE_MAX_VERTICAL_PX = 65;
export const SWIPE_MIN_HORIZONTAL_RATIO = 1.8;
export const SWIPE_EDGE_GUARD_PX = 24;
export const SWIPE_MAX_DURATION_MS = 850;
export const SWIPE_PREVIEW_DEADZONE_PX = 22;
export const SWIPE_PREVIEW_MAX_OFFSET_PX = 10;

export type SwipeDirection = 'prev' | 'next';

export interface ChapterSwipeInput {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  durationMs: number;
  viewportWidth: number;
  multiTouch?: boolean;
}

export interface SwipePreviewState {
  direction: SwipeDirection;
  /** 0..1 progress toward committing the chapter change */
  progress: number;
  /** Gentle rubber-band pixel offset once horizontal intent passes dead-zone */
  offsetX: number;
}

export function isSwipeEdgeBlocked(startX: number, viewportWidth: number): boolean {
  const vw = Math.max(1, viewportWidth);
  return startX < SWIPE_EDGE_GUARD_PX || startX > vw - SWIPE_EDGE_GUARD_PX;
}

export function getAdjacentTabId(
  tabOrder: readonly TabId[],
  activeTab: TabId,
  direction: SwipeDirection
): TabId | null {
  const index = tabOrder.indexOf(activeTab);
  if (index === -1) return null;
  const targetIndex = direction === 'next' ? index + 1 : index - 1;
  return tabOrder[targetIndex] ?? null;
}

/**
 * Decides whether a touch gesture is an intentional horizontal chapter swipe.
 * Rejects multi-touch, OS edge back-swipes, slow drags, short taps, and diagonal scrolls.
 * Natural mobile paging: swipe left (dx < 0) -> 'next', swipe right (dx > 0) -> 'prev'.
 */
export function evaluateChapterSwipe(input: ChapterSwipeInput): SwipeDirection | null {
  if (input.multiTouch) return null;
  if (isSwipeEdgeBlocked(input.startX, input.viewportWidth)) return null;
  if (input.durationMs < 0 || input.durationMs > SWIPE_MAX_DURATION_MS) return null;

  const dx = input.endX - input.startX;
  const dy = input.endY - input.startY;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  if (absDx < SWIPE_MIN_DISTANCE_PX) return null;
  if (absDy > SWIPE_MAX_VERTICAL_PX) return null;
  if (absDx < absDy * SWIPE_MIN_HORIZONTAL_RATIO) return null;

  return dx < 0 ? 'next' : 'prev';
}

/**
 * Computes subtle live swipe feedback only after passing the horizontal dead-zone,
 * keeping taps and vertical scrolls completely locked at 0px offset.
 */
export function computeSwipePreview(
  dx: number,
  dy: number,
  hasTarget: boolean
): SwipePreviewState | null {
  if (!hasTarget) return null;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  if (absDx <= SWIPE_PREVIEW_DEADZONE_PX) return null;
  if (absDy > SWIPE_MAX_VERTICAL_PX) return null;
  if (absDx < absDy * SWIPE_MIN_HORIZONTAL_RATIO) return null;

  const direction: SwipeDirection = dx < 0 ? 'next' : 'prev';
  const progress = Math.min(
    1,
    Math.max(0, (absDx - SWIPE_PREVIEW_DEADZONE_PX) / (SWIPE_MIN_DISTANCE_PX - SWIPE_PREVIEW_DEADZONE_PX))
  );
  const sign = dx < 0 ? -1 : 1;
  const offsetX = Math.round(sign * Math.pow(progress, 0.8) * SWIPE_PREVIEW_MAX_OFFSET_PX * 10) / 10;

  return { direction, progress, offsetX };
}

