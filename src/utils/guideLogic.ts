import {
  DAY_ONE_CHECKLIST,
  PDIP_STATES,
  SEARCHABLE_ENTRIES,
  WHATSAPP_GROUP_URL,
  type SearchableEntry,
} from '../data/guideData';

export const CHECKLIST_STORAGE_KEY = 'diplomacia_id_day1_checklist_v1';
export const PILLS_PER_DIAMOND = 5;
export const PILL_COOLDOWN_MINUTES = 10;
export const RESET_HOUR_WIB = 7;

export interface ResetCountdown {
  hours: string;
  minutes: string;
  seconds: string;
  formatted: string;
  totalSeconds: number;
}

/**
 * Computes time remaining until the next 07:00 WIB (UTC+7),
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

export function searchGuideEntries(
  query: string,
  entries: SearchableEntry[] = SEARCHABLE_ENTRIES
): SearchableEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);

  return entries
    .map((entry) => {
      const titleLower = entry.title.toLowerCase();
      const snippetLower = entry.snippet.toLowerCase();
      const tabLower = entry.tabLabel.toLowerCase();
      const keywordsText = entry.keywords.join(' ').toLowerCase();

      let score = 0;
      for (const token of tokens) {
        const matched =
          titleLower.includes(token) ||
          snippetLower.includes(token) ||
          tabLower.includes(token) ||
          keywordsText.includes(token);
        if (!matched) {
          return { entry, score: 0 };
        }
        if (titleLower.includes(token)) score += 6;
        if (keywordsText.includes(token)) score += 3;
        if (snippetLower.includes(token)) score += 2;
        if (tabLower.includes(token)) score += 1;
      }

      if (titleLower.includes(normalized)) score += 5;
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.entry);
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
    'Basis: Karachi (Fix Wage · 20 Berlian + Uang/shift) · Reset: 07:00 WIB · 1 Berlian = 5 Pil',
    '',
    ...lines,
    '',
    '4 State milik PDI-P:',
    ...stateLines,
    '',
    'Order perang: @Diplomacia Indonesia',
    'Tanya jawab: @Pertanyaan / @First Movement Academy',
    `Grup WA: ${WHATSAPP_GROUP_URL}`,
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
