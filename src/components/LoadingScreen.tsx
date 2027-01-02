import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { PARTY_WHATSAPP_GROUP_URL, WHATSAPP_GROUP_URL } from '../data/guideData';
import { GUIDE_IMAGES } from '../data/guideMedia';
import { computeIntroVideoLayout, type IntroVideoLayout } from '../utils/guideLogic';

interface LoadingScreenProps {
  onDone: () => void;
  replayToken?: number;
  fromUserGesture?: boolean;
  onPhaseChange?: (phase: LoadingPhase) => void;
  onFadeStart?: () => void;
}

type LoadingPhase = 'waiting' | 'ready' | 'playing';

// Mastered 1080p MP4: vivid glowing red PDI-P sun preserved inside the solar flare + lifted radiant sun audio (-11.8 LUFS, +faststart)
const INTRO_VIDEO_SRC = '/assets/loading-state-pdip-intro.mp4';
const READY_TIMEOUT_MS = 5500;
const REPLAY_SETTLE_DELAY_MS = 80;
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
 * Welcome gate + full-audio 1080p MP4 intro for Partai Demokrasi Indonesia-Pusat (PDI-P).
 *
 * Pacing sequence:
 * 1. Holds a clean dark screen with a slow golden dot while waiting for `window.load`,
 *    `document.fonts.ready`, crest logo decode, and video buffer (`readyState >= 3`).
 * 2. On initial visit, presents a ceremonial welcome message for new members with a single
 *    "Masuk" button so clicking synchronously unlocks audio across Chrome, Safari, Edge & Firefox.
 * 3. Plays the full mastered 1080p video (-11.8 LUFS, crisp red PDI-P sun inside the flare,
 *    "Vox Populi, Vox Dei") with a gentle sun pulse synced at t >= 3.4s.
 * 4. Lingers on the glowing final crest for ~0.95s before a smooth 0.72s crossfade into the guide.
 */
export function LoadingScreen({
  onDone,
  replayToken = 0,
  fromUserGesture = false,
  onPhaseChange,
  onFadeStart,
}: LoadingScreenProps) {
  const [phase, setPhase] = useState<LoadingPhase>('waiting');
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [sunPulseActive, setSunPulseActive] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [videoLayout, setVideoLayout] = useState<IntroVideoLayout>(measureViewportLayout);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const welcomeGateRef = useRef<HTMLDivElement | null>(null);
  const gestureStartedRef = useRef(false);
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

  // Keep parent lifecycle synced so Persona 5 UI animations pause automatically during intro
  useLayoutEffect(() => {
    onPhaseChange?.(phase);
  }, [phase, onPhaseChange]);

  // Move keyboard focus smoothly into the welcome gate without drawing an immediate button outline
  useEffect(() => {
    if (phase === 'ready') {
      welcomeGateRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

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
    onFadeStart?.();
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

  // Phase 1: Wait for the website & video buffer to finish loading, then show welcome gate
  // (or jump directly to playing on explicit replay from MenuDrawer).
  useEffect(() => {
    let cancelled = false;
    let settleTimer = 0;

    clearTimers();
    gestureStartedRef.current = false;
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

    const skipWelcomeGate = replayToken > 0 || fromUserGesture;

    const readinessPromises: Promise<unknown>[] = [
      preloadLogoAsset(GUIDE_IMAGES.pdipLogo.src),
    ];
    if (!skipWelcomeGate) {
      readinessPromises.push(waitForWindowLoad(), waitForFonts());
    }
    if (!reduced) {
      readinessPromises.push(waitForVideoReady(videoRef.current));
    }

    const timeoutCap = new Promise<void>((resolve) => {
      window.setTimeout(resolve, skipWelcomeGate ? 2200 : READY_TIMEOUT_MS);
    });

    Promise.race([Promise.all(readinessPromises), timeoutCap]).then(() => {
      if (cancelled) return;
      if (skipWelcomeGate) {
        settleTimer = window.setTimeout(() => {
          if (cancelled) return;
          setPhase('playing');
        }, REPLAY_SETTLE_DELAY_MS);
      } else {
        setPhase('ready');
      }
    });

    return () => {
      cancelled = true;
      if (settleTimer) window.clearTimeout(settleTimer);
    };
  }, [replayToken, fromUserGesture]);

  // Trigger audio-unlocked playback synchronously inside the click handler (required by Chrome/Safari)
  const handleEnterClick = () => {
    if (phase !== 'ready') return;

    // Immediately freeze all decorative Persona 5 animations before decoding the 1080p intro
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.p5Fx = 'off';
      document.documentElement.dataset.introPlaying = 'true';
    }
    onPhaseChange?.('playing');

    if (!prefersReduced) {
      const video = videoRef.current;
      if (video) {
        gestureStartedRef.current = true;
        // Skip redundant seek when already at frame 0 — prevents media pipeline stall/delay
        if (video.currentTime > 0.05) {
          try {
            video.currentTime = 0;
          } catch {
            // Ignore if metadata not seekable yet
          }
        }
        video.muted = false;
        try {
          video.volume = TARGET_INTRO_VOLUME;
        } catch {
          // Ignore on devices with read-only volume (iOS Safari)
        }
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            if (doneRef.current) return;
            video.muted = true;
            video.play().catch(() => {
              triggerFadeAndFinish(300);
            });
          });
        }
      }
    }

    setPhase('playing');
  };

  // Phase 2: Monitor playback lifecycle (and start playback on menu-triggered replays)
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

    // Silent unlock fallback if a browser still held audio muted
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

    if (!gestureStartedRef.current) {
      if (video.currentTime > 0.05) {
        try {
          video.currentTime = 0;
        } catch {
          // Ignore if metadata not seekable yet
        }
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
      role={phase === 'ready' ? 'dialog' : 'status'}
      aria-modal={phase === 'ready' ? true : undefined}
      aria-live={phase === 'ready' ? undefined : 'polite'}
      aria-label="Intro Partai Demokrasi Indonesia-Pusat (PDI-P) — Diplomacia Indonesia"
      className={`fixed inset-0 h-[100dvh] w-full z-[100] flex items-center justify-center overflow-hidden bg-black text-center transition-opacity duration-700 ease-out ${
        phase === 'ready' ? 'select-auto' : 'select-none'
      } ${fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      {/* Calm slow-blinking dot held during initial website & video buffer load */}
      {phase === 'waiting' && (
        <div
          id="pdipWaitDot"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
        >
          <span
            data-intro-keep-motion="true"
            className="h-2.5 w-2.5 rounded-full bg-[#e8c16c] shadow-[0_0_20px_rgba(232,193,108,0.8)] animate-[pulse_2.8s_ease-in-out_infinite]"
          />
        </div>
      )}

      {/* Adaptive safe-zone 1080p MP4 framing kept mounted so Masuk click can call video.play() synchronously */}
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
            className={`h-full w-full bg-black ${
              phase === 'playing' ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {/* Slow radiant breathing pulse centered on the glowing sun once ignited (t >= 3.4s) */}
          {phase === 'playing' && sunPulseActive && (
            <div
              data-intro-keep-motion="true"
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

      {/* Ceremonial welcome gate for new members — unlocks full audio on Masuk click */}
      {phase === 'ready' && (
        <div
          ref={welcomeGateRef}
          id="pdipWelcomeGate"
          tabIndex={-1}
          className="p5-welcome-stage p5-welcome-scroller outline-none"
        >
          {/* Decorative background slash kept strictly behind lower-right corner, never crossing the logo */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed -bottom-16 -right-24 h-36 w-[52vw] -rotate-[14deg] border-t-4 border-[#15eefc]/45 bg-black/55"
          />

          <div className="p5-welcome-inner panel-enter">
            <div className="p5-welcome-grid">
              {/* Left / Top Showcase: Unclipped PDI-P Emblem + Spinning Persona 5 Starburst */}
              <div className="flex flex-col items-center text-center">
                <div className="relative inline-flex items-center justify-center p-6 sm:p-8 lg:p-10">
                  {/* Subtle rotating comic starburst strictly behind the emblem */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 220"
                    className="p5-starburst-spin pointer-events-none absolute -inset-2 sm:-inset-3 h-[calc(100%+16px)] w-[calc(100%+16px)] sm:h-[calc(100%+24px)] sm:w-[calc(100%+24px)] opacity-95"
                  >
                    <polygon
                      points="110,4 128,48 172,22 158,68 214,68 174,104 210,146 160,144 172,196 126,166 110,214 94,166 48,196 60,144 10,146 46,104 6,68 62,68 48,22 92,48"
                      fill="#070707"
                      stroke="#ffffff"
                      strokeWidth="3.5"
                    />
                    <polygon
                      points="110,26 124,60 156,42 146,78 188,80 158,106 184,138 148,136 156,174 122,152 110,188 98,152 64,174 72,136 36,138 62,106 32,80 74,78 64,42 96,60"
                      fill="#e60c1f"
                    />
                  </svg>

                  <div className="p5-welcome-crest-box flex items-center justify-center">
                    <img
                      src={GUIDE_IMAGES.pdipLogo.src}
                      alt="Logo Partai Demokrasi Indonesia-Pusat (PDI-P)"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain select-none"
                    />
                  </div>
                </div>

                <div className="mt-4 inline-flex -skew-x-6 border-2 border-white bg-black px-3.5 py-1 shadow-[4px_4px_0_#e60c1f]">
                  <p className="skew-x-6 font-serif italic text-xs sm:text-sm lg:text-base font-bold tracking-[0.08em] uppercase text-white">
                    &ldquo;Vox Populi, Vox Dei&rdquo;
                  </p>
                </div>
              </div>

              {/* Right / Main Tactical Column: Heading, Briefing, Dominant CTA, WA Directory */}
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left min-w-0 w-full max-w-xl">
                <div className="p5-neon-blink inline-flex -skew-x-12 border-2 border-white bg-[#0a0808] px-3.5 py-1">
                  <p className="skew-x-12 inline-flex items-center gap-2 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#15eefc]">
                    <span className="p5-live-dot" aria-hidden="true" />
                    <span>Panduan Resmi · Diplomacia Indonesia</span>
                  </p>
                </div>

                <h1 className="p5-welcome-title mt-4 font-serif text-[clamp(1.6rem,4vw,3.1rem)] font-extrabold italic uppercase leading-[1.12] tracking-[0.015em] text-white [text-shadow:4px_4px_0_#000000] text-balance">
                  Selamat Datang, New Member Partai Demokrasi Indonesia-Pusat
                </h1>

                <div className="p5-welcome-copy mt-3.5 w-full border-l-4 border-[#15eefc] bg-[#0a0808]/92 px-4 py-2.5 sm:py-3 text-left shadow-[5px_5px_0_rgba(0,0,0,0.88)]">
                  <p className="text-[13px] sm:text-[15px] leading-[1.55] text-[#f4ede4]">
                    Terima kasih telah bergabung bersama keluarga besar PDI-P. Ketuk tombol{' '}
                    <strong className="font-bold text-white">Masuk</strong> untuk memutar sambutan pembuka beserta suaranya dan membuka panduan lengkap.
                  </p>
                </div>

                {/* Primary Dominant CTA */}
                <button
                  id="pdipEnterBtn"
                  type="button"
                  onClick={handleEnterClick}
                  className="p5-enter-cta mt-5 sm:mt-6 px-8 py-3 font-serif text-xl sm:text-2xl font-extrabold italic uppercase tracking-[0.1em] whitespace-nowrap focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#15eefc]"
                >
                  <span className="relative z-10 skew-x-10 inline-flex items-center gap-2.5">
                    <span>Masuk</span>
                    <ArrowRight className="p5-arrow-pulse h-5 w-5 shrink-0 stroke-[2.6]" aria-hidden="true" />
                  </span>
                </button>

                {/* Subordinate WhatsApp Group Directory (ONLY here & MenuDrawer) */}
                <div className="mt-5 sm:mt-6 w-full max-w-[490px] border-t-2 border-white/25 pt-3.5 sm:pt-4">
                  <p className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#f2ebe2]/85">
                    Gabung Grup WhatsApp Resmi
                  </p>
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <a
                      id="welcomePartyWaLink"
                      href={PARTY_WHATSAPP_GROUP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p5-tap inline-flex min-h-[44px] -skew-x-8 items-center justify-center border-2 border-white bg-[#1a0a0c] px-4 py-2 text-xs font-bold uppercase tracking-[0.06em] text-[#ffb3b9] shadow-[4px_4px_0_#e60c1f] hover:-translate-y-0.5 hover:bg-[#e60c1f] hover:text-white hover:shadow-[5px_5px_0_#15eefc] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15eefc]"
                    >
                      <span className="skew-x-8 inline-flex items-center gap-2">
                        <span>Grup WA Partai PDI-P</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </span>
                    </a>
                    <a
                      id="welcomeCommunityWaLink"
                      href={WHATSAPP_GROUP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p5-tap inline-flex min-h-[44px] -skew-x-8 items-center justify-center border-2 border-white bg-[#0b1712] px-4 py-2 text-xs font-bold uppercase tracking-[0.06em] text-[#92e6bb] shadow-[4px_4px_0_#2bb673] hover:-translate-y-0.5 hover:bg-[#1f9d63] hover:text-white hover:shadow-[5px_5px_0_#15eefc] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15eefc]"
                    >
                      <span className="skew-x-8 inline-flex items-center gap-2">
                        <span>Grup WA Komunitas</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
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
