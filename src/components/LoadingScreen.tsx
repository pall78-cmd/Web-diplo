import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GUIDE_IMAGES } from '../data/guideMedia';
import { computeIntroVideoLayout, type IntroVideoLayout } from '../utils/guideLogic';

interface LoadingScreenProps {
  onDone: () => void;
  replayToken?: number;
  fromUserGesture?: boolean;
}

type LoadingPhase = 'waiting' | 'playing';

// Mastered 1080p MP4: vivid glowing red PDI-P sun preserved inside the solar flare + lifted radiant sun audio (-11.8 LUFS, +faststart)
const INTRO_VIDEO_SRC = '/assets/loading-state-pdip-intro.mp4';
// Deliberate pause AFTER the website & video finish loading so initial paint settles cleanly before frame 0
const READY_SETTLE_DELAY_MS = 1100;
const REPLAY_SETTLE_DELAY_MS = 260;
const READY_TIMEOUT_MS = 5500;
// Extra hold after the 7s video ends so the luminous sun blink lingers before dissolving into the site
const END_GLOW_HOLD_MS = 950;
const FADE_OUT_MS = 720;
const FALLBACK_MAX_PLAY_MS = 11500;
const TARGET_INTRO_VOLUME = 1.0;

function waitForWindowLoad(): Promise<void> {
  if (typeof document === 'undefined' || document.readyState === 'complete') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    window.addEventListener('load', () => resolve(), { once: true });
  });
}

function waitForFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return Promise.resolve();
  }
  return document.fonts.ready.then(() => undefined).catch(() => undefined);
}

function preloadLogoAsset(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => resolve()).catch(() => resolve());
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

function waitForVideoReady(video: HTMLVideoElement | null): Promise<void> {
  if (!video) return Promise.resolve();
  if (video.readyState >= 3) return Promise.resolve();

  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      video.removeEventListener('canplay', done);
      video.removeEventListener('canplaythrough', done);
      video.removeEventListener('loadeddata', done);
      video.removeEventListener('error', done);
      resolve();
    };
    video.addEventListener('canplay', done, { once: true });
    video.addEventListener('canplaythrough', done, { once: true });
    video.addEventListener('loadeddata', done, { once: true });
    video.addEventListener('error', done, { once: true });
    try {
      video.load();
    } catch {
      done();
    }
  });
}

function measureViewportLayout(): IntroVideoLayout {
  if (typeof window === 'undefined') {
    return { width: 1280, height: 720, needsEdgeFade: false };
  }
  const vw = window.visualViewport?.width || window.innerWidth;
  const vh = window.visualViewport?.height || window.innerHeight;
  return computeIntroVideoLayout(vw, vh);
}

/**
 * Unskippable, always-on-audio 1080p MP4 intro for Partai Demokrasi Indonesia-Pusat (PDI-P).
 *
 * Pacing sequence:
 * 1. Holds a clean dark screen with a slow golden breathing dot while waiting for `window.load`,
 *    `document.fonts.ready`, crest logo decode, and video buffer (`readyState >= 3`).
 * 2. Adds a deliberate 1.1s settle pause once loaded so the user never enters mid-jank.
 * 3. Plays the full mastered 1080p video (-11.8 LUFS, crisp red PDI-P sun inside the flare)
 *    with a long, gentle radiant sun blink/pulse synced at t >= 3.4s.
 * 4. Lingers on the glowing final crest for ~0.95s before a smooth 0.72s crossfade into the guide.
 */
export function LoadingScreen({
  onDone,
  replayToken = 0,
  fromUserGesture = false,
}: LoadingScreenProps) {
  const [phase, setPhase] = useState<LoadingPhase>('waiting');
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [sunPulseActive, setSunPulseActive] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [videoLayout, setVideoLayout] = useState<IntroVideoLayout>(measureViewportLayout);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const doneRef = useRef(false);
  const holdStartedRef = useRef(false);
  const fadeStartedRef = useRef(false);
  const holdTimerRef = useRef(0);
  const finishTimerRef = useRef(0);
  const volumeRafRef = useRef(0);

  // Keep video framing responsive across rotations, split-screen, and mobile toolbar resize
  useLayoutEffect(() => {
    const syncLayout = () => setVideoLayout(measureViewportLayout());
    syncLayout();
    window.addEventListener('resize', syncLayout, { passive: true });
    window.addEventListener('orientationchange', syncLayout, { passive: true });
    window.visualViewport?.addEventListener('resize', syncLayout);
    return () => {
      window.removeEventListener('resize', syncLayout);
      window.removeEventListener('orientationchange', syncLayout);
      window.visualViewport?.removeEventListener('resize', syncLayout);
    };
  }, []);

  const clearTimers = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = 0;
    }
    if (finishTimerRef.current) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = 0;
    }
    if (volumeRafRef.current) {
      window.cancelAnimationFrame(volumeRafRef.current);
      volumeRafRef.current = 0;
    }
  };

  const rampVideoVolume = (from: number, to: number, durationMs: number) => {
    if (volumeRafRef.current) {
      window.cancelAnimationFrame(volumeRafRef.current);
      volumeRafRef.current = 0;
    }
    const video = videoRef.current;
    if (!video || durationMs <= 0) return;

    const start = performance.now();
    const tick = (now: number) => {
      const v = videoRef.current;
      if (!v) return;
      const t = Math.min(1, (now - start) / durationMs);
      const nextVol = Math.max(0, Math.min(1, from + (to - from) * t));
      try {
        v.volume = nextVol;
      } catch {
        // Ignore on devices with read-only volume (iOS Safari)
      }
      if (t < 1) {
        volumeRafRef.current = window.requestAnimationFrame(tick);
      } else {
        volumeRafRef.current = 0;
      }
    };
    volumeRafRef.current = window.requestAnimationFrame(tick);
  };

  const triggerFadeAndFinish = (fadeMs = FADE_OUT_MS) => {
    if (doneRef.current || fadeStartedRef.current) return;
    fadeStartedRef.current = true;
    setFadingOut(true);
    const vid = videoRef.current;
    if (vid && !vid.muted && !vid.paused) {
      rampVideoVolume(vid.volume, 0, Math.min(fadeMs, 480));
    }
    finishTimerRef.current = window.setTimeout(() => {
      if (doneRef.current) return;
      doneRef.current = true;
      clearTimers();
      if (vid) {
        vid.pause();
      }
      onDone();
    }, fadeMs);
  };

  const startEndHoldThenFade = (holdMs = END_GLOW_HOLD_MS) => {
    if (doneRef.current || holdStartedRef.current || fadeStartedRef.current) return;
    holdStartedRef.current = true;
    holdTimerRef.current = window.setTimeout(() => {
      triggerFadeAndFinish(FADE_OUT_MS);
    }, holdMs);
  };

  // Phase 1: Wait for the website & video buffer to finish loading, then hold a clear settle pause.
  useEffect(() => {
    let cancelled = false;
    let settleTimer = 0;

    clearTimers();
    doneRef.current = false;
    holdStartedRef.current = false;
    fadeStartedRef.current = false;
    setPhase('waiting');
    setSunPulseActive(false);
    setFadingOut(false);

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    setPrefersReduced(Boolean(reduced));

    const skipPageWait = replayToken > 0 || fromUserGesture;

    const readinessPromises: Promise<unknown>[] = [
      preloadLogoAsset(GUIDE_IMAGES.pdipLogo.src),
    ];
    if (!skipPageWait) {
      readinessPromises.push(waitForWindowLoad(), waitForFonts());
    }
    if (!reduced) {
      readinessPromises.push(waitForVideoReady(videoRef.current));
    }

    const timeoutCap = new Promise<void>((resolve) => {
      window.setTimeout(resolve, skipPageWait ? 2200 : READY_TIMEOUT_MS);
    });

    Promise.race([Promise.all(readinessPromises), timeoutCap]).then(() => {
      if (cancelled) return;
      const delayMs = skipPageWait ? REPLAY_SETTLE_DELAY_MS : READY_SETTLE_DELAY_MS;
      settleTimer = window.setTimeout(() => {
        if (cancelled) return;
        setPhase('playing');
      }, delayMs);
    });

    return () => {
      cancelled = true;
      if (settleTimer) window.clearTimeout(settleTimer);
    };
  }, [replayToken, fromUserGesture]);

  // Phase 2: Play the mastered 1080p MP4 intro with balanced always-on audio once settled.
  useEffect(() => {
    if (phase !== 'playing') return;

    if (prefersReduced) {
      const fadeT = window.setTimeout(() => setFadingOut(true), 1600);
      const endT = window.setTimeout(() => {
        if (!doneRef.current) {
          doneRef.current = true;
          onDone();
        }
      }, 2250);
      return () => {
        window.clearTimeout(fadeT);
        window.clearTimeout(endT);
      };
    }

    const video = videoRef.current;
    if (!video) {
      triggerFadeAndFinish(300);
      return;
    }

    let cancelled = false;
    let fallbackTimer = 0;

    // Silent unlock if cold-load autoplay policy held audio muted
    const unlockAudioOnGesture = () => {
      const v = videoRef.current;
      if (!v || cancelled) return;
      if (v.muted) {
        v.muted = false;
        try {
          v.volume = 0;
        } catch {
          // Ignore on iOS Safari
        }
        rampVideoVolume(0, TARGET_INTRO_VOLUME, 180);
      }
      if (v.paused && !doneRef.current && !holdStartedRef.current && !fadeStartedRef.current) {
        v.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlockAudioOnGesture, { passive: true });
    window.addEventListener('touchstart', unlockAudioOnGesture, { passive: true });
    window.addEventListener('keydown', unlockAudioOnGesture, { passive: true });

    const onTimeUpdate = () => {
      if (video.currentTime >= 3.4) {
        setSunPulseActive(true);
      }
    };

    const onEnded = () => {
      startEndHoldThenFade(END_GLOW_HOLD_MS);
    };

    const onError = () => {
      triggerFadeAndFinish(300);
    };

    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('ended', onEnded);
    video.addEventListener('error', onError);

    fallbackTimer = window.setTimeout(() => {
      triggerFadeAndFinish(FADE_OUT_MS);
    }, FALLBACK_MAX_PLAY_MS);

    try {
      video.currentTime = 0;
    } catch {
      // Ignore if metadata not seekable yet
    }
    video.muted = false;
    try {
      video.volume = TARGET_INTRO_VOLUME;
    } catch {
      // Ignore on iOS Safari
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (cancelled || doneRef.current) return;
        video.muted = true;
        video.play().catch(() => {
          if (!cancelled) triggerFadeAndFinish(300);
        });
      });
    }

    return () => {
      cancelled = true;
      clearTimers();
      window.removeEventListener('pointerdown', unlockAudioOnGesture);
      window.removeEventListener('touchstart', unlockAudioOnGesture);
      window.removeEventListener('keydown', unlockAudioOnGesture);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('error', onError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, prefersReduced, replayToken]);

  return (
    <div
      key={replayToken}
      id="pdipLoadingScreen"
      data-phase={phase}
      role="status"
      aria-live="polite"
      aria-label="Intro Partai Demokrasi Indonesia-Pusat (PDI-P) — Diplomacia Indonesia"
      className={`fixed inset-0 h-[100dvh] w-full z-[100] flex items-center justify-center overflow-hidden bg-black text-center select-none transition-opacity duration-700 ease-out ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Calm slow-blinking dot held during website load + 1.1s settle pause before frame 0 */}
      {phase === 'waiting' && (
        <div
          id="pdipWaitDot"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#e8c16c] shadow-[0_0_20px_rgba(232,193,108,0.8)] animate-[pulse_2.8s_ease-in-out_infinite]" />
        </div>
      )}

      {/* Adaptive safe-zone 1080p MP4 framing that stays bold & uncropped across all gadgets */}
      {!prefersReduced && (
        <div
          style={{
            width: `${videoLayout.width}px`,
            height: `${videoLayout.height}px`,
          }}
          className="relative shrink-0 pointer-events-none"
        >
          <video
            ref={videoRef}
            id="pdipIntroVideo"
            src={INTRO_VIDEO_SRC}
            playsInline
            preload="auto"
            aria-hidden="true"
            className={`h-full w-full bg-black transition-opacity duration-300 ${
              phase === 'playing' ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {/* Slow radiant breathing pulse centered on the glowing sun once ignited (t >= 3.4s) */}
          {phase === 'playing' && sunPulseActive && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[31.8%] h-[36%] w-[26%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,214,120,0.22)_0%,rgba(240,72,54,0.14)_45%,transparent_72%)] mix-blend-screen animate-[pulse_3s_ease-in-out_infinite]"
            />
          )}
          {videoLayout.needsEdgeFade && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-black via-black/55 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-black via-black/55 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[14%] bg-gradient-to-r from-black via-black/45 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-[14%] bg-gradient-to-l from-black via-black/45 to-transparent"
              />
            </>
          )}
        </div>
      )}

      {/* Reduced-motion fallback full logo */}
      {phase === 'playing' && prefersReduced && (
        <div className="relative z-10 flex flex-col items-center gap-4 px-6">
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
              &ldquo;Vox Populi, Vox Dei&rdquo;
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
