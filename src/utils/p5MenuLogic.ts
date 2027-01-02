export interface RansomGlyphStyle {
  char: string;
  isSpace: boolean;
  rotateDeg: number;
  offsetY: number;
  scale: number;
  variant: 'plain' | 'box-dark' | 'box-light' | 'box-red';
}

export const P5_SFX_STORAGE_KEY = 'diplomacia_id_p5_sfx_v1';
export const P5_FX_STORAGE_KEY = 'diplomacia_id_p5_fx_v1';

export type IntroLifecyclePhase = 'waiting' | 'ready' | 'playing' | 'done';

/**
 * Determines whether decorative Persona 5 animations should run right now.
 * Automatically disables animations during intro loading/playback so the 1080p
 * video starts instantaneously without competing for CPU/GPU, and respects the
 * user's manual toggle, tab visibility, and reduced-motion preference.
 */
export function resolveEffectiveP5Fx(params: {
  userFxEnabled: boolean;
  introPhase: IntroLifecyclePhase;
  tabHidden?: boolean;
  prefersReduced?: boolean;
}): boolean {
  if (!params.userFxEnabled) return false;
  if (params.tabHidden) return false;
  if (params.prefersReduced) return false;
  if (params.introPhase === 'waiting' || params.introPhase === 'playing') {
    return false;
  }
  return true;
}

/**
 * Deterministic fast hash so ransom-note letter styles never flicker across renders.
 */
function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Generates deterministic Persona 5-style ransom cutout styling for a menu label.
 * Keeps words compact and readable while alternating tilt, bounce, and inverted cutout tiles.
 */
export function buildRansomGlyphs(
  label: string,
  options?: { boxEvery?: number; maxBoxes?: number }
): RansomGlyphStyle[] {
  const boxEvery = options?.boxEvery ?? 4;
  const maxBoxes = options?.maxBoxes ?? 2;
  const chars = [...label];
  let boxedCount = 0;
  let letterIdx = 0;

  return chars.map((char, idx) => {
    if (char === ' ') {
      return {
        char,
        isSpace: true,
        rotateDeg: 0,
        offsetY: 0,
        scale: 1,
        variant: 'plain',
      };
    }

    const h = hashSeed(`${label}:${idx}:${char}`);
    const rotateDeg = ((h % 11) - 5) * 1.1; // -5.5deg .. +5.5deg
    const offsetY = ((h >> 4) % 5) - 2; // -2px .. +2px
    const scale = 0.96 + ((h >> 8) % 9) * 0.015; // 0.96 .. 1.08

    let variant: RansomGlyphStyle['variant'] = 'plain';
    const isFirstChar = letterIdx === 0;
    const hitRhythm = boxEvery > 0 && letterIdx > 0 && letterIdx % boxEvery === 0;

    if (boxedCount < maxBoxes && (isFirstChar || hitRhythm)) {
      const mod = (h >> 12) % 3;
      variant = isFirstChar ? 'box-red' : mod === 0 ? 'box-dark' : 'box-light';
      boxedCount += 1;
    }

    letterIdx += 1;

    return {
      char,
      isSpace: false,
      rotateDeg: Math.round(rotateDeg * 10) / 10,
      offsetY,
      scale: Math.round(scale * 100) / 100,
      variant,
    };
  });
}

/**
 * Wraps keyboard menu focus cleanly inside [0, total - 1].
 */
export function wrapMenuIndex(
  current: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return -1;
  const normalized = ((current % total) + total) % total;
  return (((normalized + delta) % total) + total) % total;
}

export function loadP5SfxEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(P5_SFX_STORAGE_KEY) !== '0';
  } catch {
    return true;
  }
}

export function saveP5SfxEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(P5_SFX_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

export function loadP5FxEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(P5_FX_STORAGE_KEY) !== '0';
  } catch {
    return true;
  }
}

export function saveP5FxEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(P5_FX_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}
