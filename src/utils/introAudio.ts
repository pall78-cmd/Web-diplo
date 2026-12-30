/**
 * Original cinematic two-beat stinger synthesized purely with Web Audio API
 * (zero external audio files, zero copyrighted assets, works offline).
 */

export interface IntroAudioHandle {
  status: 'playing' | 'blocked';
  stop: () => void;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

/**
 * Generates a short warm stereo reverb impulse response procedurally.
 */
function createReverbBuffer(ctx: AudioContext, seconds = 2.0): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.6);
      data[i] = (Math.random() * 2 - 1) * decay * 0.45;
    }
  }
  return buffer;
}

function createNoiseBuffer(ctx: AudioContext, seconds = 1.6): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Attempts to play the cinematic two-beat intro stinger synchronized to the
 * PDI-P Netflix-style logo reveal timeline (~2.85s).
 */
export function playPdipIntroStinger(options?: {
  muted?: boolean;
  fromUserGesture?: boolean;
  onStatus?: (status: 'playing' | 'blocked') => void;
}): IntroAudioHandle {
  const noop: IntroAudioHandle = { status: 'blocked', stop: () => {} };
  if (options?.muted) {
    options.onStatus?.('playing');
    return { status: 'playing', stop: () => {} };
  }

  const Ctor = getAudioContextCtor();
  if (!Ctor) {
    options?.onStatus?.('blocked');
    return noop;
  }

  let ctx: AudioContext;
  try {
    ctx = new Ctor();
  } catch {
    options?.onStatus?.('blocked');
    return noop;
  }

  let closed = false;
  let statusCheckTimer = 0;
  let autoCloseTimer = 0;

  const stop = () => {
    if (closed) return;
    closed = true;
    if (statusCheckTimer) window.clearTimeout(statusCheckTimer);
    if (autoCloseTimer) window.clearTimeout(autoCloseTimer);
    try {
      ctx.close().catch(() => {});
    } catch {
      // Ignore close errors
    }
  };

  if (ctx.state === 'suspended') {
    // On cold load without a user gesture, avoid scheduling oscillators on a
    // suspended context (which spams browser autoplay warnings).
    if (!options?.fromUserGesture) {
      stop();
      options?.onStatus?.('blocked');
      return noop;
    }
    ctx.resume().catch(() => {});
    statusCheckTimer = window.setTimeout(() => {
      if (closed) return;
      options?.onStatus?.(ctx.state === 'running' ? 'playing' : 'blocked');
    }, 120);
  } else {
    options?.onStatus?.('playing');
  }

  try {
    const now = ctx.currentTime + 0.03;

    // Master bus with gentle limiter curve
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.62, now + 0.03);
    master.gain.setValueAtTime(0.62, now + 1.85);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    master.connect(ctx.destination);

    // Subtle hall reverb send
    const reverb = ctx.createConvolver();
    reverb.buffer = createReverbBuffer(ctx, 2.2);
    const reverbGain = ctx.createGain();
    reverbGain.gain.setValueAtTime(0.32, now);
    reverb.connect(reverbGain);
    reverbGain.connect(master);

    const noiseBuf = createNoiseBuffer(ctx, 1.8);

    // === BEAT 1 (t = 0.08s): Dramatic timpani/sub knock ("Tah") ===
    const beat1Start = now + 0.06;
    const kick1 = ctx.createOscillator();
    kick1.type = 'sine';
    kick1.frequency.setValueAtTime(128, beat1Start);
    kick1.frequency.exponentialRampToValueAtTime(48, beat1Start + 0.24);
    const kick1Gain = ctx.createGain();
    kick1Gain.gain.setValueAtTime(0.0001, beat1Start);
    kick1Gain.gain.linearRampToValueAtTime(0.75, beat1Start + 0.012);
    kick1Gain.gain.exponentialRampToValueAtTime(0.0001, beat1Start + 0.38);
    kick1.connect(kick1Gain);
    kick1Gain.connect(master);
    kick1Gain.connect(reverb);
    kick1.start(beat1Start);
    kick1.stop(beat1Start + 0.42);

    // Crisp transient click on Beat 1
    const snap = ctx.createBufferSource();
    snap.buffer = noiseBuf;
    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = 'bandpass';
    snapFilter.frequency.setValueAtTime(680, beat1Start);
    snapFilter.Q.setValueAtTime(1.4, beat1Start);
    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.0001, beat1Start);
    snapGain.gain.linearRampToValueAtTime(0.32, beat1Start + 0.008);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, beat1Start + 0.14);
    snap.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(master);
    snap.start(beat1Start);
    snap.stop(beat1Start + 0.16);

    // === BEAT 2 (t = 0.50s): Deep cinematic boom + warm brass chord ("DUUM") ===
    const beat2Start = now + 0.48;
    const subBoom = ctx.createOscillator();
    subBoom.type = 'sine';
    subBoom.frequency.setValueAtTime(92, beat2Start);
    subBoom.frequency.exponentialRampToValueAtTime(41.2, beat2Start + 0.42); // Low E1 feel
    subBoom.frequency.exponentialRampToValueAtTime(36.7, beat2Start + 2.0);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, beat2Start);
    subGain.gain.linearRampToValueAtTime(0.85, beat2Start + 0.025);
    subGain.gain.exponentialRampToValueAtTime(0.28, beat2Start + 0.9);
    subGain.gain.exponentialRampToValueAtTime(0.0001, beat2Start + 2.15);
    subBoom.connect(subGain);
    subGain.connect(master);
    subBoom.start(beat2Start);
    subBoom.stop(beat2Start + 2.2);

    // Warm regal suspended chord (D2, A2, D3, E3, A3) with sweeping low-pass filter
    const chordFilter = ctx.createBiquadFilter();
    chordFilter.type = 'lowpass';
    chordFilter.frequency.setValueAtTime(260, beat2Start);
    chordFilter.frequency.exponentialRampToValueAtTime(1650, beat2Start + 0.34);
    chordFilter.frequency.exponentialRampToValueAtTime(320, beat2Start + 1.95);
    chordFilter.Q.setValueAtTime(1.8, beat2Start);
    chordFilter.connect(master);
    chordFilter.connect(reverb);

    const chordNotes = [
      { freq: 73.42, detune: -4, gain: 0.22 }, // D2
      { freq: 110.0, detune: 5, gain: 0.18 }, // A2
      { freq: 146.83, detune: -6, gain: 0.15 }, // D3
      { freq: 164.81, detune: 7, gain: 0.11 }, // E3
      { freq: 220.0, detune: -3, gain: 0.12 }, // A3
      { freq: 293.66, detune: 4, gain: 0.08 }, // D4
    ];

    chordNotes.forEach((note) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(note.freq, beat2Start);
      osc.detune.setValueAtTime(note.detune, beat2Start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, beat2Start);
      g.gain.linearRampToValueAtTime(note.gain, beat2Start + 0.08);
      g.gain.exponentialRampToValueAtTime(note.gain * 0.55, beat2Start + 1.0);
      g.gain.exponentialRampToValueAtTime(0.0001, beat2Start + 2.1);

      osc.connect(g);
      g.connect(chordFilter);
      osc.start(beat2Start);
      osc.stop(beat2Start + 2.15);
    });

    // === FIRE BED (t = 0.02s -> 2.75s): Subtle rising ember flame roar ===
    const fireBed = ctx.createBufferSource();
    fireBed.buffer = noiseBuf;
    fireBed.loop = true;
    const fireFilter = ctx.createBiquadFilter();
    fireFilter.type = 'lowpass';
    fireFilter.frequency.setValueAtTime(190, now);
    fireFilter.frequency.exponentialRampToValueAtTime(520, now + 0.55);
    fireFilter.frequency.exponentialRampToValueAtTime(340, now + 1.6);
    fireFilter.frequency.exponentialRampToValueAtTime(140, now + 2.7);
    fireFilter.Q.setValueAtTime(2.2, now);
    const fireGain = ctx.createGain();
    fireGain.gain.setValueAtTime(0.0001, now);
    fireGain.gain.linearRampToValueAtTime(0.14, now + 0.35);
    fireGain.gain.exponentialRampToValueAtTime(0.08, now + 1.65);
    fireGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.75);
    fireBed.connect(fireFilter);
    fireFilter.connect(fireGain);
    fireGain.connect(master);
    fireGain.connect(reverb);
    fireBed.start(now);
    fireBed.stop(now + 2.8);

    // === PHASE 3 (t = 1.55s): Spectral ribbon zoom whoosh ===
    const whooshStart = now + 1.48;
    const whoosh = ctx.createBufferSource();
    whoosh.buffer = noiseBuf;
    const whooshFilter = ctx.createBiquadFilter();
    whooshFilter.type = 'bandpass';
    whooshFilter.frequency.setValueAtTime(220, whooshStart);
    whooshFilter.frequency.exponentialRampToValueAtTime(1900, whooshStart + 0.65);
    whooshFilter.frequency.exponentialRampToValueAtTime(420, whooshStart + 1.15);
    whooshFilter.Q.setValueAtTime(1.1, whooshStart);
    const whooshGain = ctx.createGain();
    whooshGain.gain.setValueAtTime(0.0001, whooshStart);
    whooshGain.gain.linearRampToValueAtTime(0.2, whooshStart + 0.35);
    whooshGain.gain.exponentialRampToValueAtTime(0.0001, whooshStart + 1.2);
    whoosh.connect(whooshFilter);
    whooshFilter.connect(whooshGain);
    whooshGain.connect(master);
    whooshGain.connect(reverb);
    whoosh.start(whooshStart);
    whoosh.stop(whooshStart + 1.25);

    autoCloseTimer = window.setTimeout(stop, 3250);
    return { status: 'playing', stop };
  } catch {
    stop();
    return noop;
  }
}
