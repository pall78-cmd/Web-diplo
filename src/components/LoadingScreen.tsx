import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { GUIDE_IMAGES } from '../data/guideMedia';
import { playPdipIntroStinger, type IntroAudioHandle } from '../utils/introAudio';

interface LoadingScreenProps {
  onDone: () => void;
  replayToken?: number;
  fromUserGesture?: boolean;
}

interface Particle {
  active: boolean;
  kind: 0 | 1; // 0 = flame, 1 = ember
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  seed: number;
}

interface SamplePoint {
  nx: number; // 0..1 normalized inside logo box
  ny: number; // 0..1 normalized inside logo box
}

const MAX_PARTICLES = 84;
const BUCKETS = 44;
const FORGE_MS = 1480;
const SUN_IGNITE_MS = 1280;
const FADE_START_MS = 3080;
const TOTAL_MS = 3680;

// Measured directly from src/assets/images/pdip_logo_transparent.png (601x567)
// so the solar core & rays lock dead-center inside the hollow sun circle.
const SUN_CENTER_NX = 0.4991;
const SUN_CENTER_NY = 0.2482;
const SUN_HOLE_RNORM = 0.098;

function easeOutCubic(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return 1 - (1 - x) * (1 - x) * (1 - x);
}

function easeInOutQuad(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function createTeardropSprite(stops: Array<[number, string]>): HTMLCanvasElement {
  const w = 48;
  const h = 76;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');
  if (ctx) {
    ctx.save();
    ctx.translate(w / 2, h * 0.62);
    ctx.scale(1, 1.48);
    const g = ctx.createRadialGradient(0, 0, 1, 0, -2, w * 0.46);
    for (const [offset, color] of stops) g.addColorStop(offset, color);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  return off;
}

function createGlowHalo(size: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (ctx) {
    const r = size / 2;
    const g = ctx.createRadialGradient(r, r, r * 0.08, r, r, r);
    g.addColorStop(0, 'rgba(255, 130, 38, 0.34)');
    g.addColorStop(0.38, 'rgba(194, 29, 43, 0.24)');
    g.addColorStop(0.72, 'rgba(110, 14, 22, 0.08)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return off;
}

function createEmberSprite(): HTMLCanvasElement {
  const size = 20;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (ctx) {
    const r = size / 2;
    const g = ctx.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255, 250, 214, 1)');
    g.addColorStop(0.4, 'rgba(255, 168, 52, 0.92)');
    g.addColorStop(0.75, 'rgba(232, 68, 22, 0.35)');
    g.addColorStop(1, 'rgba(232, 68, 22, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(r, r, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return off;
}

/**
 * Blazing solar core drawn at the exact center of the PDI-P sun emblem.
 * Pre-baked once into a 256px canvas (~260 KB) for zero per-frame gradient cost.
 */
function createSunCoreSprite(size: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (ctx) {
    const r = size / 2;
    const g = ctx.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255, 255, 248, 1)');
    g.addColorStop(0.14, 'rgba(255, 244, 198, 0.98)');
    g.addColorStop(0.28, 'rgba(255, 212, 102, 0.85)');
    g.addColorStop(0.48, 'rgba(255, 146, 38, 0.38)');
    g.addColorStop(0.72, 'rgba(220, 62, 26, 0.12)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return off;
}

/**
 * Majestic 16-beam feathered radial god rays (8 long royal shafts + 8 softer harmonic beams).
 * Pre-baked once at 384px (~590 KB); rotated smoothly at 60fps via a single drawImage blit.
 */
function createSunRaysSprite(size: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (ctx) {
    const r = size / 2;
    ctx.save();
    ctx.translate(r, r);

    // Subtle soft base solar veil so rays blend smoothly near the sun ring
    const base = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.62);
    base.addColorStop(0, 'rgba(255, 232, 152, 0.32)');
    base.addColorStop(0.42, 'rgba(255, 168, 62, 0.14)');
    base.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
    ctx.fill();

    const totalRays = 16;
    for (let i = 0; i < totalRays; i++) {
      const isMajor = i % 2 === 0;
      const angle = (i / totalRays) * Math.PI * 2;
      const rayLen = r * (isMajor ? 0.96 : 0.72);
      const halfSpread = isMajor ? 0.105 : 0.068;

      ctx.save();
      ctx.rotate(angle);
      const rg = ctx.createLinearGradient(0, 0, rayLen, 0);
      if (isMajor) {
        rg.addColorStop(0, 'rgba(255, 248, 214, 0.56)');
        rg.addColorStop(0.24, 'rgba(255, 210, 108, 0.34)');
        rg.addColorStop(0.58, 'rgba(244, 130, 38, 0.11)');
        rg.addColorStop(1, 'rgba(244, 130, 38, 0)');
      } else {
        rg.addColorStop(0, 'rgba(255, 236, 178, 0.34)');
        rg.addColorStop(0.32, 'rgba(255, 178, 72, 0.16)');
        rg.addColorStop(1, 'rgba(255, 140, 38, 0)');
      }
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.025);
      ctx.lineTo(rayLen, -Math.sin(halfSpread) * rayLen);
      ctx.lineTo(rayLen, Math.sin(halfSpread) * rayLen);
      ctx.lineTo(0, r * 0.025);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }
  return off;
}

/**
 * Delicate expanding golden solar shockwave ring fired once as the sun ignites.
 */
function createSunRingSprite(size: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (ctx) {
    const r = size / 2;
    const g = ctx.createRadialGradient(r, r, r * 0.72, r, r, r);
    g.addColorStop(0, 'rgba(255, 224, 128, 0)');
    g.addColorStop(0.45, 'rgba(255, 220, 124, 0.22)');
    g.addColorStop(0.68, 'rgba(255, 246, 206, 0.72)');
    g.addColorStop(0.84, 'rgba(255, 166, 56, 0.28)');
    g.addColorStop(1, 'rgba(255, 140, 36, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return off;
}

/**
 * Pre-baked horizontal anamorphic cinema lens flare streak (zero per-frame gradient churn).
 */
function createAnamorphicFlareSprite(width: number, height: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  if (ctx) {
    const cx = width / 2;
    const cy = height / 2;

    // Wide soft amber horizontal glow
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, height / width);
    const soft = ctx.createRadialGradient(0, 0, 2, 0, 0, cx);
    soft.addColorStop(0, 'rgba(255, 244, 198, 0.85)');
    soft.addColorStop(0.28, 'rgba(255, 206, 98, 0.45)');
    soft.addColorStop(0.7, 'rgba(232, 112, 34, 0.12)');
    soft.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = soft;
    ctx.beginPath();
    ctx.arc(0, 0, cx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Razor-crisp bright ivory core streak
    const streak = ctx.createLinearGradient(0, cy, width, cy);
    streak.addColorStop(0, 'rgba(255, 224, 128, 0)');
    streak.addColorStop(0.32, 'rgba(255, 232, 152, 0.25)');
    streak.addColorStop(0.5, 'rgba(255, 255, 242, 0.98)');
    streak.addColorStop(0.68, 'rgba(255, 232, 152, 0.25)');
    streak.addColorStop(1, 'rgba(255, 224, 128, 0)');
    ctx.fillStyle = streak;
    ctx.fillRect(0, cy - 1.25, width, 2.5);
  }
  return off;
}

/**
 * Samples opaque logo pixels and groups them into diagonal sweep buckets
 * from bottom-left (0) to top-right (BUCKETS - 1) so fire literally forms
 * the real PDI-P phoenix silhouette instead of crossing over empty space.
 */
function buildDiagonalBuckets(img: HTMLImageElement): SamplePoint[][] {
  const gw = 88;
  const gh = Math.max(48, Math.round((img.naturalHeight / img.naturalWidth) * gw));
  const off = document.createElement('canvas');
  off.width = gw;
  off.height = gh;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  const buckets: SamplePoint[][] = Array.from({ length: BUCKETS }, () => []);
  if (!ctx) return buckets;

  ctx.drawImage(img, 0, 0, gw, gh);
  const data = ctx.getImageData(0, 0, gw, gh).data;

  for (let y = 0; y < gh; y += 2) {
    for (let x = 0; x < gw; x += 2) {
      const a = data[(y * gw + x) * 4 + 3];
      if (a < 130) continue;
      const nx = x / (gw - 1);
      const ny = y / (gh - 1);
      // 0.0 = bottom-left outer wingtip, 1.0 = top-right wingtip & sun top
      const diag = Math.min(0.999, Math.max(0, nx * 0.64 + (1 - ny) * 0.36));
      const idx = Math.floor(diag * BUCKETS);
      buckets[idx].push({ nx, ny });
    }
  }
  return buckets;
}

/**
 * High-performance single-canvas fire-forged full logo intro for
 * Partai Demokrasi Indonesia-Pusat (PDI-P).
 *
 * Optimizations:
 * - Zero animated CSS filters, blurs, clip-paths, or multi-node ribbons.
 * - DPR capped at 1.5 for crisp visuals and zero lag on mobile/laptop.
 * - Fixed particle ring buffer (no GC allocation or Array.splice).
 * - Pre-baked flame/ember/halo sprites drawn via single drawImage blits.
 * - Fire comet enters from the bottom-left side and sweeps diagonally across
 *   real sampled logo silhouette pixels to forge the full transparent crest.
 */
export function LoadingScreen({
  onDone,
  replayToken = 0,
  fromUserGesture = false,
}: LoadingScreenProps) {
  const [runId, setRunId] = useState(0);
  const [unlockedByClick, setUnlockedByClick] = useState(fromUserGesture);
  const [audioStatus, setAudioStatus] = useState<'pending' | 'playing' | 'blocked'>('pending');
  const [muted, setMuted] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [wordmarkVisible, setWordmarkVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<IntroAudioHandle | null>(null);
  const doneRef = useRef(false);

  const finishNow = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    audioRef.current?.stop();
    audioRef.current = null;
    onDone();
  };

  useEffect(() => {
    doneRef.current = false;
    setFadingOut(false);
    setWordmarkVisible(false);

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    setPrefersReduced(Boolean(reduced));

    if (reduced) {
      setWordmarkVisible(true);
      const fadeT = window.setTimeout(() => setFadingOut(true), 420);
      const endT = window.setTimeout(finishNow, 720);
      return () => {
        window.clearTimeout(fadeT);
        window.clearTimeout(endT);
      };
    }

    audioRef.current?.stop();
    audioRef.current = playPdipIntroStinger({
      muted,
      fromUserGesture: fromUserGesture || unlockedByClick,
      onStatus: (status) => setAudioStatus(status),
    });

    const wordTimer = window.setTimeout(() => setWordmarkVisible(true), 920);
    const fadeTimer = window.setTimeout(() => setFadingOut(true), FADE_START_MS);
    const endTimer = window.setTimeout(finishNow, TOTAL_MS);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !ctx) {
      return () => {
        window.clearTimeout(wordTimer);
        window.clearTimeout(fadeTimer);
        window.clearTimeout(endTimer);
        audioRef.current?.stop();
        audioRef.current = null;
      };
    }

    // Pre-bake sprites once (zero per-frame gradient allocations)
    const hotSprite = createTeardropSprite([
      [0, 'rgba(255, 248, 210, 0.96)'],
      [0.32, 'rgba(255, 168, 42, 0.86)'],
      [0.68, 'rgba(224, 48, 28, 0.45)'],
      [1, 'rgba(110, 8, 12, 0)'],
    ]);
    const coolSprite = createTeardropSprite([
      [0, 'rgba(255, 128, 26, 0.9)'],
      [0.44, 'rgba(198, 26, 30, 0.54)'],
      [1, 'rgba(84, 6, 12, 0)'],
    ]);
    const glowHalo = createGlowHalo(256);
    const emberSprite = createEmberSprite();
    const sunCoreSprite = createSunCoreSprite(256);
    const sunRaysSprite = createSunRaysSprite(384);
    const sunRingSprite = createSunRingSprite(256);
    const flareSprite = createAnamorphicFlareSprite(512, 56);

    // Fixed ring buffer pool — zero GC churn
    const pool: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      kind: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 16,
      life: 0,
      maxLife: 0.5,
      seed: 0,
    }));
    let cursor = 0;

    const emit = (
      kind: 0 | 1,
      x: number,
      y: number,
      vx: number,
      vy: number,
      size: number,
      maxLife: number
    ) => {
      const p = pool[cursor];
      cursor = (cursor + 1) % MAX_PARTICLES;
      p.active = true;
      p.kind = kind;
      p.x = x;
      p.y = y;
      p.vx = vx;
      p.vy = vy;
      p.size = size;
      p.life = 0;
      p.maxLife = maxLife;
      p.seed = Math.random() * Math.PI * 2;
    };

    // Layout metrics kept updated on resize
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let logoW = 220;
    let logoH = 208;
    let logoX = 0;
    let logoY = 0;

    // Reusable offscreen buffers for crisp diagonal fire reveal
    const logoOff = document.createElement('canvas');
    const logoCtx = logoOff.getContext('2d');
    const maskOff = document.createElement('canvas');
    const maskCtx = maskOff.getContext('2d');

    let ready = false;
    let buckets: SamplePoint[][] = [];
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const syncSize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const maxDim = Math.min(vw * 0.58, vh * 0.34, 240);
      const ratio = img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 567 / 601;
      logoW = Math.max(152, Math.round(maxDim));
      logoH = Math.round(logoW * ratio);
      logoX = Math.round((vw - logoW) / 2);
      // Place emblem above the centered wordmark lockup
      logoY = Math.round(vh * 0.42 - logoH / 2);

      logoOff.width = logoW;
      logoOff.height = logoH;
      maskOff.width = logoW;
      maskOff.height = logoH;
      if (ready && logoCtx) {
        logoCtx.clearRect(0, 0, logoW, logoH);
        logoCtx.drawImage(img, 0, 0, logoW, logoH);
      }

      if (wordmarkRef.current) {
        wordmarkRef.current.style.top = `${Math.round(logoY + logoH + Math.max(16, Math.min(28, vh * 0.03)))}px`;
      }
    };

    img.onload = () => {
      ready = true;
      buckets = buildDiagonalBuckets(img);
      syncSize();
    };
    img.src = GUIDE_IMAGES.pdipLogo.src;

    syncSize();
    window.addEventListener('resize', syncSize);

    let rafId = 0;
    const startTime = performance.now();
    let lastTime = startTime;
    let lastBucketSpawned = -1;
    let sunBurstDone = false;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = now - startTime;

      ctx.clearRect(0, 0, vw, vh);

      const cx = vw * 0.5;
      const cy = logoY + logoH * 0.5;
      const sunX = logoX + logoW * SUN_CENTER_NX;
      const sunY = logoY + logoH * SUN_CENTER_NY;
      const sunInnerRadius = logoW * SUN_HOLE_RNORM;

      // Normalized progress of bottom-left → top-right diagonal fire sweep
      const sweepT = Math.min(1, elapsed / FORGE_MS);
      const sweepProgress = easeInOutQuad(sweepT);

      // Sun ignition envelope: gentle warm awakening -> bright radiant sunrise climax
      const preSunWake = Math.min(1, elapsed / SUN_IGNITE_MS) * 0.22;
      const sunRawT = Math.max(0, (elapsed - SUN_IGNITE_MS) / 560);
      const sunIgnite = sunRawT > 0 ? easeOutCubic(Math.min(1, sunRawT)) : 0;
      const sunSurge =
        elapsed >= SUN_IGNITE_MS
          ? Math.exp(-Math.pow((elapsed - (SUN_IGNITE_MS + 240)) / 420, 2))
          : 0;
      const sunBreath = 1 + Math.sin((elapsed - SUN_IGNITE_MS) * 0.0042) * 0.055;
      const sunPower = Math.min(1.2, preSunWake + sunIgnite * 0.92 + sunSurge * 0.34);

      // Fire one crisp radial burst of golden sparks straight from the sun ring at ignition peak
      if (ready && !sunBurstDone && elapsed >= SUN_IGNITE_MS + 110) {
        sunBurstDone = true;
        const burstCount = 16;
        for (let k = 0; k < burstCount; k++) {
          const ang = (k / burstCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
          const speed = 78 + Math.random() * 92;
          emit(
            1,
            sunX + Math.cos(ang) * sunInnerRadius * 0.9,
            sunY + Math.sin(ang) * sunInnerRadius * 0.9,
            Math.cos(ang) * speed,
            Math.sin(ang) * speed - 18,
            1.8 + Math.random() * 1.9,
            0.7 + Math.random() * 0.45
          );
        }
      }

      // 1) Soft warm static glow halo behind the logo (single drawImage)
      const haloIntensity =
        elapsed < FORGE_MS
          ? 0.25 + sweepProgress * 0.65
          : Math.max(0.62, 0.92 - (elapsed - FORGE_MS) / 3600);
      const haloSize = Math.max(logoW, logoH) * 2.05;
      ctx.globalAlpha = haloIntensity;
      ctx.drawImage(glowHalo, cx - haloSize / 2, cy - haloSize / 2, haloSize, haloSize);
      ctx.globalAlpha = 1;

      // 1b) Majestic counter-rotating golden sun god-rays behind the emblem (pure additive sprite blits)
      if (sunPower > 0.04) {
        const outerRaySpan = Math.max(logoW * 2.55, Math.min(vw, vh) * 0.88) * (0.58 + sunIgnite * 0.5 + sunSurge * 0.14);
        const innerRaySpan = outerRaySpan * 0.72;
        const rotA = elapsed * 0.00014;
        const rotB = -elapsed * 0.000085 + 0.2;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Primary regal sun rays
        ctx.globalAlpha = Math.min(0.88, sunPower * 0.66);
        ctx.translate(sunX, sunY);
        ctx.rotate(rotA);
        ctx.drawImage(
          sunRaysSprite,
          -outerRaySpan / 2,
          -outerRaySpan / 2,
          outerRaySpan,
          outerRaySpan
        );

        // Counter-rotating inner harmonic rays for rich volumetric depth
        ctx.rotate(rotB - rotA);
        ctx.globalAlpha = Math.min(0.7, sunPower * 0.42);
        ctx.drawImage(
          sunRaysSprite,
          -innerRaySpan / 2,
          -innerRaySpan / 2,
          innerRaySpan,
          innerRaySpan
        );
        ctx.restore();
      }

      // 1c) Expanding golden sunrise shockwave ring at sun ignition
      if (elapsed >= SUN_IGNITE_MS && elapsed < SUN_IGNITE_MS + 1150) {
        const rt = easeOutCubic((elapsed - SUN_IGNITE_MS) / 1150);
        const ringSize = sunInnerRadius * 2.1 + rt * Math.max(logoW * 2.2, 340);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = (1 - rt) * 0.72;
        ctx.drawImage(sunRingSprite, sunX - ringSize / 2, sunY - ringSize / 2, ringSize, ringSize);
        ctx.restore();
      }

      // 2) Draw diagonal incoming fire comet from lower-left edge right into the left wingtip (0..360ms)
      if (elapsed < 420) {
        const entryT = easeOutCubic(elapsed / 360);
        const startX = Math.max(12, logoX - vw * 0.16);
        const startY = Math.min(vh - 20, logoY + logoH + vh * 0.14);
        const targetX = logoX + logoW * 0.12;
        const targetY = logoY + logoH * 0.84;
        const px = startX + (targetX - startX) * entryT;
        const py = startY + (targetY - startY) * entryT;
        for (let k = 0; k < 2; k++) {
          emit(
            0,
            px + (Math.random() - 0.5) * 14,
            py + (Math.random() - 0.5) * 14,
            26 + Math.random() * 44,
            -(55 + Math.random() * 75),
            18 + Math.random() * 14,
            0.36 + Math.random() * 0.2
          );
          emit(
            1,
            px + (Math.random() - 0.5) * 18,
            py + (Math.random() - 0.5) * 18,
            40 + Math.random() * 70,
            -(95 + Math.random() * 110),
            2 + Math.random() * 2,
            0.48 + Math.random() * 0.35
          );
        }
      }

      // 3) Spawn fire & sparks directly along the real logo pixels being forged (bottom-left → top-right)
      if (ready && elapsed < FORGE_MS + 120 && buckets.length > 0) {
        const currentBucket = Math.min(BUCKETS - 1, Math.floor(sweepProgress * BUCKETS));
        const fromBucket = Math.max(0, lastBucketSpawned + 1);
        for (let b = fromBucket; b <= currentBucket; b++) {
          const pts = buckets[b];
          if (pts.length === 0) continue;
          const samples = b === currentBucket ? 3 : Math.min(2, pts.length);
          for (let s = 0; s < samples; s++) {
            const pt = pts[Math.floor(Math.random() * pts.length)];
            const px = logoX + pt.nx * logoW;
            const py = logoY + pt.ny * logoH;
            emit(
              0,
              px + (Math.random() - 0.5) * 8,
              py + (Math.random() - 0.5) * 8,
              18 + (Math.random() - 0.35) * 40,
              -(72 + Math.random() * 98),
              16 + Math.random() * 15,
              0.38 + Math.random() * 0.28
            );
            if (Math.random() < 0.72) {
              emit(
                1,
                px + (Math.random() - 0.5) * 10,
                py + (Math.random() - 0.5) * 10,
                28 + (Math.random() - 0.3) * 68,
                -(100 + Math.random() * 135),
                1.4 + Math.random() * 2.1,
                0.55 + Math.random() * 0.45
              );
            }
          }
        }
        lastBucketSpawned = currentBucket;
      } else if (ready && elapsed >= FORGE_MS && elapsed < FADE_START_MS) {
        // Gentle living embers rising around the completed full logo
        if (Math.random() < 0.38) {
          const b = Math.floor(Math.random() * BUCKETS);
          const pts = buckets[b];
          if (pts && pts.length > 0) {
            const pt = pts[Math.floor(Math.random() * pts.length)];
            emit(
              1,
              logoX + pt.nx * logoW,
              logoY + pt.ny * logoH,
              (Math.random() - 0.5) * 28,
              -(55 + Math.random() * 80),
              1.1 + Math.random() * 1.6,
              0.65 + Math.random() * 0.45
            );
          }
        }
      }

      // 4) Draw pure transparent PNG logo revealed diagonally from bottom-left by a soft glowing fire edge
      let activeScale = 1;
      if (ready && maskCtx) {
        if (sweepT < 1) {
          maskCtx.globalCompositeOperation = 'source-over';
          maskCtx.clearRect(0, 0, logoW, logoH);
          maskCtx.drawImage(logoOff, 0, 0);

          // Soft feathered diagonal reveal (bottom-left → top-right)
          const edge = sweepProgress * 1.32 - 0.12;
          const feather = 0.22;
          const grad = maskCtx.createLinearGradient(0, logoH, logoW, 0);
          const solidStop = Math.max(0, Math.min(1, edge - feather));
          const fadeStop = Math.max(0, Math.min(1, edge + feather * 0.55));
          grad.addColorStop(0, 'rgba(255,255,255,1)');
          grad.addColorStop(solidStop, 'rgba(255,255,255,1)');
          grad.addColorStop(fadeStop, 'rgba(255,255,255,0)');
          grad.addColorStop(1, 'rgba(255,255,255,0)');

          maskCtx.globalCompositeOperation = 'destination-in';
          maskCtx.fillStyle = grad;
          maskCtx.fillRect(0, 0, logoW, logoH);

          // Molten white-gold → orange glow right along the advancing fire edge inside logo pixels only
          const rimGrad = maskCtx.createLinearGradient(0, logoH, logoW, 0);
          const rStart = Math.max(0, Math.min(1, edge - 0.24));
          const rPeak = Math.max(0, Math.min(1, edge - 0.04));
          const rEnd = Math.max(0, Math.min(1, edge + 0.12));
          rimGrad.addColorStop(0, 'rgba(255,180,52,0)');
          rimGrad.addColorStop(rStart, 'rgba(255,105,24,0)');
          rimGrad.addColorStop(rPeak, 'rgba(255,222,126,0.92)');
          rimGrad.addColorStop(rEnd, 'rgba(255,110,24,0)');
          rimGrad.addColorStop(1, 'rgba(255,110,24,0)');

          maskCtx.globalCompositeOperation = 'source-atop';
          maskCtx.fillStyle = rimGrad;
          maskCtx.fillRect(0, 0, logoW, logoH);
          maskCtx.globalCompositeOperation = 'source-over';

          ctx.drawImage(maskOff, logoX, logoY, logoW, logoH);
        } else {
          // Full completed crisp logo with stately arrival settle scale (no mask cost!)
          const postT = Math.min(1, (elapsed - FORGE_MS) / 1400);
          activeScale = 1 + Math.sin(postT * Math.PI * 0.5) * 0.04;
          const dw = logoW * activeScale;
          const dh = logoH * activeScale;
          ctx.drawImage(logoOff, cx - dw / 2, cy - dh / 2, dw, dh);
        }
      }

      // Compute scaled sun center so solar bloom stays pixel-locked during logo settle scale
      const scaledSunX = cx + (sunX - cx) * activeScale;
      const scaledSunY = cy + (sunY - cy) * activeScale;

      // 4b) Blazing radiant sun core shining cleanly from inside the sun disk & over its rim
      if (ready && sunPower > 0.04) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Wide warm golden solar aura wrapping the phoenix crown & sun flames
        const coronaSize = sunInnerRadius * 8.4 * sunBreath * (0.7 + sunIgnite * 0.4 + sunSurge * 0.25);
        ctx.globalAlpha = Math.min(0.92, sunPower * 0.64);
        ctx.drawImage(
          sunCoreSprite,
          scaledSunX - coronaSize / 2,
          scaledSunY - coronaSize / 2,
          coronaSize,
          coronaSize
        );

        // Tight brilliant ivory-gold core seated directly inside the hollow sun circle
        const diskSize = sunInnerRadius * 2.95 * sunBreath * (0.78 + sunIgnite * 0.34 + sunSurge * 0.28);
        ctx.globalAlpha = Math.min(1, 0.24 + sunIgnite * 0.78 + sunSurge * 0.24);
        ctx.drawImage(
          sunCoreSprite,
          scaledSunX - diskSize / 2,
          scaledSunY - diskSize / 2,
          diskSize,
          diskSize
        );

        // Pre-baked anamorphic cinema flare across the shining sun (peak burst + subtle steady glint)
        if (elapsed >= SUN_IGNITE_MS) {
          const flareW = logoW * (1.55 + sunIgnite * 0.6 + sunSurge * 0.85);
          const flareH = Math.max(26, logoH * (0.2 + sunSurge * 0.16));
          const flareAlpha = Math.min(0.95, 0.28 + sunSurge * 0.68);
          ctx.globalAlpha = flareAlpha;
          ctx.drawImage(
            flareSprite,
            scaledSunX - flareW / 2,
            scaledSunY - flareH / 2,
            flareW,
            flareH
          );
        }

        ctx.restore();
      }

      // 5) Render active fire & ember particles via single additive pass
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = pool[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        const t = p.life / p.maxLife;
        const sway = Math.sin(elapsed * 0.009 + p.seed + p.life * 7.5) * (p.kind === 0 ? 22 : 34);
        p.x += (p.vx + sway) * dt;
        p.y += p.vy * dt;

        if (p.kind === 0) {
          const fw = p.size * 1.25 * (1 - t * 0.5);
          const fh = p.size * 2.15 * (1 - t * 0.3);
          const alpha = (1 - t) * (t < 0.16 ? t / 0.16 : 1) * 0.72;
          ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
          const sprite = t < 0.32 ? hotSprite : coolSprite;
          ctx.drawImage(sprite, p.x - fw / 2, p.y - fh * 0.62, fw, fh);
        } else {
          ctx.globalAlpha = Math.max(0, Math.min(1, (1 - t) * 0.95));
          const es = p.size * 3.4 * (1 - t * 0.35);
          ctx.drawImage(emberSprite, p.x - es / 2, p.y - es / 2, es, es);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      if (elapsed < TOTAL_MS) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncSize);
      window.clearTimeout(wordTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(endTimer);
      audioRef.current?.stop();
      audioRef.current = null;
      // Release offscreen canvas backing stores immediately so retained RAM drops to ~0 MB
      const offscreens = [
        hotSprite,
        coolSprite,
        glowHalo,
        emberSprite,
        sunCoreSprite,
        sunRaysSprite,
        sunRingSprite,
        flareSprite,
        logoOff,
        maskOff,
      ];
      for (const c of offscreens) {
        c.width = 0;
        c.height = 0;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayToken, runId]);

  const handleRestartWithSound = () => {
    setUnlockedByClick(true);
    setMuted(false);
    setAudioStatus('playing');
    audioRef.current?.stop();
    setRunId((n) => n + 1);
  };

  const handleToggleMute = () => {
    if (muted || audioStatus === 'blocked') {
      handleRestartWithSound();
      return;
    }
    setMuted(true);
    audioRef.current?.stop();
  };

  return (
    <div
      key={`${replayToken}-${runId}`}
      id="pdipLoadingScreen"
      role="status"
      aria-live="polite"
      aria-label="Intro Partai Demokrasi Indonesia-Pusat (PDI-P) — Diplomacia Indonesia"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#070506] px-6 text-center select-none transition-opacity duration-500 ease-out ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Static low-cost theater vignette (no repaints) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(165,28,28,0.22)_0%,rgba(7,5,6,0.92)_56%,#050304_100%)]"
      />

      {/* Single GPU-friendly 60fps canvas rendering the bottom-left fire sweep & full transparent crest */}
      {!prefersReduced && (
        <canvas
          ref={canvasRef}
          data-testid="pdipFireCanvas"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}

      {/* Reduced-motion fallback full logo */}
      {prefersReduced && (
        <div className="relative z-10 flex flex-col items-center gap-4">
          <img
            src={GUIDE_IMAGES.pdipLogo.src}
            alt="Logo Partai Demokrasi Indonesia-Pusat (PDI-P)"
            className="h-44 w-44 object-contain"
          />
          <div className="space-y-1">
            <p className="font-serif text-2xl sm:text-3xl font-bold tracking-[0.2em] uppercase text-[#fff6ea]">
              PDI-P
            </p>
            <p className="font-serif text-sm sm:text-base font-semibold tracking-[0.06em] text-[#f2636e]">
              Partai Demokrasi Indonesia - Pusat
            </p>
            <p className="font-serif italic text-xs sm:text-sm text-[#e8d2ab] pt-0.5">
              &ldquo;Kebersamaan adalah kunci&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* Top-right Skip control */}
      <button
        id="skipIntroBtn"
        type="button"
        onClick={finishNow}
        aria-label="Lewati intro"
        className="absolute top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-20 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3.5 py-2 text-xs font-medium text-white/85 hover:border-white/45 hover:text-white transition-colors min-h-[40px]"
      >
        <span>Lewati</span>
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {/* Full Logo Typography Lockup locked mathematically beneath the canvas emblem */}
      {!prefersReduced && (
        <div
          ref={wordmarkRef}
          className={`pointer-events-none absolute inset-x-0 z-10 px-6 space-y-1.5 transition-all duration-700 ease-out ${
            wordmarkVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          <p className="font-serif text-2xl sm:text-3xl font-bold tracking-[0.22em] uppercase text-[#fff6ea]">
            PDI-P
          </p>
          <div
            aria-hidden="true"
            className={`mx-auto h-px bg-gradient-to-r from-transparent via-[#e8c16c]/80 to-transparent transition-all duration-1000 ease-out ${
              wordmarkVisible ? 'w-32 opacity-100' : 'w-0 opacity-0'
            }`}
          />
          <p className="font-serif text-sm sm:text-base font-semibold tracking-[0.06em] text-[#f2636e]">
            Partai Demokrasi Indonesia - Pusat
          </p>
          <p className="font-serif italic text-xs sm:text-sm text-[#e8d2ab] pt-0.5">
            &ldquo;Kebersamaan adalah kunci&rdquo;
          </p>
        </div>
      )}

      {/* Bottom Sound Control */}
      <div className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] inset-x-0 z-20 flex items-center justify-center px-4">
        {audioStatus === 'blocked' && !fromUserGesture ? (
          <button
            id="unlockSoundIntroBtn"
            type="button"
            onClick={handleRestartWithSound}
            className="inline-flex items-center gap-2 rounded-full border border-[#d8b25e]/55 bg-[#1b0c09]/90 px-4 py-2 text-xs font-semibold text-[#fff5e4] hover:border-[#d8b25e] hover:bg-[#2a120d] transition-colors min-h-[42px]"
          >
            <Volume2 className="h-4 w-4 text-[#ff9d57]" aria-hidden="true" />
            Putar Ulang dengan Suara
          </button>
        ) : (
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Aktifkan suara intro' : 'Bisukan suara intro'}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 text-[11px] font-medium text-white/75 hover:border-white/35 hover:text-white transition-colors min-h-[38px]"
          >
            {muted ? (
              <>
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                Suara Mati
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#ff9d57]" aria-hidden="true" />
                Audio Sinematik
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
