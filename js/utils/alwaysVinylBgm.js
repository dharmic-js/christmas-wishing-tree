// Warm Neo-Soul Vinyl Instrumental Engine inspired by "Always" (A Major, ~68 BPM)
// Synthesizes a circular 8-bar Rhodes electric piano, bass, vocal-register melody motif,
// and soft vinyl crackle WAV Blob so <audio autoplay loop> streams continuously at 0% CPU overhead.

// Note frequencies (Hz) in A Major
const NOTE = {
  D2: 73.42,
  E2: 82.41,
  Fs2: 92.50,
  Gs2: 103.83,
  A2: 110.00,
  B2: 123.47,
  Cs3: 138.59,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.00,
  Gs3: 207.65,
  A3: 220.00,
  B3: 246.94,
  Cs4: 277.18,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  Gs4: 415.30,
  A4: 440.00,
  B4: 493.88,
  Cs5: 554.37,
  D5: 587.33,
  E5: 659.25,
};

const BPM = 68;
const BEAT_SEC = 60 / BPM; // ~0.88235s per beat
const BARS = 8;
const TOTAL_BEATS = BARS * 4; // 32 beats (~28.235s circular loop)

// Warm 8-bar progression inspired by "Always":
// Amaj7 | C#m7/G# | F#m7 | Dmaj7 -> Dm6 | Amaj7 | C#m7/G# | Bm7 -> F#m7 | Dmaj7 -> E9sus4
const CHORDS = [
  // [startBeat, durationBeats, bassFreq, chordFreqs]
  [0, 4.0, NOTE.A2, [NOTE.E3, NOTE.Gs3, NOTE.Cs4, NOTE.E4]],
  [4, 4.0, NOTE.Gs2, [NOTE.E3, NOTE.B3, NOTE.Cs4, NOTE.Gs4]],
  [8, 4.0, NOTE.Fs2, [NOTE.Cs3, NOTE.E3, NOTE.A3, NOTE.Cs4]],
  [12, 2.0, NOTE.D2, [NOTE.Fs3, NOTE.A3, NOTE.Cs4, NOTE.E4]],
  [14, 2.0, NOTE.D2, [NOTE.F3, NOTE.B3, NOTE.D4, NOTE.A4]],

  [16, 4.0, NOTE.A2, [NOTE.E3, NOTE.Gs3, NOTE.Cs4, NOTE.E4]],
  [20, 4.0, NOTE.Gs2, [NOTE.E3, NOTE.B3, NOTE.Cs4, NOTE.Gs4]],
  [24, 2.0, NOTE.B2, [NOTE.Fs3, NOTE.A3, NOTE.D4]],
  [26, 2.0, NOTE.Fs2, [NOTE.Cs3, NOTE.E3, NOTE.A3, NOTE.Cs4]],
  [28, 2.0, NOTE.D2, [NOTE.Fs3, NOTE.A3, NOTE.Cs4]],
  [30, 2.0, NOTE.E2, [NOTE.D3, NOTE.Fs3, NOTE.A3, NOTE.B3]],
];

// Gentle soulful electric-piano lead melody across the 32 beats
const MELODY = [
  [0.5, 0.75, NOTE.Cs5],
  [1.25, 0.75, NOTE.B4],
  [2.0, 1.5, NOTE.A4],
  [3.5, 0.5, NOTE.E4],

  [4.5, 1.0, NOTE.Gs4],
  [5.5, 0.75, NOTE.A4],
  [6.25, 1.25, NOTE.B4],

  [8.25, 0.75, NOTE.Cs5],
  [9.0, 0.75, NOTE.B4],
  [9.75, 1.0, NOTE.A4],
  [10.75, 1.0, NOTE.E4],

  [12.25, 1.25, NOTE.Fs4],
  [14.25, 1.5, NOTE.F4],

  [16.5, 0.75, NOTE.Cs5],
  [17.25, 0.75, NOTE.E5],
  [18.0, 1.5, NOTE.Cs5],
  [19.5, 0.5, NOTE.B4],

  [20.25, 1.25, NOTE.Gs4],
  [21.75, 1.5, NOTE.Cs5],

  [24.5, 1.0, NOTE.D5],
  [25.5, 0.5, NOTE.Cs5],
  [26.25, 1.25, NOTE.A4],

  [28.25, 1.25, NOTE.Fs4],
  [30.0, 1.75, NOTE.Gs4],
];

function encodeWavBlob(samples, sampleRate) {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function addCircularTone(buf, totalSamples, sampleRate, startSec, durSec, freq, amp, fn) {
  const count = Math.floor(durSec * sampleRate);
  const startIdx = Math.floor(startSec * sampleRate);
  for (let i = 0; i < count; i++) {
    const t = i / sampleRate;
    const idx = (startIdx + i) % totalSamples;
    buf[idx] += fn(t, durSec, freq) * amp;
  }
}

// Warm Rhodes electric piano chord voice (fundamental + 2nd harmonic + gentle bell tine)
function rhodesChordSample(t, dur, freq) {
  const attack = Math.min(1, t / 0.032);
  const release = t > dur - 0.14 ? Math.max(0, (dur - t) / 0.14) : 1;
  const decay = Math.exp(-t * 0.65);
  const tineEnv = Math.exp(-t * 8.5);
  const body =
    Math.sin(2 * Math.PI * freq * t) +
    0.22 * Math.sin(4 * Math.PI * freq * t) * Math.exp(-t * 1.4) +
    0.16 * Math.sin(2 * Math.PI * (freq * 1.003) * t);
  const tine = 0.08 * Math.sin(2 * Math.PI * freq * 4 * t) * tineEnv;
  // Soft tremolo sway characteristic of vintage Rhodes
  const tremolo = 0.88 + 0.12 * Math.sin(2 * Math.PI * 2.6 * t);
  return (body + tine) * attack * decay * release * tremolo;
}

// Warm fingerstyle bass note
function bassSample(t, dur, freq) {
  const attack = Math.min(1, t / 0.025);
  const release = t > dur - 0.12 ? Math.max(0, (dur - t) / 0.12) : 1;
  const decay = Math.exp(-t * 0.8);
  const sub =
    Math.sin(2 * Math.PI * freq * t) +
    0.35 * Math.sin(4 * Math.PI * freq * t) * Math.exp(-t * 2.2);
  return sub * attack * decay * release;
}

// Gentle soulful electric-piano melody voice
function melodySample(t, dur, freq) {
  const attack = Math.min(1, t / 0.022);
  const release = t > dur - 0.12 ? Math.max(0, (dur - t) / 0.12) : 1;
  const decay = Math.exp(-t * 1.25);
  const vib = 1 + 0.0022 * Math.sin(2 * Math.PI * 4.4 * t) * Math.min(1, t * 2);
  const sig =
    Math.sin(2 * Math.PI * freq * vib * t) +
    0.26 * Math.sin(4 * Math.PI * freq * t) * Math.exp(-t * 2.0) +
    0.1 * Math.sin(6 * Math.PI * freq * t) * Math.exp(-t * 6.5);
  return sig * attack * decay * release;
}

function buildAlwaysVinylWavUrl() {
  const sampleRate = 22050;
  const totalSec = TOTAL_BEATS * BEAT_SEC;
  const totalSamples = Math.floor(totalSec * sampleRate);
  const buf = new Float32Array(totalSamples);

  // 1. Chords + warm bass foundation
  for (const [beatStart, beatDur, bassFreq, chordFreqs] of CHORDS) {
    const startSec = beatStart * BEAT_SEC;
    const durSec = beatDur * BEAT_SEC + 0.25; // slight overlap for smooth legato pedal tail

    addCircularTone(buf, totalSamples, sampleRate, startSec, durSec, bassFreq, 0.20, bassSample);

    // Subtle human-feel strum stagger across chord tones (0ms, 18ms, 36ms, 54ms)
    chordFreqs.forEach((cf, idx) => {
      addCircularTone(
        buf,
        totalSamples,
        sampleRate,
        startSec + idx * 0.018,
        durSec,
        cf,
        0.078,
        rhodesChordSample
      );
    });
  }

  // 2. Lyrical melody notes
  for (const [beatStart, beatDur, freq] of MELODY) {
    const startSec = beatStart * BEAT_SEC;
    const durSec = beatDur * BEAT_SEC + 0.28;
    addCircularTone(buf, totalSamples, sampleRate, startSec, durSec, freq, 0.125, melodySample);
  }

  // 3. Soft nostalgic vinyl surface warmth & light dust crackles (zero seam loop)
  let seed = 0x51a9c3;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  let brownNoise = 0;
  for (let i = 0; i < totalSamples; i++) {
    const white = rand() * 2 - 1;
    brownNoise = brownNoise * 0.96 + white * 0.04;
    buf[i] += brownNoise * 0.025;

    // Occasional gentle dust pop every ~0.45s on average
    if (rand() < 0.00011 && i + 12 < totalSamples && i > 200 && i < totalSamples - 200) {
      const popAmp = 0.015 + rand() * 0.02;
      for (let k = 0; k < 8; k++) {
        buf[i + k] += popAmp * Math.exp(-k * 0.65) * (k === 0 ? 1 : -0.4);
      }
    }
  }

  // 4. Soft warm saturation so peaks never clip
  for (let i = 0; i < totalSamples; i++) {
    buf[i] = Math.tanh(buf[i] * 0.88) * 0.86;
  }

  const blob = encodeWavBlob(buf, sampleRate);
  return URL.createObjectURL(blob);
}

/**
 * Creates and starts the continuous "Always"-inspired vinyl instrumental loop.
 */
export function createAlwaysVinylBGM() {
  let audioEl = null;
  let blobUrl = null;
  let audioCtx = null;
  let isPlaying = false;
  let userPaused = false;
  let waitingForGesture = false;
  let initialized = false;
  let lastAutoUnlockAt = 0;
  const listeners = new Set();

  function notify() {
    listeners.forEach((cb) => {
      try {
        cb({ playing: isPlaying, waitingForGesture, userPaused });
      } catch {
        // Ignore subscriber error
      }
    });
  }

  function ensureAudioElement() {
    if (audioEl) return audioEl;
    blobUrl = buildAlwaysVinylWavUrl();
    audioEl = document.createElement('audio');
    audioEl.id = 'vinylBgmAudio';
    audioEl.src = blobUrl;
    audioEl.loop = true;
    audioEl.autoplay = true;
    audioEl.volume = 0.56;
    audioEl.preload = 'auto';
    audioEl.setAttribute('playsinline', '');
    audioEl.style.display = 'none';
    if (document.body) {
      document.body.appendChild(audioEl);
    }

    audioEl.addEventListener('play', () => {
      isPlaying = true;
      waitingForGesture = false;
      notify();
    });
    audioEl.addEventListener('pause', () => {
      isPlaying = false;
      notify();
    });

    return audioEl;
  }

  function attemptPlay() {
    if (userPaused) return false;
    const el = ensureAudioElement();
    try {
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          isPlaying = true;
          waitingForGesture = false;
          notify();
        }).catch(() => {
          if (!userPaused) {
            waitingForGesture = true;
            isPlaying = false;
            notify();
          }
        });
      }
      return true;
    } catch {
      waitingForGesture = true;
      notify();
      return false;
    }
  }

  function onFirstInteraction(e) {
    if (userPaused || isPlaying) return;
    if (e?.target?.closest && e.target.closest('#bgmToggle')) return;
    lastAutoUnlockAt = performance.now();
    attemptPlay();
  }

  function init() {
    if (initialized) return;
    initialized = true;
    ensureAudioElement();
    attemptPlay();

    const events = ['pointerdown', 'keydown', 'touchstart'];
    events.forEach((ev) => {
      window.addEventListener(ev, onFirstInteraction, { passive: true });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !userPaused && !isPlaying) {
        attemptPlay();
      }
    });
  }

  function start() {
    userPaused = false;
    init();
    attemptPlay();
  }

  function stop() {
    userPaused = true;
    waitingForGesture = false;
    if (audioEl) {
      audioEl.pause();
    }
    isPlaying = false;
    notify();
  }

  function toggle() {
    // Prevent a first-gesture pointerdown unlock + immediate pointerup/click double-flip
    if (performance.now() - lastAutoUnlockAt < 450 && isPlaying) {
      return isPlaying;
    }
    if (isPlaying || (!userPaused && waitingForGesture)) {
      if (waitingForGesture && !isPlaying) {
        start();
      } else {
        stop();
      }
    } else {
      start();
    }
    return isPlaying;
  }

  /**
   * Plays a gentle A-major harp/sparkle arpeggio when unwrapping a gift,
   * harmonizing naturally with the "Always" key center.
   */
  function playUnwrapSparkleChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      const notes = [880.0, 1108.73, 1318.51, 1661.22]; // A5, C#6, E6, G#6
      const base = audioCtx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const t = base + idx * 0.055;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.036, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    } catch {
      // Ignore if AudioContext unavailable
    }
  }

  return {
    init,
    start,
    stop,
    toggle,
    isPlaying: () => isPlaying,
    isUserPaused: () => userPaused,
    needsGesture: () => waitingForGesture && !isPlaying,
    onStateChange: (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    playUnwrapSparkleChime,
  };
}
