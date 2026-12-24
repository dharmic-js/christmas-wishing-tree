/**
 * Continuous polyphonic "Jingle Bells" background music synthesizer using Web Audio API.
 * Plays the complete Verse + Chorus in an endless loop with warm celesta melody,
 * soft harp-like chord accompaniment, and subtle sleigh-bell rhythm during the chorus.
 */

const NOTE_FREQ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5
};

// [noteNameOrNull, beats, optionalChordNotes, isChorus]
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

export function createJingleBellsBGM() {
  let ctx = null;
  let masterGain = null;
  let filterNode = null;
  let timerId = null;
  let stepIndex = 0;
  let nextNoteTime = 0;
  let isEnabled = true;
  let isPlaying = false;

  function ensureContext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;

    ctx = new AC();
    masterGain = ctx.createGain();
    masterGain.gain.value = isEnabled ? 0.58 : 0.0;

    filterNode = ctx.createBiquadFilter();
    filterNode.type = 'lowpass';
    filterNode.frequency.value = 3400;
    filterNode.Q.value = 0.6;

    filterNode.connect(masterGain);
    masterGain.connect(ctx.destination);
    return ctx;
  }

  function playBellVoice(freq, time, durationSec) {
    // Warm celesta/music-box blend: fundamental sine + gentle 2nd harmonic triangle
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.18, time);

    const decay = Math.max(0.28, durationSec * 1.15);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(0.14, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + decay);

    osc1.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(filterNode);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + decay + 0.04);
    osc2.stop(time + decay + 0.04);
  }

  function playHarpChord(notes, time, durationSec) {
    notes.forEach((n, idx) => {
      const freq = NOTE_FREQ[n];
      if (!freq) return;
      const strumTime = time + idx * 0.03;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, strumTime);

      const dur = Math.max(0.6, durationSec);
      g.gain.setValueAtTime(0.0001, strumTime);
      g.gain.exponentialRampToValueAtTime(0.048, strumTime + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, strumTime + dur);

      osc.connect(g);
      g.connect(filterNode);
      osc.start(strumTime);
      osc.stop(strumTime + dur + 0.05);
    });
  }

  function playSleighTick(time) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3950, time);
    osc.frequency.exponentialRampToValueAtTime(2800, time + 0.06);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(0.014, time + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.075);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.09);
  }

  function scheduler() {
    if (!ctx || ctx.state !== 'running' || !isEnabled) return;
    const lookahead = 0.22;

    while (nextNoteTime < ctx.currentTime + lookahead) {
      const [note, beats, chord, isChorus] = JINGLE_BELLS_SCORE[stepIndex];
      const dur = beats * SEC_PER_BEAT;

      if (note && NOTE_FREQ[note]) {
        playBellVoice(NOTE_FREQ[note], nextNoteTime, dur);
      }
      if (chord) {
        playHarpChord(chord, nextNoteTime, dur * 1.4);
      }
      if (isChorus && chord) {
        playSleighTick(nextNoteTime);
      }

      nextNoteTime += dur;
      stepIndex = (stepIndex + 1) % JINGLE_BELLS_SCORE.length;
    }
  }

  async function tryStart() {
    if (!isEnabled) return false;
    const c = ensureContext();
    if (!c) return false;

    if (c.state === 'suspended') {
      try {
        await c.resume();
      } catch {
        return false;
      }
    }

    if (c.state !== 'running') return false;

    if (!isPlaying) {
      isPlaying = true;
      nextNoteTime = c.currentTime + 0.08;
      if (timerId === null) {
        timerId = window.setInterval(scheduler, 60);
      }
      scheduler();
    }
    return true;
  }

  function setEnabled(enabled) {
    isEnabled = enabled;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(enabled ? 0.58 : 0.0, ctx.currentTime, 0.08);
    }
    if (enabled) {
      tryStart();
    }
  }

  function playUnwrapSparkleChime() {
    if (!isEnabled) return;
    const c = ensureContext();
    if (!c || c.state !== 'running') return;
    const now = c.currentTime;
    [NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.C6].forEach((freq, i) => {
      playBellVoice(freq, now + i * 0.055, 0.7);
    });
  }

  return {
    tryStart,
    setEnabled,
    playUnwrapSparkleChime,
    isRunning: () => Boolean(ctx && ctx.state === 'running' && isEnabled),
    isEnabled: () => isEnabled
  };
}
