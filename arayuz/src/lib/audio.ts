// Web Audio API - Kozmik Ses & Rahatlatıcı Arka Plan Müziği Motoru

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
// 1. ANLIK SESLER (TON & ÇAN)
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

    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.05, duration));

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + Math.max(0.06, duration));
  } catch {}
};

export const playCosmicChime = (soundEnabled: boolean = true): void => {
  if (!soundEnabled) return;
  const chord = [432, 540, 648, 864];
  chord.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 'sine', 2.0, soundEnabled), i * 150);
  });
};

// -------------------------------------------------------------
// 2. RAHATLATICI ÜRETİMSEL ARKA PLAN MÜZİĞİ (PAD + FELT PİYANO)
// -------------------------------------------------------------
interface AmbientEngine {
  ctx: AudioContext;
  targetVolume: number;
  masterGain: GainNode;
  padFilter: BiquadFilterNode;
  melodyFilter: BiquadFilterNode;
  delayNode: DelayNode;
  delayFeedback: GainNode;
  delayFilter: BiquadFilterNode;
  chordTimer: ReturnType<typeof setInterval>;
  melodyTimer: ReturnType<typeof setInterval>;
  activeOscs: Set<OscillatorNode>;
  visibilityHandler: () => void;
}

// Akor dizisi: Dm9 -> Bbmaj7 -> Fmaj7 -> C6/9
const CHORD_PROGRESSION: number[][] = [
  [146.83, 220.0, 329.63, 349.23], // Dm9
  [116.54, 174.61, 220.0, 293.66], // Bbmaj7
  [174.61, 261.63, 329.63, 440.0], // Fmaj7
  [130.81, 196.0, 220.0, 293.66],  // C6/9
];

// Uyumlu D minör / F majör pentatonik melodi notaları
const MELODY_SCALE: number[] = [
  293.66, // D4
  349.23, // F4
  392.0,  // G4
  440.0,  // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
];

let activeAmbient: AmbientEngine | null = null;
let ambientDesired = false;

const schedulePadChord = (engine: AmbientEngine, chordFreqs: number[]): void => {
  const { ctx, padFilter, activeOscs } = engine;
  if (ctx.state !== 'running') return;

  try {
    const now = ctx.currentTime;
    const attack = 3.2;
    const sustain = 5.8;
    const release = 3.6;
    const total = attack + sustain + release;
    const perVoicePeak = 0.085;

    chordFreqs.forEach((freq) => {
      [-3.5, 3.5].forEach((detuneCents) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detuneCents, now);

        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.linearRampToValueAtTime(perVoicePeak, now + attack);
        voiceGain.gain.setValueAtTime(perVoicePeak, now + attack + sustain);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + total);

        osc.connect(voiceGain);
        voiceGain.connect(padFilter);

        activeOscs.add(osc);
        osc.onended = () => {
          activeOscs.delete(osc);
          try {
            osc.disconnect();
            voiceGain.disconnect();
          } catch {}
        };

        osc.start(now);
        osc.stop(now + total + 0.08);
      });
    });
  } catch {}
};

const scheduleMelodyNote = (engine: AmbientEngine, freq: number, delayOffset = 0, peakGain = 0.2): void => {
  const { ctx, melodyFilter, activeOscs } = engine;
  if (ctx.state !== 'running') return;

  try {
    const start = ctx.currentTime + delayOffset;
    const attack = 0.08;
    const decay = 4.2;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, start);
    noteGain.gain.linearRampToValueAtTime(peakGain, start + attack);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);

    const fundamental = ctx.createOscillator();
    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, start);

    const warmth = ctx.createOscillator();
    warmth.type = 'triangle';
    warmth.frequency.setValueAtTime(freq, start);

    const warmthGain = ctx.createGain();
    warmthGain.gain.setValueAtTime(0.18, start);

    fundamental.connect(noteGain);
    warmth.connect(warmthGain);
    warmthGain.connect(noteGain);
    noteGain.connect(melodyFilter);

    [fundamental, warmth].forEach((osc) => {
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

    warmth.onended = () => {
      activeOscs.delete(warmth);
      try {
        warmth.disconnect();
        warmthGain.disconnect();
        noteGain.disconnect();
      } catch {}
    };
  } catch {}
};

export const startCosmicAmbient = (targetVolume = 0.045): boolean => {
  if (typeof window === 'undefined') return false;
  ambientDesired = true;

  const ctx = getAudioContext();
  if (!ctx) return false;

  if (ctx.state !== 'running') {
    return false;
  }

  if (activeAmbient) {
    try {
      const now = activeAmbient.ctx.currentTime;
      activeAmbient.masterGain.gain.cancelScheduledValues(now);
      activeAmbient.masterGain.gain.setValueAtTime(
        Math.max(0.0001, activeAmbient.masterGain.gain.value),
        now
      );
      activeAmbient.masterGain.gain.exponentialRampToValueAtTime(targetVolume, now + 1.5);
    } catch {}
    return true;
  }

  try {
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(targetVolume, now + 2.8);
    masterGain.connect(ctx.destination);

    // Sıcak kadifemsi pad filtresi
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(520, now);
    padFilter.Q.setValueAtTime(0.6, now);
    padFilter.connect(masterGain);

    // Yumuşak felt piyano filtresi + hafif yankı halkası
    const melodyFilter = ctx.createBiquadFilter();
    melodyFilter.type = 'lowpass';
    melodyFilter.frequency.setValueAtTime(1400, now);
    melodyFilter.Q.setValueAtTime(0.5, now);

    const dryGain = ctx.createGain();
    dryGain.gain.setValueAtTime(0.75, now);
    melodyFilter.connect(dryGain);
    dryGain.connect(masterGain);

    const delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.setValueAtTime(0.42, now);

    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(1400, now);

    const delayFeedback = ctx.createGain();
    delayFeedback.gain.setValueAtTime(0.28, now);

    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(0.32, now);

    melodyFilter.connect(delayNode);
    delayNode.connect(delayFilter);
    delayFilter.connect(wetGain);
    wetGain.connect(masterGain);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);

    const activeOscs = new Set<OscillatorNode>();
    let chordIdx = 0;
    let lastMelodyIdx = 2;

    const engine: AmbientEngine = {
      ctx,
      targetVolume,
      masterGain,
      padFilter,
      melodyFilter,
      delayNode,
      delayFeedback,
      delayFilter,
      chordTimer: setInterval(() => {
        if (!activeAmbient || ctx.state !== 'running' || document.hidden) return;
        chordIdx = (chordIdx + 1) % CHORD_PROGRESSION.length;
        schedulePadChord(engine, CHORD_PROGRESSION[chordIdx]);
      }, 9000),
      melodyTimer: setInterval(() => {
        if (!activeAmbient || ctx.state !== 'running' || document.hidden) return;
        // Arada doğal nefes boşluğu bırak
        if (Math.random() < 0.22) return;

        const step = Math.floor(Math.random() * 5) - 2; // -2 .. +2 arası yumuşak yürüyüş
        lastMelodyIdx = Math.max(0, Math.min(MELODY_SCALE.length - 1, lastMelodyIdx + step));
        scheduleMelodyNote(engine, MELODY_SCALE[lastMelodyIdx], 0, 0.2);

        // Bazen ikinci bir hafif nota ile yumuşak arpej
        if (Math.random() < 0.25) {
          const nextIdx = (lastMelodyIdx + 2) % MELODY_SCALE.length;
          scheduleMelodyNote(engine, MELODY_SCALE[nextIdx], 0.48, 0.13);
        }
      }, 3200),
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
                  rt + 1.8
                );
              })
              .catch(() => {});
          }
        } catch {}
      },
    };

    document.addEventListener('visibilitychange', engine.visibilityHandler);
    activeAmbient = engine;

    // Açılış akoru + ilk yumuşak piyano notası
    schedulePadChord(engine, CHORD_PROGRESSION[0]);
    scheduleMelodyNote(engine, MELODY_SCALE[3], 1.1, 0.18);

    return true;
  } catch {
    return false;
  }
};

export const unlockAmbientAudio = async (targetVolume = 0.045): Promise<boolean> => {
  ambientDesired = true;
  const ctx = getAudioContext();
  if (!ctx) return false;

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }

  if (!ambientDesired) return false;
  return startCosmicAmbient(targetVolume);
};

export const stopCosmicAmbient = (): void => {
  ambientDesired = false;
  if (!activeAmbient) return;

  const engine = activeAmbient;
  activeAmbient = null;

  clearInterval(engine.chordTimer);
  clearInterval(engine.melodyTimer);
  document.removeEventListener('visibilitychange', engine.visibilityHandler);

  try {
    const now = engine.ctx.currentTime;
    engine.masterGain.gain.cancelScheduledValues(now);
    engine.masterGain.gain.setValueAtTime(Math.max(0.0001, engine.masterGain.gain.value), now);
    engine.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.08);
  } catch {}

  setTimeout(() => {
    engine.activeOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {}
    });
    engine.activeOscs.clear();
    try {
      engine.padFilter.disconnect();
      engine.melodyFilter.disconnect();
      engine.delayNode.disconnect();
      engine.delayFilter.disconnect();
      engine.delayFeedback.disconnect();
      engine.masterGain.disconnect();
    } catch {}
  }, 100);
};

export const toggleCosmicAmbient = (enable: boolean): boolean => {
  if (enable) {
    return startCosmicAmbient(0.045);
  }
  stopCosmicAmbient();
  return false;
};
