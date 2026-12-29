import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { PdipLogo } from './PdipLogo';
import { playPdipIntroStinger, type IntroAudioHandle } from '../utils/introAudio';

interface LoadingScreenProps {
  onDone: () => void;
  /** Increment to force a clean restart of the intro (e.g., replay with sound). */
  replayToken?: number;
  /** True when launched from an explicit user click so audio is always unlocked. */
  fromUserGesture?: boolean;
}

interface RibbonSpec {
  id: number;
  x: number; // -1..1 multiplier for outward spread
  leftPct: number;
  widthPx: number;
  delayMs: number;
  color: string;
}

const RIBBONS: RibbonSpec[] = [
  { id: 1, x: -0.96, leftPct: 48.6, widthPx: 7, delayMs: 540, color: '#6b0f17' },
  { id: 2, x: -0.84, leftPct: 49.0, widthPx: 14, delayMs: 510, color: '#b81724' },
  { id: 3, x: -0.7, leftPct: 49.3, widthPx: 8, delayMs: 470, color: '#ff3b4a' },
  { id: 4, x: -0.56, leftPct: 49.55, widthPx: 18, delayMs: 485, color: '#d42230' },
  { id: 5, x: -0.42, leftPct: 49.7, widthPx: 6, delayMs: 530, color: '#f6cb6d' },
  { id: 6, x: -0.29, leftPct: 49.8, widthPx: 12, delayMs: 495, color: '#9c121b' },
  { id: 7, x: -0.17, leftPct: 49.88, widthPx: 9, delayMs: 465, color: '#ff5d47' },
  { id: 8, x: -0.07, leftPct: 49.94, widthPx: 11, delayMs: 455, color: '#e6313e' },
  { id: 9, x: 0.0, leftPct: 50, widthPx: 5, delayMs: 445, color: '#fff3d6' },
  { id: 10, x: 0.07, leftPct: 50.06, widthPx: 11, delayMs: 455, color: '#e6313e' },
  { id: 11, x: 0.17, leftPct: 50.12, widthPx: 9, delayMs: 465, color: '#ff5d47' },
  { id: 12, x: 0.29, leftPct: 50.2, widthPx: 12, delayMs: 495, color: '#9c121b' },
  { id: 13, x: 0.42, leftPct: 50.3, widthPx: 6, delayMs: 530, color: '#f6cb6d' },
  { id: 14, x: 0.56, leftPct: 50.45, widthPx: 18, delayMs: 485, color: '#d42230' },
  { id: 15, x: 0.7, leftPct: 50.7, widthPx: 8, delayMs: 470, color: '#ff3b4a' },
  { id: 16, x: 0.84, leftPct: 51.0, widthPx: 14, delayMs: 510, color: '#b81724' },
  { id: 17, x: 0.96, leftPct: 51.4, widthPx: 7, delayMs: 540, color: '#6b0f17' },
];

/**
 * Theatrical Netflix-inspired intro reveal for Partai Demokrasi Indonesia-Pusat (PDI-P)
 * featuring converging crimson/gold vertical ribbons, anamorphic flare, zoom burst,
 * and a synchronized original two-beat Web Audio stinger.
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
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const totalMs = prefersReduced ? 680 : 3150;

    if (!prefersReduced) {
      audioRef.current?.stop();
      audioRef.current = playPdipIntroStinger({
        muted,
        fromUserGesture: fromUserGesture || unlockedByClick,
        onStatus: (status) => setAudioStatus(status),
      });
    }

    const endTimer = window.setTimeout(() => {
      finishNow();
    }, totalMs);

    return () => {
      window.clearTimeout(endTimer);
      audioRef.current?.stop();
      audioRef.current = null;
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
      className="cinema-stage fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#060405] px-6 text-center select-none"
    >
      {/* Subtle theatrical vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(158,27,36,0.22)_0%,rgba(6,4,5,0.88)_52%,#040304_100%)]"
      />

      {/* Central vertical crimson ignition shaft (Beat 1) */}
      <div
        aria-hidden="true"
        className="cinema-shaft pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-b from-transparent via-[#ff4b57] to-transparent blur-[1px]"
      />

      {/* Spectral Netflix-style vertical ribbon burst (Beat 2 -> zoom out) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {RIBBONS.map((ribbon) => (
          <span
            key={ribbon.id}
            className="cinema-ribbon absolute inset-y-[-10%] rounded-full"
            style={
              {
                left: `${ribbon.leftPct}%`,
                width: `${ribbon.widthPx}px`,
                background: `linear-gradient(180deg, transparent 0%, ${ribbon.color} 22%, ${ribbon.color} 78%, transparent 100%)`,
                '--ribbon-x': ribbon.x,
                '--ribbon-delay': `${ribbon.delayMs}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Horizontal anamorphic crimson-gold flare (Beat 2) */}
      <div
        aria-hidden="true"
        className="cinema-flare pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] bg-gradient-to-r from-transparent via-[#ffdf8e] to-transparent shadow-[0_0_24px_6px_rgba(224,52,66,0.85)]"
      />

      {/* Top-right Skip control */}
      <button
        id="skipIntroBtn"
        type="button"
        onClick={finishNow}
        aria-label="Lewati intro"
        className="absolute top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-20 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/50 px-3.5 py-2 text-xs font-medium text-white/85 backdrop-blur-sm hover:border-white/45 hover:text-white transition-colors min-h-[40px]"
      >
        <span>Lewati</span>
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {/* Center Emblem + Halo + Shockwave Ring */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center">
          {/* Outer crimson-gold corona halo */}
          <span
            aria-hidden="true"
            className="cinema-halo pointer-events-none absolute h-56 w-56 sm:h-72 sm:w-72 rounded-full bg-[radial-gradient(circle,rgba(224,52,66,0.55)_0%,rgba(216,178,94,0.22)_38%,transparent_72%)] blur-xl"
          />

          {/* Expanding shockwave ring */}
          <span
            aria-hidden="true"
            className="cinema-ring pointer-events-none absolute h-32 w-32 sm:h-40 sm:w-40 rounded-full border border-[#e8c56b]/70"
          />

          {/* Official PDI-P Emblem zoom choreography */}
          <div className="cinema-emblem">
            <PdipLogo
              sizeClass="h-28 w-28 sm:h-36 sm:w-36"
              ringClass="border-2 border-[#e8c56b]/65 shadow-[0_0_45px_rgba(200,30,42,0.7)]"
              alt="Logo Partai Demokrasi Indonesia-Pusat (PDI-P)"
            />
          </div>
        </div>

        {/* Tracked Wordmark Reveal */}
        <div className="cinema-wordmark relative mt-7 sm:mt-8 space-y-1.5 px-6 py-2">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -inset-y-2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(6,4,5,0.88)_0%,rgba(6,4,5,0.52)_58%,transparent_88%)]"
          />
          <p className="relative font-serif text-xl sm:text-2xl font-bold uppercase text-[#fff7ec] tracking-[0.22em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
            PDI-P
          </p>
          <p className="relative text-[11px] sm:text-xs font-medium tracking-[0.14em] uppercase text-[#ff9da4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
            Partai Demokrasi Indonesia-Pusat
          </p>
          <p className="relative text-xs font-serif italic tracking-normal text-[#f2e2c4] pt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
            &ldquo;Kebersamaan adalah kunci&rdquo;
          </p>
        </div>
      </div>

      {/* Bottom Sound Control (unblocks iOS/Android/desktop autoplay with 1 tap) */}
      <div className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] inset-x-0 z-20 flex items-center justify-center px-4">
        {audioStatus === 'blocked' && !fromUserGesture ? (
          <button
            id="unlockSoundIntroBtn"
            type="button"
            onClick={handleRestartWithSound}
            className="inline-flex items-center gap-2 rounded-full border border-[#e8c56b]/55 bg-[#1b0b0d]/85 px-4 py-2 text-xs font-semibold text-[#fff5e4] backdrop-blur-sm hover:border-[#e8c56b] hover:bg-[#2a0f13] transition-colors min-h-[42px]"
          >
            <Volume2 className="h-4 w-4 text-[#f48f96]" aria-hidden="true" />
            Putar Ulang dengan Suara
          </button>
        ) : (
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Aktifkan suara intro' : 'Bisukan suara intro'}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 text-[11px] font-medium text-white/75 backdrop-blur-sm hover:border-white/35 hover:text-white transition-colors min-h-[38px]"
          >
            {muted ? (
              <>
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                Suara Mati
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#f48f96]" aria-hidden="true" />
                Audio Sinematik
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
