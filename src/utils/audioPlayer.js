// What the audio player (components/AudioPlayer.jsx, roadmap row 184) works
// out, apart from drawing it: the bars of a waveform, the times beside it,
// the speed a person listens at, and one sound at a time.
//
// Plain functions, so they can be tested without the player.

// How many bars are drawn: the server measures 100, two to a bar, which
// leaves a bar room to be seen on a mobile.
// One for each peak the worker measures: thin and close together (the
// user, 2026-12-19).
const BARS = 100;

// Where a sound has no waveform (one posted before they were measured): even
// bars, quieter than most sounds, so that it does not look like a loud one.
const EVEN = 0.35;

// The bars to draw, from 0 to 1: each the loudest of the peaks it stands
// for. A bar is never quite empty, so that silence still shows where it is.
const bars = (peaks, count = BARS) => {
  if (!Array.isArray(peaks) || peaks.length === 0) {
    return Array(count).fill(EVEN);
  }
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const from = Math.floor((i * peaks.length) / count);
    const to = Math.max(from + 1, Math.floor(((i + 1) * peaks.length) / count));
    let loudest = 0;
    for (let j = from; j < to && j < peaks.length; j += 1) {
      loudest = Math.max(loudest, Number(peaks[j]) || 0);
    }
    out.push(Math.max(0.06, Math.min(1, loudest / 255)));
  }
  return out;
};

// A time as a person reads it: 0:04, 3:42, 1:02:07.
const clock = (seconds) => {
  const whole = Math.max(0, Math.floor(Number(seconds) || 0));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const rest = String(whole % 60).padStart(2, '0');
  return hours > 0 ?
    `${hours}:${String(minutes).padStart(2, '0')}:${rest}` :
    `${minutes}:${rest}`;
};

// Where a press on the waveform goes: the share of its width, from 0 to 1.
const fractionAt = (x, left, width) => {
  if (!width) {
    return 0;
  }
  return Math.max(0, Math.min(1, (x - left) / width));
};

// The waveform of a sound the browser has decoded itself (one chosen or
// recorded in the composer, before it is posted): `count` numbers from 0
// to 255, each the loudest of its share, the loudest of all at 255, as the
// server measures one (video-service, encode.Peaks).
const peaksOf = (samples, count = 100) => {
  const out = Array(count).fill(0);
  const length = samples ? samples.length : 0;
  if (!length) {
    return out;
  }
  let loudest = 0;
  for (let i = 0; i < length; i += 1) {
    const value = Math.abs(samples[i]);
    const bar = Math.floor((i * count) / length);
    if (value > out[bar]) {
      out[bar] = value;
    }
    if (value > loudest) {
      loudest = value;
    }
  }
  return loudest > 0 ? out.map((value) => { return Math.floor((value * 255) / loudest); }) : out;
};

// How loud the microphone is at one moment, from 0 to 255, on a decibel
// scale, as ears hear it and voice memo apps draw it: from 50 dB below the
// loudest a microphone takes (0) to the loudest (255). On a straight scale
// ordinary speech, which seldom reaches a quarter of the loudest, drew low
// bars, as if the microphone heard nothing (2026-11-29). Read
// from an analyser's time-domain bytes, where 128 is silence.
const FLOOR_DB = 50;

const loudnessOf = (bytes) => {
  let loudest = 0;
  const length = bytes ? bytes.length : 0;
  for (let i = 0; i < length; i += 1) {
    loudest = Math.max(loudest, Math.abs(bytes[i] - 128));
  }
  if (loudest === 0) {
    return 0;
  }
  const decibels = 20 * Math.log10(Math.min(1, loudest / 128));
  const share = Math.max(0, (decibels + FLOOR_DB) / FLOOR_DB);
  return Math.round(share * 255);
};

// The waveform drawn while recording: the newest `count` levels, from the
// left, and nothing after them until there are as many; then it moves on,
// the oldest leaving at the left.
const recordingBars = (levels, count = BARS) => {
  const newest = (levels || []).slice(-count);
  return [...newest, ...Array(count - newest.length).fill(0)];
};

// The picture beside the sound (roadmap row 184, phase 2): the cover its
// author gave the post, then the picture the file carried, then the
// author's profile photo, so that no sound is blank. `urls` turns a stored
// path into an address: { cover, file, avatar }.
const picture = (post, audio, urls) => {
  const uploaded = post ? urls.cover(post) : '';
  if (uploaded) {
    return { src: uploaded, isAuthor: false };
  }
  const carried = audio && audio.cover ? urls.file(audio.cover) : '';
  if (carried) {
    return { src: carried, isAuthor: false };
  }
  const author = post && post.author;
  const avatar = author ? urls.avatar(author) : '';
  return { src: avatar || '', isAuthor: Boolean(avatar) };
};

// The speeds offered, in turn, from the post's menu.
const SPEEDS = [1, 1.5, 2];
const STORAGE_KEY = 'anahita-audio-speed';
const SPEED_EVENT = 'anahita-audio-speed';

const known = (speed) => {
  return SPEEDS.includes(Number(speed)) ? Number(speed) : 1;
};

// The speed after this one, back to 1 after the last.
const nextSpeed = (speed) => {
  const at = SPEEDS.indexOf(known(speed));
  return SPEEDS[(at + 1) % SPEEDS.length];
};

// The speed this person listens at, kept in the browser for every sound.
const speed = () => {
  try {
    return known(window.localStorage.getItem(STORAGE_KEY));
  } catch (error) {
    return 1;
  }
};

const setSpeed = (value) => {
  const chosen = known(value);
  try {
    window.localStorage.setItem(STORAGE_KEY, String(chosen));
  } catch (error) {
    // Kept for this page only, where nothing can be stored.
  }
  window.dispatchEvent(new CustomEvent(SPEED_EVENT, { detail: chosen }));
  return chosen;
};

// The speed as it is written: 1×, 1.5×.
const speedLabel = (value) => {
  return `${known(value)}×`;
};

// One sound at a time: starting one stops the one that was playing.
let playing = null;

const started = (element) => {
  if (playing && playing !== element && typeof playing.pause === 'function') {
    playing.pause();
  }
  playing = element;
};

// Whether a sound is playing now, so that a message's sounds keep quiet
// over it (utils/messageSounds.js).
const isPlaying = () => {
  return Boolean(playing && !playing.paused);
};

const stopped = (element) => {
  if (playing === element) {
    playing = null;
  }
};

// What an audio album plays after the recording at `at` (roadmap row
// 205): the next in order; or, shuffled, one of those not yet played,
// chosen by `random` (0 to 1); null when there is none left.
const nextOf = ({
  at, count, shuffled = false, played = [], random = Math.random,
}) => {
  if (!shuffled) {
    return at + 1 < count ? at + 1 : null;
  }
  const left = [];
  for (let each = 0; each < count; each += 1) {
    if (each !== at && !played.includes(each)) {
      left.push(each);
    }
  }
  if (left.length === 0) {
    return null;
  }
  return left[Math.min(left.length - 1, Math.floor(random() * left.length))];
};

export default {
  BARS,
  nextOf,
  bars,
  clock,
  fractionAt,
  loudnessOf,
  peaksOf,
  recordingBars,
  picture,
  SPEEDS,
  SPEED_EVENT,
  nextSpeed,
  speed,
  setSpeed,
  speedLabel,
  started,
  stopped,
  isPlaying,
};
