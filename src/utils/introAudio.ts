/**
 * Original cinematic intro stinger synthesized purely with Web Audio API
 * (zero external audio files, zero copyrighted assets, works offline).
 *
 * Timeline tightly locked to LoadingScreen.tsx:
 * - 0.00s–0.42s : Diagonal incoming fire comet whoosh + Beat 1 timpani knock
 * - 0.02s–2.95s : Living roaring fire bed + stereo crackling embers
 * - 0.48s       : Beat 2 deep sub boom + warm D-sus2 brass chord
 * - 1.28s       : Radiant SUN IGNITION climax — solar shockwave pulse + golden harmonic shimmer
 */

export interface IntroAudioHandle {
  status: 'playing' | 'blocked';
  isRunning: () => boolean;
  unlock: () => void;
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

function createReverbBuffer(ctx: AudioContext, seconds = 2.2): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.5);
      data[i] = (Math.random() * 2 - 1) * decay * 0.45;
    }
  }
  return buffer;
}

function createNoiseBuffer(ctx: AudioContext, seconds = 2.0): AudioBuffer {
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
 * Generates a realistic crackling ember spark texture (sparse sharp micro-pops
 * simulating molten flames licking across the forged metal emblem).
 */
function createFireCrackleBuffer(ctx: AudioContext, seconds = 2.8): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let i = 0;
    while (i < length) {
      const progress = i / length;
      // More intense crackling while fire sweeps across the logo (0.05..0.55)
      const density = progress < 0.56 ? 0.0014 : 0.00045;
      if (Math.random() < density) {
        const popLen = Math.min(length - i, Math.floor(sampleRate * (0.002 + Math.random() * 0.008)));
        const amp = (0.35 + Math.random() * 0.65) * (progress < 0.6 ? 1 : 0.55);
        for (let k = 0; k < popLen; k++) {
          const env = Math.pow(1 - k / popLen, 2.2);
          data[i + k] += (Math.random() * 2 - 1) * env * amp;
        }
        i += popLen;
      } else {
        i += 1;
      }
    }
  }
  return buffer;
}

/**
 * Always-on cinematic fire + radiant sun stinger synchronized to the PDI-P
 * fire-forged logo reveal timeline.
 */
export function playPdipIntroStinger(options?: {
  onStatus?: (status: 'playing' | 'blocked') => void;
}): IntroAudioHandle {
  const noop: IntroAudioHandle = {
    status: 'blocked',
    isRunning: () => false,
    unlock: () => {},
    stop: () => {},
  };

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
  let scheduled = false;
  let autoCloseTimer = 0;
  let statusCheckTimer = 0;

  const stop = () => {
    if (closed) return;
    closed = true;
    if (autoCloseTimer) window.clearTimeout(autoCloseTimer);
    if (statusCheckTimer) window.clearTimeout(statusCheckTimer);
    ctx.onstatechange = null;
    try {
      ctx.close().catch(() => {});
    } catch {
      // Ignore close errors
    }
  };

  const scheduleStinger = () => {
    if (closed || scheduled) return;
    scheduled = true;

    const now = ctx.currentTime + 0.03;

    // Master bus with smooth fade-out tail matching visual dissolve
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.62, now + 0.03);
    master.gain.setValueAtTime(0.62, now + 2.25);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
    master.connect(ctx.destination);

    // Warm hall reverb bus
    const reverb = ctx.createConvolver();
    reverb.buffer = createReverbBuffer(ctx, 2.3);
    const reverbGain = ctx.createGain();
    reverbGain.gain.setValueAtTime(0.34, now);
    reverb.connect(reverbGain);
    reverbGain.connect(master);

    const noiseBuf = createNoiseBuffer(ctx, 2.0);
    const crackleBuf = createFireCrackleBuffer(ctx, 2.9);

    // === 1. INCOMING FIRE COMET WHOOSH (t = 0.00s -> 0.44s) ===
    const comet = ctx.createBufferSource();
    comet.buffer = noiseBuf;
    const cometFilter = ctx.createBiquadFilter();
    cometFilter.type = 'bandpass';
    cometFilter.frequency.setValueAtTime(160, now);
    cometFilter.frequency.exponentialRampToValueAtTime(1180, now + 0.24);
    cometFilter.frequency.exponentialRampToValueAtTime(280, now + 0.46);
    cometFilter.Q.setValueAtTime(1.6, now);
    const cometGain = ctx.createGain();
    cometGain.gain.setValueAtTime(0.0001, now);
    cometGain.gain.linearRampToValueAtTime(0.32, now + 0.14);
    cometGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    comet.connect(cometFilter);
    cometFilter.connect(cometGain);
    cometGain.connect(master);
    cometGain.connect(reverb);
    comet.start(now);
    comet.stop(now + 0.5);

    // === 2. BEAT 1 (t = 0.06s): Dramatic timpani knock ("Tah") ===
    const beat1Start = now + 0.06;
    const kick1 = ctx.createOscillator();
    kick1.type = 'sine';
    kick1.frequency.setValueAtTime(128, beat1Start);
    kick1.frequency.exponentialRampToValueAtTime(48, beat1Start + 0.24);
    const kick1Gain = ctx.createGain();
    kick1Gain.gain.setValueAtTime(0.0001, beat1Start);
    kick1Gain.gain.linearRampToValueAtTime(0.72, beat1Start + 0.012);
    kick1Gain.gain.exponentialRampToValueAtTime(0.0001, beat1Start + 0.38);
    kick1.connect(kick1Gain);
    kick1Gain.connect(master);
    kick1Gain.connect(reverb);
    kick1.start(beat1Start);
    kick1.stop(beat1Start + 0.42);

    const snap = ctx.createBufferSource();
    snap.buffer = noiseBuf;
    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = 'bandpass';
    snapFilter.frequency.setValueAtTime(680, beat1Start);
    snapFilter.Q.setValueAtTime(1.4, beat1Start);
    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.0001, beat1Start);
    snapGain.gain.linearRampToValueAtTime(0.28, beat1Start + 0.008);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, beat1Start + 0.14);
    snap.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(master);
    snap.start(beat1Start);
    snap.stop(beat1Start + 0.16);

    // === 3. ROARING FIRE BED + CRACKLING EMBERS (t = 0.00s -> 2.95s) ===
    const fireBed = ctx.createBufferSource();
    fireBed.buffer = noiseBuf;
    fireBed.loop = true;
    const fireFilter = ctx.createBiquadFilter();
    fireFilter.type = 'lowpass';
    fireFilter.frequency.setValueAtTime(180, now);
    fireFilter.frequency.exponentialRampToValueAtTime(640, now + 0.48);
    fireFilter.frequency.exponentialRampToValueAtTime(420, now + 1.48);
    fireFilter.frequency.exponentialRampToValueAtTime(140, now + 2.95);
    fireFilter.Q.setValueAtTime(2.4, now);
    const fireGain = ctx.createGain();
    fireGain.gain.setValueAtTime(0.0001, now);
    fireGain.gain.linearRampToValueAtTime(0.22, now + 0.32);
    fireGain.gain.exponentialRampToValueAtTime(0.14, now + 1.48);
    fireGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.95);
    fireBed.connect(fireFilter);
    fireFilter.connect(fireGain);
    fireGain.connect(master);
    fireGain.connect(reverb);
    fireBed.start(now);
    fireBed.stop(now + 3.0);

    // Stereo crackling flame sparks
    const crackle = ctx.createBufferSource();
    crackle.buffer = crackleBuf;
    const crackleHp = ctx.createBiquadFilter();
    crackleHp.type = 'bandpass';
    crackleHp.frequency.setValueAtTime(2800, now);
    crackleHp.Q.setValueAtTime(0.85, now);
    const crackleGain = ctx.createGain();
    crackleGain.gain.setValueAtTime(0.0001, now);
    crackleGain.gain.linearRampToValueAtTime(0.36, now + 0.16);
    crackleGain.gain.setValueAtTime(0.32, now + 1.55);
    crackleGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.85);
    crackle.connect(crackleHp);
    crackleHp.connect(crackleGain);
    crackleGain.connect(master);
    crackleGain.connect(reverb);
    crackle.start(now);
    crackle.stop(now + 2.9);

    // === 4. BEAT 2 (t = 0.48s): Deep sub boom + warm D-sus2 brass chord ===
    const beat2Start = now + 0.48;
    const subBoom = ctx.createOscillator();
    subBoom.type = 'sine';
    subBoom.frequency.setValueAtTime(92, beat2Start);
    subBoom.frequency.exponentialRampToValueAtTime(41.2, beat2Start + 0.42);
    subBoom.frequency.exponentialRampToValueAtTime(36.7, beat2Start + 2.2);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, beat2Start);
    subGain.gain.linearRampToValueAtTime(0.82, beat2Start + 0.025);
    subGain.gain.exponentialRampToValueAtTime(0.28, beat2Start + 0.95);
    subGain.gain.exponentialRampToValueAtTime(0.0001, beat2Start + 2.45);
    subBoom.connect(subGain);
    subGain.connect(master);
    subBoom.start(beat2Start);
    subBoom.stop(beat2Start + 2.5);

    const chordFilter = ctx.createBiquadFilter();
    chordFilter.type = 'lowpass';
    chordFilter.frequency.setValueAtTime(260, beat2Start);
    chordFilter.frequency.exponentialRampToValueAtTime(1650, beat2Start + 0.34);
    chordFilter.frequency.exponentialRampToValueAtTime(380, beat2Start + 2.25);
    chordFilter.Q.setValueAtTime(1.8, beat2Start);
    chordFilter.connect(master);
    chordFilter.connect(reverb);

    const chordNotes = [
      { freq: 73.42, detune: -4, gain: 0.2 }, // D2
      { freq: 110.0, detune: 5, gain: 0.16 }, // A2
      { freq: 146.83, detune: -6, gain: 0.14 }, // D3
      { freq: 164.81, detune: 7, gain: 0.1 }, // E3
      { freq: 220.0, detune: -3, gain: 0.11 }, // A3
      { freq: 293.66, detune: 4, gain: 0.075 }, // D4
    ];

    chordNotes.forEach((note) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(note.freq, beat2Start);
      osc.detune.setValueAtTime(note.detune, beat2Start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, beat2Start);
      g.gain.linearRampToValueAtTime(note.gain, beat2Start + 0.08);
      g.gain.exponentialRampToValueAtTime(note.gain * 0.55, beat2Start + 1.05);
      g.gain.exponentialRampToValueAtTime(0.0001, beat2Start + 2.4);

      osc.connect(g);
      g.connect(chordFilter);
      osc.start(beat2Start);
      osc.stop(beat2Start + 2.45);
    });

    // === 5. SUN IGNITION CLIMAX (t = 1.28s, exact match to SUN_IGNITE_MS) ===
    const sunStart = now + 1.28;

    // Warm golden solar shockwave sub-pulse
    const solarPulse = ctx.createOscillator();
    solarPulse.type = 'sine';
    solarPulse.frequency.setValueAtTime(165, sunStart);
    solarPulse.frequency.exponentialRampToValueAtTime(52, sunStart + 0.65);
    const solarPulseGain = ctx.createGain();
    solarPulseGain.gain.setValueAtTime(0.0001, sunStart);
    solarPulseGain.gain.linearRampToValueAtTime(0.42, sunStart + 0.045);
    solarPulseGain.gain.exponentialRampToValueAtTime(0.0001, sunStart + 0.85);
    solarPulse.connect(solarPulseGain);
    solarPulseGain.connect(master);
    solarPulseGain.connect(reverb);
    solarPulse.start(sunStart);
    solarPulse.stop(sunStart + 0.9);

    // Radiant golden sunrise flare rush (warm ascending shimmer sweep)
    const flare = ctx.createBufferSource();
    flare.buffer = noiseBuf;
    const flareFilter = ctx.createBiquadFilter();
    flareFilter.type = 'bandpass';
    flareFilter.frequency.setValueAtTime(320, sunStart - 0.06);
    flareFilter.frequency.exponentialRampToValueAtTime(2400, sunStart + 0.42);
    flareFilter.frequency.exponentialRampToValueAtTime(980, sunStart + 1.45);
    flareFilter.Q.setValueAtTime(1.0, sunStart - 0.06);
    const flareGain = ctx.createGain();
    flareGain.gain.setValueAtTime(0.0001, sunStart - 0.06);
    flareGain.gain.linearRampToValueAtTime(0.18, sunStart + 0.22);
    flareGain.gain.exponentialRampToValueAtTime(0.0001, sunStart + 1.5);
    flare.connect(flareFilter);
    flareFilter.connect(flareGain);
    flareGain.connect(master);
    flareGain.connect(reverb);
    flare.start(sunStart - 0.06);
    flare.stop(sunStart + 1.55);

    // Crystalline solar halo shimmer chord (D5, F#5, A5, D6) with gentle LFO warmth
    const shimmerBus = ctx.createGain();
    shimmerBus.gain.setValueAtTime(0.0001, sunStart);
    shimmerBus.gain.linearRampToValueAtTime(0.26, sunStart + 0.34);
    shimmerBus.gain.exponentialRampToValueAtTime(0.11, sunStart + 1.15);
    shimmerBus.gain.exponentialRampToValueAtTime(0.0001, sunStart + 2.05);

    const shimmerLfo = ctx.createOscillator();
    shimmerLfo.type = 'sine';
    shimmerLfo.frequency.setValueAtTime(5.2, sunStart);
    const shimmerLfoDepth = ctx.createGain();
    shimmerLfoDepth.gain.setValueAtTime(0.04, sunStart);
    shimmerLfo.connect(shimmerLfoDepth);
    shimmerLfoDepth.connect(shimmerBus.gain);
    shimmerLfo.start(sunStart);
    shimmerLfo.stop(sunStart + 2.1);

    shimmerBus.connect(master);
    shimmerBus.connect(reverb);

    const sunHarmonics = [
      { freq: 587.33, detune: -3, type: 'triangle' as OscillatorType, gain: 0.24 }, // D5
      { freq: 587.33, detune: 3, type: 'sine' as OscillatorType, gain: 0.2 }, // D5 pair
      { freq: 739.99, detune: 2, type: 'sine' as OscillatorType, gain: 0.14 }, // F#5 (warm major sunrise lift!)
      { freq: 880.0, detune: -4, type: 'sine' as OscillatorType, gain: 0.18 }, // A5
      { freq: 1174.66, detune: 5, type: 'sine' as OscillatorType, gain: 0.1 }, // D6
    ];

    sunHarmonics.forEach((h) => {
      const osc = ctx.createOscillator();
      osc.type = h.type;
      osc.frequency.setValueAtTime(h.freq, sunStart);
      osc.detune.setValueAtTime(h.detune, sunStart);
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(h.gain, sunStart);
      osc.connect(hg);
      hg.connect(shimmerBus);
      osc.start(sunStart);
      osc.stop(sunStart + 2.08);
    });

    autoCloseTimer = window.setTimeout(stop, 3650);
  };

  const handleRunning = () => {
    if (closed) return;
    options?.onStatus?.('playing');
    try {
      scheduleStinger();
    } catch {
      stop();
      options?.onStatus?.('blocked');
    }
  };

  const unlock = () => {
    if (closed) return;
    if (ctx.state === 'running') {
      handleRunning();
      return;
    }
    ctx
      .resume()
      .then(() => {
        if (!closed && ctx.state === 'running') {
          handleRunning();
        }
      })
      .catch(() => {
        if (!closed) options?.onStatus?.('blocked');
      });
  };

  ctx.onstatechange = () => {
    if (closed) return;
    if (ctx.state === 'running') {
      handleRunning();
    }
  };

  if (ctx.state === 'running') {
    handleRunning();
  } else {
    ctx
      .resume()
      .then(() => {
        if (!closed && ctx.state === 'running') {
          handleRunning();
        }
      })
      .catch(() => {});

    statusCheckTimer = window.setTimeout(() => {
      if (closed) return;
      options?.onStatus?.(ctx.state === 'running' ? 'playing' : 'blocked');
    }, 150);
  }

  return {
    status: ctx.state === 'running' ? 'playing' : 'blocked',
    isRunning: () => !closed && ctx.state === 'running',
    unlock,
    stop,
  };
}
