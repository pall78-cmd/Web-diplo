let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  try {
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  startFreq: number,
  endFreq: number,
  durationSec: number,
  type: OscillatorType,
  peakGain: number
) {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore audio errors cleanly
  }
}

/**
 * Lightweight zero-dependency Web Audio SFX inspired by Persona 5's crisp menu snaps.
 */
export function playP5Sfx(kind: 'open' | 'hover' | 'select' | 'close', enabled: boolean) {
  if (!enabled) return;
  switch (kind) {
    case 'open':
      playTone(190, 560, 0.09, 'sawtooth', 0.045);
      break;
    case 'hover':
      playTone(920, 620, 0.038, 'triangle', 0.04);
      break;
    case 'select':
      playTone(540, 1180, 0.075, 'square', 0.035);
      break;
    case 'close':
      playTone(420, 150, 0.08, 'sawtooth', 0.04);
      break;
  }
}
