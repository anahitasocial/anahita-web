import audioPlayer from './audioPlayer';
import microphoneLevels from './microphoneLevels';

// A message's two sounds (2026-12-27): a soft tick when the server has
// one's message, and a light rising chime when somebody else writes. Made
// by the browser itself, with the Web Audio API: a tone, through a low-pass
// filter, its loudness rising for a few milliseconds and fading away. No
// recording, so nothing of anybody else's to license; tuned by ear on a
// page of sliders.
//
// For each: the wave, the first note and the second (0 for none) in Hz,
// the gap between them, the rise and the fade in milliseconds, the
// filter's cutoff in Hz, and the volume in percent.
const SOUNDS = {
  sent: {
    wave: 'sine', f1: 880, f2: 0, gap: 60, attack: 3, decay: 90, bright: 4000, vol: 30,
  },
  received: {
    wave: 'sine', f1: 1320, f2: 1760, gap: 110, attack: 2, decay: 420, bright: 8000, vol: 22,
  },
};

// The two together are never heard twice in this long: a chat and the
// count in the top bar may both learn of one message.
const AGAIN_MS = 1500;

// On unless turned off, in this browser, from the Messages menu.
const STORAGE_KEY = 'anahita-message-sounds';
const EVENT = 'anahita-message-sounds';

const isOn = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch (error) {
    return true;
  }
};

const setOn = (on) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch (error) {
    // Nothing kept where nothing can be stored.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: on }));
};

let context = null;
const last = {};

const note = (at, sound, freq) => {
  const osc = context.createOscillator();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  const end = at + (sound.attack + sound.decay) / 1000;
  osc.type = sound.wave;
  osc.frequency.value = freq;
  filter.type = 'lowpass';
  filter.frequency.value = sound.bright;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime((sound.vol / 100) * 0.5, at + sound.attack / 1000);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(filter).connect(gain).connect(context.destination);
  osc.start(at);
  osc.stop(end + 0.05);
};

// Plays `name`, unless sounds are off, the page is hidden, somebody is
// recording or listening to a sound, or it was heard within `unless`
// milliseconds. Answers whether it played. A browser plays nothing until
// the page has been touched or typed in, which it has by then.
const play = (name, { unless = AGAIN_MS } = {}) => {
  const sound = SOUNDS[name];
  const now = Date.now();
  if (!sound || !isOn() || document.hidden ||
    microphoneLevels.isListening() || audioPlayer.isPlaying() ||
    (last[name] && now - last[name] < unless)) {
    return false;
  }
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) {
    return false;
  }
  try {
    if (!context) {
      context = new Context();
    }
    if (context.state === 'suspended' && context.resume) {
      context.resume().catch(() => {});
    }
    const at = context.currentTime + 0.01;
    note(at, sound, sound.f1);
    if (sound.f2 > 0) {
      note(at + sound.gap / 1000, sound, sound.f2);
    }
    last[name] = now;
    return true;
  } catch (error) {
    return false;
  }
};

// For tests: forgets when each was last heard, and the browser's context.
const forget = () => {
  context = null;
  Object.keys(last).forEach((name) => { delete last[name]; });
};

export default {
  SOUNDS,
  EVENT,
  isOn,
  setOn,
  play,
  forget,
};
