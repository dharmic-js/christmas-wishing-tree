/**
 * Synthesizes gentle celesta / music-box chimes with Web Audio API
 * when the user clicks ornaments, requiring zero external audio files.
 */

const CELESTA_NOTES = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  987.77, // B5
  1046.5  // C6
];

let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playOrnamentChime(index = 0, enabled = true) {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const baseFreq = CELESTA_NOTES[index % CELESTA_NOTES.length];
  const harmonicFreq = baseFreq * 1.5; // gentle fifth shimmer
  const now = ctx.currentTime;

  triggerBellNote(ctx, baseFreq, now, 0.08, 1.35);
  triggerBellNote(ctx, harmonicFreq, now + 0.06, 0.04, 1.15);
}

function triggerBellNote(ctx, freq, startTime, peakGain, duration) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}
