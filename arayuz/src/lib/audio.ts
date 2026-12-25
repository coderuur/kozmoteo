// Web Audio API - Kozmos Noktürn (Özgün, %100 Telifsiz Mistik Gözlemevi & Tarot Salonu Müziği)

let sharedCtx: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  if (!sharedCtx || sharedCtx.state === 'closed') {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      sharedCtx = new AudioCtx();
    }
  }
  return sharedCtx;
};

// -------------------------------------------------------------
// 1. ANLIK SESLER (TON & KOZMİK ÇAN)
// -------------------------------------------------------------
export const playTone = (
  freq: number,
  type: OscillatorType = 'sine',
  duration: number = 1.0,
  soundEnabled: boolean = true
): void => {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.06, duration));

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + Math.max(0.07, duration));
  } catch {}
};

export const playCosmicChime = (soundEnabled: boolean = true): void => {
  if (!soundEnabled) return;
  const chord = [329.63, 493.88, 659.25, 739.99]; // Em9 mistik çan
  chord.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 'sine', 1.9, soundEnabled), i * 130);
  });
};

// -------------------------------------------------------------
// 2. KOZMOS NOKTÜRN — ÇELLO YAYLILARI, GÖKSEL ARP & KATEDRAL REVERB
//    (%100 özgün üretimsel beste — telifsiz, kesintisiz, doyurucu ses)
// -------------------------------------------------------------
const DEFAULT_AMBIENT_VOLUME = 0.24;

interface NocturneChord {
  bass: number;
  strings: number[];
  harp: number[];
  shimmer: number;
}

// Mi Minör / Viktoryen Gece Akor Yürüyüşü: Em9 -> Cmaj7#11 -> Am9 -> B7sus4 -> Em9 -> Gmaj7 -> F#m7b5 -> B7
const NOCTURNE_PROGRESSION: NocturneChord[] = [
  {
    bass: 82.41, // E2
    strings: [164.81, 196.0, 246.94, 369.99], // E3, G3, B3, F#4 (Em9)
    harp: [329.63, 392.0, 493.88, 739.99, 659.25, 493.88],
    shimmer: 987.77, // B5
  },
  {
    bass: 65.41, // C2
    strings: [130.81, 196.0, 246.94, 329.63], // C3, G3, B3, E4 (Cmaj7)
    harp: [261.63, 329.63, 392.0, 493.88, 739.99, 493.88],
    shimmer: 739.99, // F#5
  },
  {
    bass: 110.0, // A2
    strings: [164.81, 220.0, 261.63, 329.63], // E3, A3, C4, E4 (Am9)
    harp: [220.0, 329.63, 392.0, 493.88, 523.25, 440.0],
    shimmer: 659.25, // E5
  },
  {
    bass: 123.47, // B2
    strings: [164.81, 185.0, 246.94, 329.63], // E3, F#3, B3, E4 (B7sus4)
    harp: [246.94, 329.63, 369.99, 493.88, 587.33, 493.88],
    shimmer: 739.99, // F#5
  },
  {
    bass: 82.41, // E2
    strings: [164.81, 246.94, 293.66, 392.0], // Em7
    harp: [329.63, 493.88, 587.33, 659.25, 587.33, 493.88],
    shimmer: 987.77,
  },
  {
    bass: 98.0, // G2
    strings: [146.83, 196.0, 246.94, 369.99], // Gmaj7
    harp: [293.66, 392.0, 493.88, 739.99, 587.33, 392.0],
    shimmer: 783.99, // G5
  },
  {
    bass: 92.5, // F#2
    strings: [164.81, 185.0, 220.0, 261.63], // F#m7b5
    harp: [261.63, 329.63, 369.99, 440.0, 523.25, 440.0],
    shimmer: 659.25,
  },
  {
    bass: 123.47, // B2
    strings: [146.83, 185.0, 246.94, 311.13], // B7 (Viktoryen gerilim & çözülme)
    harp: [246.94, 311.13, 369.99, 493.88, 622.25, 493.88],
    shimmer: 739.99,
  },
];

interface AmbientEngine {
  ctx: AudioContext;
  targetVolume: number;
  masterGain: GainNode;
  compressor: DynamicsCompressorNode;
  reverbConvolver: ConvolverNode;
  reverbWet: GainNode;
  stringsBus: BiquadFilterNode;
  harpBus: BiquadFilterNode;
  bassBus: BiquadFilterNode;
  delayNode: DelayNode;
  delayFeedback: GainNode;
  delayFilter: BiquadFilterNode;
  lfoOsc: OscillatorNode;
  lfoGain: GainNode;
  chordTimer: ReturnType<typeof setInterval>;
  arpTimer: ReturnType<typeof setInterval>;
  activeOscs: Set<OscillatorNode>;
  visibilityHandler: () => void;
}

let activeAmbient: AmbientEngine | null = null;
let ambientDesired = false;
let pausedForRecording = false;
let wasAmbientActiveBeforeRecording = false;

/** Gerçekçi 3.2 saniyelik stereo katedral / gözlemevi yankı (impulse response) üretir */
const createCathedralImpulse = (ctx: AudioContext, seconds = 3.2, decay = 2.7): AudioBuffer => {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      const white = Math.random() * 2 - 1;
      // Yumuşak koyu salon filtresi (tiz cızırtı olmadan kadifemsi yankı)
      lp = lp * 0.72 + white * 0.28;
      data[i] = lp * env * 0.65;
    }
  }
  return impulse;
};

/** 1. Katman: Sıcak Yaylı Çello & Kadife Pad + Derin Bas */
const scheduleNocturneChord = (engine: AmbientEngine, chord: NocturneChord): void => {
  const { ctx, stringsBus, bassBus, activeOscs } = engine;
  if (ctx.state !== 'running') return;

  try {
    const now = ctx.currentTime;
    const attack = 2.4;
    const sustain = 5.4;
    const release = 3.0;
    const total = attack + sustain + release;

    // Derin sıcak kök bas (laptop/telefon hoparlörlerinde gövde verir)
    [chord.bass, chord.bass * 2].forEach((bFreq, bIdx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = bIdx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(bFreq, now);
      const peak = bIdx === 0 ? 0.22 : 0.09;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + attack);
      gain.gain.setValueAtTime(peak * 0.92, now + attack + sustain);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + total);

      osc.connect(gain);
      gain.connect(bassBus);
      activeOscs.add(osc);
      osc.onended = () => {
        activeOscs.delete(osc);
        try {
          osc.disconnect();
          gain.disconnect();
        } catch {}
      };
      osc.start(now);
      osc.stop(now + total + 0.08);
    });

    // Yaylı çello/keman topluluğu (hafif detune edilmiş sawtooth + triangle sıcaklığı)
    chord.strings.forEach((freq) => {
      [
        { type: 'sawtooth' as OscillatorType, detune: -5.5, peak: 0.055 },
        { type: 'triangle' as OscillatorType, detune: 5.5, peak: 0.085 },
      ].forEach((voice) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = voice.type;
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(voice.detune, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(voice.peak, now + attack);
        gain.gain.setValueAtTime(voice.peak * 0.9, now + attack + sustain);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + total);

        osc.connect(gain);
        gain.connect(stringsBus);
        activeOscs.add(osc);
        osc.onended = () => {
          activeOscs.delete(osc);
          try {
            osc.disconnect();
            gain.disconnect();
          } catch {}
        };
        osc.start(now);
        osc.stop(now + total + 0.08);
      });
    });

    // Nadir cam harmonika / göksel ışıltı (akoru büyülü kılar)
    if (Math.random() < 0.65) {
      const shimmerOsc = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      shimmerOsc.type = 'sine';
      shimmerOsc.frequency.setValueAtTime(chord.shimmer, now + 1.2);
      shimmerGain.gain.setValueAtTime(0.0001, now + 1.2);
      shimmerGain.gain.linearRampToValueAtTime(0.032, now + 3.6);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + total - 0.5);
      shimmerOsc.connect(shimmerGain);
      shimmerGain.connect(engine.harpBus);
      activeOscs.add(shimmerOsc);
      shimmerOsc.onended = () => {
        activeOscs.delete(shimmerOsc);
        try {
          shimmerOsc.disconnect();
          shimmerGain.disconnect();
        } catch {}
      };
      shimmerOsc.start(now + 1.2);
      shimmerOsc.stop(now + total);
    }
  } catch {}
};

/** 2. Katman: Viktoryen Müzik Kutusu & Göksel Arp Tınısı */
const scheduleHarpPluck = (
  engine: AmbientEngine,
  freq: number,
  delayOffset = 0,
  peakGain = 0.22
): void => {
  const { ctx, harpBus, activeOscs } = engine;
  if (ctx.state !== 'running') return;

  try {
    const start = ctx.currentTime + delayOffset;
    const attack = 0.016;
    const decay = 3.1;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, start);
    noteGain.gain.linearRampToValueAtTime(peakGain, start + attack);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);

    // Ana arp gövdesi
    const fundamental = ctx.createOscillator();
    fundamental.type = 'triangle';
    fundamental.frequency.setValueAtTime(freq, start);

    // Yumuşak 2x müzik kutusu üst doğuşkanı
    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, start);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.26, start);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, start + 1.1);

    fundamental.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(harpBus);

    [fundamental, overtone].forEach((osc) => {
      activeOscs.add(osc);
      osc.onended = () => {
        activeOscs.delete(osc);
        try {
          osc.disconnect();
        } catch {}
      };
      osc.start(start);
      osc.stop(start + attack + decay + 0.08);
    });

    overtone.onended = () => {
      activeOscs.delete(overtone);
      try {
        overtone.disconnect();
        overtoneGain.disconnect();
        noteGain.disconnect();
      } catch {}
    };
  } catch {}
};

export const startCosmicAmbient = (targetVolume = DEFAULT_AMBIENT_VOLUME): boolean => {
  if (typeof window === 'undefined') return false;
  ambientDesired = true;
  if (pausedForRecording) return false;

  const ctx = getAudioContext();
  if (!ctx) return false;

  if (ctx.state !== 'running') {
    return false;
  }

  if (activeAmbient) {
    try {
      const now = activeAmbient.ctx.currentTime;
      activeAmbient.targetVolume = targetVolume;
      activeAmbient.masterGain.gain.cancelScheduledValues(now);
      activeAmbient.masterGain.gain.setValueAtTime(
        Math.max(0.0001, activeAmbient.masterGain.gain.value),
        now
      );
      activeAmbient.masterGain.gain.exponentialRampToValueAtTime(targetVolume, now + 1.2);
    } catch {}
    return true;
  }

  try {
    const now = ctx.currentTime;

    // Master limiter (sesi doyurucu yaparken patlama ve bozulmayı sıfırlar)
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, now);
    compressor.knee.setValueAtTime(18, now);
    compressor.ratio.setValueAtTime(4, now);
    compressor.attack.setValueAtTime(0.02, now);
    compressor.release.setValueAtTime(0.25, now);
    compressor.connect(ctx.destination);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(targetVolume, now + 0.65);
    masterGain.connect(compressor);

    // Katedral / Gözlemevi Stereo Reverb
    const reverbConvolver = ctx.createConvolver();
    reverbConvolver.buffer = createCathedralImpulse(ctx, 3.2, 2.7);
    const reverbWet = ctx.createGain();
    reverbWet.gain.setValueAtTime(0.42, now);
    reverbConvolver.connect(reverbWet);
    reverbWet.connect(masterGain);

    // Yaylılar filtresi + yavaş nefes alan LFO modülasyonu
    const stringsBus = ctx.createBiquadFilter();
    stringsBus.type = 'lowpass';
    stringsBus.frequency.setValueAtTime(760, now);
    stringsBus.Q.setValueAtTime(0.7, now);
    stringsBus.connect(masterGain);
    stringsBus.connect(reverbConvolver);

    const lfoOsc = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfoOsc.type = 'sine';
    lfoOsc.frequency.setValueAtTime(0.09, now); // 11 saniyelik yavaş nefes
    lfoGain.gain.setValueAtTime(220, now);
    lfoOsc.connect(lfoGain);
    lfoGain.connect(stringsBus.frequency);
    lfoOsc.start(now);

    // Bas hattı (temiz, sıcak)
    const bassBus = ctx.createBiquadFilter();
    bassBus.type = 'lowpass';
    bassBus.frequency.setValueAtTime(260, now);
    bassBus.connect(masterGain);

    // Arp & Müzik kutusu hattı + stereo yankı
    const harpBus = ctx.createBiquadFilter();
    harpBus.type = 'lowpass';
    harpBus.frequency.setValueAtTime(2400, now);
    harpBus.Q.setValueAtTime(0.4, now);
    harpBus.connect(masterGain);
    harpBus.connect(reverbConvolver);

    const delayNode = ctx.createDelay(1.2);
    delayNode.delayTime.setValueAtTime(0.52, now);
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(1600, now);
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.setValueAtTime(0.32, now);
    const delayWet = ctx.createGain();
    delayWet.gain.setValueAtTime(0.34, now);

    harpBus.connect(delayNode);
    delayNode.connect(delayFilter);
    delayFilter.connect(delayWet);
    delayWet.connect(masterGain);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);

    const activeOscs = new Set<OscillatorNode>();
    let chordIdx = 0;
    let arpStep = 0;

    const engine: AmbientEngine = {
      ctx,
      targetVolume,
      masterGain,
      compressor,
      reverbConvolver,
      reverbWet,
      stringsBus,
      harpBus,
      bassBus,
      delayNode,
      delayFeedback,
      delayFilter,
      lfoOsc,
      lfoGain,
      chordTimer: setInterval(() => {
        if (!activeAmbient || ctx.state !== 'running' || document.hidden) return;
        chordIdx = (chordIdx + 1) % NOCTURNE_PROGRESSION.length;
        arpStep = 0;
        scheduleNocturneChord(engine, NOCTURNE_PROGRESSION[chordIdx]);
      }, 7800),
      arpTimer: setInterval(() => {
        if (!activeAmbient || ctx.state !== 'running' || document.hidden) return;
        const currentChord = NOCTURNE_PROGRESSION[chordIdx];
        // 3/4 Viktoryen vals nefesi: her 6 adımda kısa bir zarif duraksama
        const noteIdx = arpStep % currentChord.harp.length;
        const freq = currentChord.harp[noteIdx];
        const accent = noteIdx === 0 ? 0.24 : noteIdx === 3 ? 0.2 : 0.15;
        scheduleHarpPluck(engine, freq, 0, accent);

        // Ara sıra yumuşak çift ses süslemesi
        if (noteIdx === 2 && Math.random() < 0.45) {
          scheduleHarpPluck(engine, currentChord.harp[(noteIdx + 2) % currentChord.harp.length], 0.34, 0.12);
        }
        arpStep += 1;
      }, 1300),
      activeOscs,
      visibilityHandler: () => {
        if (!activeAmbient) return;
        try {
          const t = activeAmbient.ctx.currentTime;
          if (document.hidden) {
            activeAmbient.masterGain.gain.cancelScheduledValues(t);
            activeAmbient.masterGain.gain.setValueAtTime(
              Math.max(0.0001, activeAmbient.masterGain.gain.value),
              t
            );
            activeAmbient.masterGain.gain.linearRampToValueAtTime(0.0001, t + 0.3);
            setTimeout(() => {
              if (document.hidden && activeAmbient && activeAmbient.ctx.state === 'running') {
                activeAmbient.ctx.suspend().catch(() => {});
              }
            }, 320);
          } else if (ambientDesired) {
            activeAmbient.ctx
              .resume()
              .then(() => {
                if (!activeAmbient || document.hidden || !ambientDesired) return;
                const rt = activeAmbient.ctx.currentTime;
                activeAmbient.masterGain.gain.cancelScheduledValues(rt);
                activeAmbient.masterGain.gain.setValueAtTime(0.0001, rt);
                activeAmbient.masterGain.gain.exponentialRampToValueAtTime(
                  activeAmbient.targetVolume,
                  rt + 1.5
                );
              })
              .catch(() => {});
          }
        } catch {}
      },
    };

    document.addEventListener('visibilitychange', engine.visibilityHandler);
    activeAmbient = engine;

    // Açılış akoru + ilk mistik arp yürüyüşü (açıldığı an hemen duyulur)
    scheduleNocturneChord(engine, NOCTURNE_PROGRESSION[0]);
    scheduleHarpPluck(engine, NOCTURNE_PROGRESSION[0].harp[0], 0.08, 0.26);
    scheduleHarpPluck(engine, NOCTURNE_PROGRESSION[0].harp[2], 0.72, 0.20);

    return true;
  } catch {
    return false;
  }
};

export const unlockAmbientAudio = async (targetVolume = DEFAULT_AMBIENT_VOLUME): Promise<boolean> => {
  ambientDesired = true;
  if (pausedForRecording) return false;
  const ctx = getAudioContext();
  if (!ctx) return false;

  if (ctx.state !== 'running') {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }

  // Bazı tarayıcılarda resume() sözü çözülse bile state 'running' olmayabilir (autoplay kısıtı)
  if ((ctx.state as AudioContextState) !== 'running') return false;
  if (!ambientDesired || pausedForRecording) return false;
  return startCosmicAmbient(targetVolume);
};

/** Sayfa ilk açıldığında tarayıcı izin veriyorsa dokunmadan hemen sesi başlatmayı dener */
export const tryImmediateAutoplayAmbient = async (
  targetVolume = DEFAULT_AMBIENT_VOLUME
): Promise<boolean> => {
  if (typeof window === 'undefined') return false;
  ambientDesired = true;
  if (pausedForRecording) return false;

  const ctx = getAudioContext();
  if (!ctx) return false;

  if (ctx.state === 'running') {
    return startCosmicAmbient(targetVolume);
  }

  // Tarayıcı izin veriyorsa (PWA, yüksek MEI, izinli masaüstü/mobil) anında resume ile başlar
  try {
    await Promise.race([
      ctx.resume(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
    ]);
  } catch {
    return false;
  }

  if ((ctx.state as AudioContextState) === 'running' && ambientDesired && !pausedForRecording) {
    return startCosmicAmbient(targetVolume);
  }
  return false;
};

/** Ses kaydı başlarken arka plan müziğini anında susturur ve AudioContext'i serbest bırakır */
export const pauseCosmicAmbientForRecording = (): void => {
  if (typeof window === 'undefined') return;
  if (!pausedForRecording) {
    wasAmbientActiveBeforeRecording = Boolean(activeAmbient || ambientDesired);
  }
  pausedForRecording = true;
  stopCosmicAmbient();
  if (sharedCtx && sharedCtx.state === 'running') {
    sharedCtx.suspend().catch(() => {});
  }
};

/** Ses kaydı bitince (önceden çalıyorsa) arka plan müziğini yumuşakça geri açar */
export const resumeCosmicAmbientAfterRecording = (): void => {
  if (typeof window === 'undefined') return;
  const shouldResume = wasAmbientActiveBeforeRecording;
  pausedForRecording = false;
  wasAmbientActiveBeforeRecording = false;
  if (shouldResume) {
    unlockAmbientAudio(DEFAULT_AMBIENT_VOLUME).catch(() => {});
  }
};

export const stopCosmicAmbient = (): void => {
  ambientDesired = false;
  if (!activeAmbient) return;

  const engine = activeAmbient;
  activeAmbient = null;

  clearInterval(engine.chordTimer);
  clearInterval(engine.arpTimer);
  document.removeEventListener('visibilitychange', engine.visibilityHandler);

  try {
    const now = engine.ctx.currentTime;
    engine.masterGain.gain.cancelScheduledValues(now);
    engine.masterGain.gain.setValueAtTime(Math.max(0.0001, engine.masterGain.gain.value), now);
    engine.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.08);
  } catch {}

  setTimeout(() => {
    try {
      engine.lfoOsc.stop();
      engine.lfoOsc.disconnect();
      engine.lfoGain.disconnect();
    } catch {}
    engine.activeOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {}
    });
    engine.activeOscs.clear();
    try {
      engine.stringsBus.disconnect();
      engine.harpBus.disconnect();
      engine.bassBus.disconnect();
      engine.reverbConvolver.disconnect();
      engine.reverbWet.disconnect();
      engine.delayNode.disconnect();
      engine.delayFilter.disconnect();
      engine.delayFeedback.disconnect();
      engine.masterGain.disconnect();
      engine.compressor.disconnect();
    } catch {}
  }, 100);
};

export const toggleCosmicAmbient = (enable: boolean): boolean => {
  if (enable) {
    return startCosmicAmbient(DEFAULT_AMBIENT_VOLUME);
  }
  stopCosmicAmbient();
  return false;
};
