// Official "Always" by Daniel Caesar Audio Engine
// Primary stream: Official DanielCaesarVEVO YouTube upload ("pKFd12id5oQ") via YouTube IFrame Player API.
// Fallbacks: Official Apple/iTunes AAC preview stream -> Local circular A-Major WAV loop if offline/blocked.

const YT_VIDEO_ID = 'pKFd12id5oQ'; // Daniel Caesar - Always (Official Audio)
const ITUNES_OFFICIAL_PREVIEW_URL =
  'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/29/94/e4/2994e49b-8613-f5bb-8533-7cf13de92630/mzaf_12958362463531140094.plus.aac.p.m4a';

// Local offline circular WAV backup constants (A Major, ~68 BPM)
const NOTE = {
  D2: 73.42, E2: 82.41, Fs2: 92.50, Gs2: 103.83, A2: 110.00, B2: 123.47,
  Cs3: 138.59, D3: 146.83, E3: 164.81, F3: 174.61, Fs3: 185.00, Gs3: 207.65,
  A3: 220.00, B3: 246.94, Cs4: 277.18, D4: 293.66, E4: 329.63, F4: 349.23,
  Fs4: 369.99, Gs4: 415.30, A4: 440.00, B4: 493.88, Cs5: 554.37, D5: 587.33,
  E5: 659.25,
};
const BEAT_SEC = 60 / 68;
const TOTAL_BEATS = 32;
const CHORDS = [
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
const MELODY = [
  [0.5, 0.75, NOTE.Cs5], [1.25, 0.75, NOTE.B4], [2.0, 1.5, NOTE.A4], [3.5, 0.5, NOTE.E4],
  [4.5, 1.0, NOTE.Gs4], [5.5, 0.75, NOTE.A4], [6.25, 1.25, NOTE.B4],
  [8.25, 0.75, NOTE.Cs5], [9.0, 0.75, NOTE.B4], [9.75, 1.0, NOTE.A4], [10.75, 1.0, NOTE.E4],
  [12.25, 1.25, NOTE.Fs4], [14.25, 1.5, NOTE.F4],
  [16.5, 0.75, NOTE.Cs5], [17.25, 0.75, NOTE.E5], [18.0, 1.5, NOTE.Cs5], [19.5, 0.5, NOTE.B4],
  [20.25, 1.25, NOTE.Gs4], [21.75, 1.5, NOTE.Cs5],
  [24.5, 1.0, NOTE.D5], [25.5, 0.5, NOTE.Cs5], [26.25, 1.25, NOTE.A4],
  [28.25, 1.25, NOTE.Fs4], [30.0, 1.75, NOTE.Gs4],
];

function encodeWavBlob(samples, sampleRate) {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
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

function buildOfflineWavFallbackUrl() {
  const sampleRate = 22050;
  const totalSamples = Math.floor(TOTAL_BEATS * BEAT_SEC * sampleRate);
  const buf = new Float32Array(totalSamples);
  const addTone = (startSec, durSec, freq, amp, fn) => {
    const count = Math.floor(durSec * sampleRate);
    const startIdx = Math.floor(startSec * sampleRate);
    for (let i = 0; i < count; i++) {
      buf[(startIdx + i) % totalSamples] += fn(i / sampleRate, durSec, freq) * amp;
    }
  };
  const rhodes = (t, dur, f) => {
    const env = Math.min(1, t / 0.03) * Math.exp(-t * 0.65) * (t > dur - 0.14 ? Math.max(0, (dur - t) / 0.14) : 1);
    return (Math.sin(2 * Math.PI * f * t) + 0.22 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 1.4)) * env;
  };
  const lead = (t, dur, f) => {
    const env = Math.min(1, t / 0.02) * Math.exp(-t * 1.2) * (t > dur - 0.12 ? Math.max(0, (dur - t) / 0.12) : 1);
    return (Math.sin(2 * Math.PI * f * t) + 0.24 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 2)) * env;
  };
  for (const [b, d, bass, chord] of CHORDS) {
    const s = b * BEAT_SEC;
    const dur = d * BEAT_SEC + 0.22;
    addTone(s, dur, bass, 0.2, rhodes);
    chord.forEach((f, idx) => addTone(s + idx * 0.018, dur, f, 0.075, rhodes));
  }
  for (const [b, d, f] of MELODY) {
    addTone(b * BEAT_SEC, d * BEAT_SEC + 0.24, f, 0.12, lead);
  }
  for (let i = 0; i < totalSamples; i++) {
    buf[i] = Math.tanh(buf[i] * 0.88) * 0.86;
  }
  return URL.createObjectURL(encodeWavBlob(buf, sampleRate));
}

let ytApiPromise = null;
function loadYouTubeIframeAPI() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('No DOM'));
  }
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    const timer = window.setTimeout(() => {
      reject(new Error('YouTube IFrame API load timed out'));
    }, 6000);

    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') {
        try {
          prevReady();
        } catch {
          // Ignore prior handler failure
        }
      }
      window.clearTimeout(timer);
      resolve(window.YT);
    };

    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error('YouTube IFrame API script failed to load'));
    };
    const targetParent = document.head || document.body;
    if (targetParent && typeof targetParent.appendChild === 'function') {
      targetParent.appendChild(script);
    } else {
      window.clearTimeout(timer);
      reject(new Error('Cannot append YouTube API script'));
    }
  });

  return ytApiPromise;
}

/**
 * Plays "Always" by Daniel Caesar via YouTube's official embeddable upload ("pKFd12id5oQ"),
 * gracefully falling back to the official Apple/iTunes stream or offline synth if unavailable.
 */
export function createAlwaysVinylBGM() {
  let ytPlayer = null;
  let ytReady = false;
  let fallbackAudioEl = null;
  let activeTier = 'youtube'; // 'youtube' | 'itunes' | 'offline-wav'
  let audioCtx = null;
  let isPlaying = false;
  let userPaused = false;
  let waitingForGesture = false;
  let initialized = false;
  let lastAutoUnlockAt = -Infinity;
  let gestureCheckTimer = null;
  const listeners = new Set();

  function notify() {
    listeners.forEach((cb) => {
      try {
        cb({ playing: isPlaying, waitingForGesture, userPaused, tier: activeTier });
      } catch {
        // Ignore listener error
      }
    });
  }

  function ensureFallbackAudioElement(srcUrl) {
    if (!fallbackAudioEl) {
      fallbackAudioEl = document.createElement('audio');
      fallbackAudioEl.id = 'vinylBgmAudio';
      fallbackAudioEl.loop = true;
      fallbackAudioEl.autoplay = true;
      fallbackAudioEl.volume = 0.7;
      fallbackAudioEl.preload = 'auto';
      fallbackAudioEl.setAttribute('playsinline', '');
      fallbackAudioEl.style.display = 'none';
      if (document.body) document.body.appendChild(fallbackAudioEl);

      fallbackAudioEl.addEventListener('play', () => {
        isPlaying = true;
        waitingForGesture = false;
        notify();
      });
      fallbackAudioEl.addEventListener('pause', () => {
        if (activeTier !== 'youtube') {
          isPlaying = false;
          notify();
        }
      });
      fallbackAudioEl.addEventListener('error', () => {
        if (activeTier === 'itunes') {
          activateOfflineWavFallback();
        }
      });
    }
    if (srcUrl && fallbackAudioEl.src !== srcUrl) {
      fallbackAudioEl.src = srcUrl;
    }
    return fallbackAudioEl;
  }

  function playFallbackElement() {
    if (!fallbackAudioEl || userPaused) return;
    try {
      const p = fallbackAudioEl.play();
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
    } catch {
      waitingForGesture = true;
      isPlaying = false;
      notify();
    }
  }

  function activateOfflineWavFallback() {
    if (activeTier === 'offline-wav' && fallbackAudioEl) return;
    activeTier = 'offline-wav';
    const wavUrl = buildOfflineWavFallbackUrl();
    ensureFallbackAudioElement(wavUrl);
    if (!userPaused) playFallbackElement();
  }

  function activateItunesFallback() {
    if (activeTier === 'offline-wav') return;
    activeTier = 'itunes';
    ensureFallbackAudioElement(ITUNES_OFFICIAL_PREVIEW_URL);
    if (!userPaused) playFallbackElement();
  }

  function mountYouTubePlayer(YT) {
    if (!document.body) {
      activateItunesFallback();
      return;
    }
    const container = document.createElement('div');
    container.id = 'ytVinylContainer';
    container.setAttribute('aria-hidden', 'true');
    container.style.position = 'fixed';
    container.style.bottom = '8px';
    container.style.right = '8px';
    container.style.width = '200px';
    container.style.height = '113px';
    container.style.opacity = '0.002';
    container.style.pointerEvents = 'none';
    container.style.zIndex = '1';
    container.style.overflow = 'hidden';

    const target = document.createElement('div');
    target.id = 'ytVinylPlayerMount';
    container.appendChild(target);
    document.body.appendChild(container);

    const playerVars = {
      autoplay: 1,
      loop: 1,
      playlist: YT_VIDEO_ID,
      controls: 0,
      disablekb: 1,
      fs: 0,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      enablejsapi: 1,
    };
    const origin = window.location?.origin;
    if (origin && origin.startsWith('http')) {
      playerVars.origin = origin;
    }

    ytPlayer = new YT.Player(target, {
      width: '200',
      height: '113',
      videoId: YT_VIDEO_ID,
      playerVars,
      events: {
        onReady(ev) {
          ytReady = true;
          try {
            ev.target.setVolume(78);
            if (!userPaused) {
              ev.target.playVideo();
              // Detect whether browser permitted immediate unmuted autoplay inside the iframe
              window.clearTimeout(gestureCheckTimer);
              gestureCheckTimer = window.setTimeout(() => {
                if (userPaused || activeTier !== 'youtube') return;
                const state = ytPlayer?.getPlayerState?.();
                const playingOrBuffering = state === 1 || state === 3;
                if (!playingOrBuffering) {
                  waitingForGesture = true;
                  isPlaying = false;
                  notify();
                }
              }, 1100);
            }
          } catch {
            activateItunesFallback();
          }
        },
        onStateChange(ev) {
          if (activeTier !== 'youtube') return;
          const YTState = window.YT?.PlayerState || { ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3 };
          if (ev.data === YTState.PLAYING) {
            isPlaying = true;
            waitingForGesture = false;
            notify();
          } else if (ev.data === YTState.PAUSED) {
            isPlaying = false;
            if (!userPaused) waitingForGesture = true;
            notify();
          } else if (ev.data === YTState.ENDED) {
            if (!userPaused && ytReady) {
              try {
                ev.target.seekTo(0);
                ev.target.playVideo();
              } catch {
                // ignore
              }
            }
          }
        },
        onError() {
          activateItunesFallback();
        },
      },
    });
  }

  function attemptPlay() {
    if (userPaused) return;
    if (activeTier === 'youtube') {
      if (ytReady && ytPlayer) {
        try {
          ytPlayer.playVideo();
        } catch {
          activateItunesFallback();
        }
      }
      return;
    }
    playFallbackElement();
  }

  function onFirstInteraction(e) {
    if (userPaused || isPlaying) return;
    if (e?.target?.closest && e.target.closest('#bgmToggle')) return;
    lastAutoUnlockAt = performance.now();
    attemptPlay();

    // If YouTube iframe cross-origin gesture unlock is blocked on strict mobile browsers, upgrade cleanly
    if (activeTier === 'youtube' && !userPaused) {
      window.clearTimeout(gestureCheckTimer);
      gestureCheckTimer = window.setTimeout(() => {
        if (userPaused || isPlaying || activeTier !== 'youtube') return;
        const state = ytPlayer?.getPlayerState?.();
        if (state !== 1 && state !== 3) {
          activateItunesFallback();
        }
      }, 1800);
    }
  }

  function init() {
    if (initialized) return;
    initialized = true;

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (activeTier === 'youtube') mountYouTubePlayer(YT);
      })
      .catch(() => {
        activateItunesFallback();
      });

    ['pointerdown', 'keydown', 'touchstart', 'touchend', 'click'].forEach((ev) => {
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
    window.clearTimeout(gestureCheckTimer);
    if (activeTier === 'youtube' && ytReady && ytPlayer) {
      try {
        ytPlayer.pauseVideo();
      } catch {
        // ignore
      }
    }
    if (fallbackAudioEl) {
      fallbackAudioEl.pause();
    }
    isPlaying = false;
    notify();
  }

  function toggle() {
    // Prevent a first-gesture pointerdown unlock + immediate pointerup/click double-flip
    if (performance.now() - lastAutoUnlockAt < 900 && !userPaused) {
      if (!isPlaying) start();
      return isPlaying;
    }
    if (!userPaused && waitingForGesture && !isPlaying) {
      lastAutoUnlockAt = performance.now();
      start();
      return isPlaying;
    }
    if (isPlaying || (!userPaused && activeTier === 'youtube')) {
      stop();
    } else {
      start();
    }
    return isPlaying;
  }

  function playUnwrapSparkleChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const notes = [880.0, 1108.73, 1318.51, 1661.22];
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
    getActiveTier: () => activeTier,
    onStateChange: (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    playUnwrapSparkleChime,
  };
}
