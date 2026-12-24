/**
 * Continuous polyphonic "Jingle Bells" background music synthesizer.
 * Pre-renders the complete 32-bar Verse + Chorus loop with warm celesta melody,
 * harp chords, sleigh bells, and soft cabin room reverb into a seamless circular
 * WAV Blob played through a native HTMLAudioElement (<audio autoplay loop>),
 * starting immediately on load where browser autoplay policy allows and unlocking
 * smoothly on first interaction otherwise.
 */

const NOTE_FREQ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5
};

const JINGLE_BELLS_SCORE = [
  // ---- VERSE: "Dashing through the snow..." ----
  ['G4', 1, ['C3', 'G3', 'E4'], false], ['E5', 1, null, false], ['D5', 1, null, false], ['C5', 1, null, false],
  ['G4', 3, ['C3', 'G3', 'E4'], false], ['G4', 0.5, null, false], ['G4', 0.5, null, false],
  ['G4', 1, ['C3', 'G3', 'E4'], false], ['E5', 1, null, false], ['D5', 1, null, false], ['C5', 1, null, false],
  ['A4', 4, ['F3', 'C4', 'F4'], false],

  ['A4', 1, ['F3', 'C4', 'F4'], false], ['F5', 1, null, false], ['E5', 1, null, false], ['D5', 1, null, false],
  ['B4', 4, ['G3', 'D4', 'F4'], false],
  ['G5', 1, ['G3', 'D4', 'F4'], false], ['G5', 1, null, false], ['F5', 1, null, false], ['D5', 1, null, false],
  ['E5', 3, ['C3', 'G3', 'E4'], false], [null, 1, null, false],

  ['G4', 1, ['C3', 'G3', 'E4'], false], ['E5', 1, null, false], ['D5', 1, null, false], ['C5', 1, null, false],
  ['G4', 4, ['C3', 'G3', 'E4'], false],
  ['G4', 1, ['C3', 'G3', 'E4'], false], ['E5', 1, null, false], ['D5', 1, null, false], ['C5', 1, null, false],
  ['A4', 3, ['F3', 'C4', 'F4'], false], ['A4', 1, null, false],

  ['A4', 1, ['F3', 'C4', 'F4'], false], ['F5', 1, null, false], ['E5', 1, null, false], ['D5', 1, null, false],
  ['G5', 1, ['C3', 'G3', 'E4'], false], ['G5', 1, null, false], ['G5', 1, null, false], ['G5', 1, null, false],
  ['A5', 1, ['G3', 'D4', 'F4'], false], ['G5', 1, null, false], ['F5', 1, null, false], ['D5', 1, null, false],
  ['C5', 3, ['C3', 'G3', 'E4'], false], [null, 1, null, false],

  // ---- CHORUS: "Jingle bells, jingle bells, jingle all the way..." ----
  ['E5', 1, ['C3', 'G3', 'E4'], true], ['E5', 1, null, true], ['E5', 2, ['G3', 'C4'], true],
  ['E5', 1, ['C3', 'G3', 'E4'], true], ['E5', 1, null, true], ['E5', 2, ['G3', 'C4'], true],
  ['E5', 1, ['C3', 'G3', 'E4'], true], ['G5', 1, null, true], ['C5', 1.5, ['E3', 'C4'], true], ['D5', 0.5, null, true],
  ['E5', 4, ['C3', 'G3', 'E4'], true],

  ['F5', 1, ['F3', 'C4', 'A4'], true], ['F5', 1, null, true], ['F5', 1.5, null, true], ['F5', 0.5, null, true],
  ['F5', 1, ['C3', 'G3', 'E4'], true], ['E5', 1, null, true], ['E5', 1, null, true], ['E5', 0.5, null, true], ['E5', 0.5, null, true],
  ['E5', 1, ['D3', 'A3', 'F4'], true], ['D5', 1, null, true], ['D5', 1, null, true], ['E5', 1, null, true],
  ['D5', 2, ['G3', 'D4', 'B4'], true], ['G5', 2, ['G3', 'B3', 'D4'], true],

  ['E5', 1, ['C3', 'G3', 'E4'], true], ['E5', 1, null, true], ['E5', 2, ['G3', 'C4'], true],
  ['E5', 1, ['C3', 'G3', 'E4'], true], ['E5', 1, null, true], ['E5', 2, ['G3', 'C4'], true],
  ['E5', 1, ['C3', 'G3', 'E4'], true], ['G5', 1, null, true], ['C5', 1.5, ['E3', 'C4'], true], ['D5', 0.5, null, true],
  ['E5', 4, ['C3', 'G3', 'E4'], true],

  ['F5', 1, ['F3', 'C4', 'A4'], true], ['F5', 1, null, true], ['F5', 1.5, null, true], ['F5', 0.5, null, true],
  ['F5', 1, ['C3', 'G3', 'E4'], true], ['E5', 1, null, true], ['E5', 1, null, true], ['E5', 0.5, null, true], ['E5', 0.5, null, true],
  ['G5', 1, ['G3', 'D4', 'B4'], true], ['G5', 1, null, true], ['F5', 1, null, true], ['D5', 1, null, true],
  ['C5', 4, ['C3', 'G3', 'E4'], true]
];

const BPM = 114;
const SEC_PER_BEAT = 60 / BPM;
const SAMPLE_RATE = 22050;

function renderJingleBellsWavUrl() {
  const totalBeats = JINGLE_BELLS_SCORE.reduce((acc, row) => acc + row[1], 0);
  const totalSamples = Math.round(totalBeats * SEC_PER_BEAT * SAMPLE_RATE);
  const dry = new Float32Array(totalSamples);

  const mixBell = (startSec, freq, durSec, peak = 0.22) => {
    const startIdx = Math.floor(startSec * SAMPLE_RATE);
    const len = Math.floor((durSec * 1.25 + 0.3) * SAMPLE_RATE);
    const attack = Math.max(1, Math.floor(0.014 * SAMPLE_RATE));
    for (let i = 0; i < len; i++) {
      const idx = (startIdx + i) % totalSamples;
      const t = i / SAMPLE_RATE;
      const env = i < attack ? i / attack : Math.exp(-3.4 * (t / Math.max(0.28, durSec)));
      const s =
        Math.sin(2 * Math.PI * freq * t) * 0.8 +
        Math.sin(2 * Math.PI * freq * 2 * t) * 0.16 * Math.exp(-6 * t) +
        Math.sin(2 * Math.PI * freq * 3 * t) * 0.04 * Math.exp(-10 * t);
      dry[idx] += s * env * peak;
    }
  };

  const mixHarp = (startSec, freq, durSec, peak = 0.075) => {
    const startIdx = Math.floor(startSec * SAMPLE_RATE);
    const len = Math.floor((durSec * 1.45 + 0.25) * SAMPLE_RATE);
    const attack = Math.max(1, Math.floor(0.02 * SAMPLE_RATE));
    for (let i = 0; i < len; i++) {
      const idx = (startIdx + i) % totalSamples;
      const t = i / SAMPLE_RATE;
      const env = i < attack ? i / attack : Math.exp(-2.6 * (t / Math.max(0.5, durSec)));
      const s = Math.sin(2 * Math.PI * freq * t) * 0.85 + Math.sin(2 * Math.PI * freq * 2 * t) * 0.12;
      dry[idx] += s * env * peak;
    }
  };

  const mixSleigh = (startSec) => {
    const startIdx = Math.floor(startSec * SAMPLE_RATE);
    const len = Math.floor(0.08 * SAMPLE_RATE);
    for (let i = 0; i < len; i++) {
      const idx = (startIdx + i) % totalSamples;
      const t = i / SAMPLE_RATE;
      const env = Math.exp(-42 * t);
      const s = Math.sin(2 * Math.PI * 3650 * t) + 0.6 * Math.sin(2 * Math.PI * 4820 * t);
      dry[idx] += s * env * 0.024;
    }
  };

  let curBeat = 0;
  for (const [note, beats, chord, isChorus] of JINGLE_BELLS_SCORE) {
    const startSec = curBeat * SEC_PER_BEAT;
    const durSec = beats * SEC_PER_BEAT;
    if (note && NOTE_FREQ[note]) {
      mixBell(startSec, NOTE_FREQ[note], durSec);
    }
    if (chord) {
      chord.forEach((cn, ci) => {
        if (NOTE_FREQ[cn]) {
          mixHarp(startSec + ci * 0.025, NOTE_FREQ[cn], durSec);
        }
      });
    }
    if (isChorus && chord) {
      mixSleigh(startSec);
    }
    curBeat += beats;
  }

  // Subtle circular cabin-room reflection taps for cozy warmth
  const taps = [
    [Math.floor(0.045 * SAMPLE_RATE), 0.2],
    [Math.floor(0.095 * SAMPLE_RATE), 0.12],
    [Math.floor(0.165 * SAMPLE_RATE), 0.07]
  ];
  const wet = new Float32Array(totalSamples);
  for (let i = 0; i < totalSamples; i++) {
    let val = dry[i];
    for (const [delay, gain] of taps) {
      val += dry[(i - delay + totalSamples) % totalSamples] * gain;
    }
    wet[i] = Math.max(-0.96, Math.min(0.96, val));
  }

  // Encode 16-bit mono PCM WAV buffer
  const dataBytes = totalSamples * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    view.setInt16(offset, Math.round(wet[i] * 32767), true);
    offset += 2;
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

export function createJingleBellsBGM(options = {}) {
  let audioEl = null;
  let audioUrl = null;
  let chimeCtx = null;
  let isEnabled = true;

  function ensureAudioElement() {
    if (audioEl) return audioEl;
    if (typeof Audio === 'undefined' || typeof Blob === 'undefined') return null;

    audioUrl = renderJingleBellsWavUrl();
    audioEl = new Audio(audioUrl);
    audioEl.id = 'jingleBellsAudio';
    audioEl.loop = true;
    audioEl.autoplay = true;
    audioEl.preload = 'auto';
    audioEl.volume = 0.56;
    audioEl.playsInline = true;
    if (typeof document !== 'undefined' && document.body) {
      audioEl.style.display = 'none';
      document.body.appendChild(audioEl);
    }
    return audioEl;
  }

  async function tryStart() {
    if (!isEnabled) return false;
    const el = ensureAudioElement();
    if (!el) return false;

    if (!el.paused) return true;
    try {
      await el.play();
      return !el.paused;
    } catch {
      return false;
    }
  }

  function setEnabled(enabled) {
    isEnabled = enabled;
    const el = ensureAudioElement();
    if (!el) return;
    if (enabled) {
      el.volume = 0.56;
      tryStart();
    } else {
      el.pause();
    }
  }

  function playUnwrapSparkleChime() {
    if (!isEnabled) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!chimeCtx) chimeCtx = new AC();
    if (chimeCtx.state === 'suspended') {
      chimeCtx.resume().catch(() => {});
    }
    if (chimeCtx.state !== 'running') return;

    const now = chimeCtx.currentTime;
    [NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.C6].forEach((freq, i) => {
      const osc = chimeCtx.createOscillator();
      const g = chimeCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      g.gain.setValueAtTime(0.0001, now + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.085, now + i * 0.055 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.65);
      osc.connect(g);
      g.connect(chimeCtx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.7);
    });
  }

  // Trigger eager preload/autoplay attempt immediately when module initializes
  const el = ensureAudioElement();
  if (el) {
    el.addEventListener('play', () => options?.onStateChange?.());
    el.addEventListener('pause', () => options?.onStateChange?.());
  }

  return {
    tryStart,
    setEnabled,
    playUnwrapSparkleChime,
    isRunning: () => Boolean(audioEl && !audioEl.paused && isEnabled),
    isEnabled: () => isEnabled
  };
}
