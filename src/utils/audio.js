// Audio posts (roadmap row 137): a sound, uploaded as a video is and made
// by video-service into one M4A file, with the cover the file carried when
// it had one. What is here is what is not the same as for a video.

const DEFAULT_MAX_BYTES = 500 * 1024 * 1024;
const DEFAULT_MAX_SECONDS = 3600;
// An audio album's recordings, at most (AUDIO_MAX_FILES, roadmap row 205):
// what the server says, and never more than any server takes.
const MAX_FILES_CEILING = 20;

// What a browser may say a sound is, as the server takes it
// (video-service constants.AudioTypes). The file picker is asked for these.
const TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
  'audio/ogg',
  'audio/opus',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/flac',
  'audio/x-flac',
  'audio/webm',
];

// The file picker's `accept`. Only these: a file the browser cannot say is
// one of them is refused by the server too.
const PICKER = TYPES.join(',');

const typeOf = (file) => {
  return String((file && file.type) || '').toLowerCase();
};

// Whether a file chosen is a sound that can be posted.
const isAudioType = (file) => {
  return TYPES.includes(typeOf(file));
};

const metadataOf = (nodeInfo) => {
  return (nodeInfo && nodeInfo.metadata) || {};
};

// Whether the installation takes audio posts (AUDIO_UPLOADS): yes unless
// it says no, as one from before the setting says nothing.
const isOn = (nodeInfo) => {
  return metadataOf(nodeInfo).audioUploads !== false;
};

// Whether it offers to record one in the composer (AUDIO_RECORDING): only
// where it says so.
const recordingOn = (nodeInfo) => {
  return metadataOf(nodeInfo).audioRecording === true;
};

// The installation's limits, where it says them; otherwise the server's
// defaults, 500 MB and an hour.
const maxBytes = (nodeInfo) => {
  return Number(metadataOf(nodeInfo).audioMaxBytes) || DEFAULT_MAX_BYTES;
};

const maxSeconds = (nodeInfo) => {
  return Number(metadataOf(nodeInfo).audioMaxSeconds) || DEFAULT_MAX_SECONDS;
};

// How many recordings an audio album may hold here.
const maxFiles = (nodeInfo) => {
  const max = Number(metadataOf(nodeInfo).audioMaxFiles);
  return max > 0 && max <= MAX_FILES_CEILING ? max : MAX_FILES_CEILING;
};

// A recording's name as it is shown before it is given one: its file's
// name without its ending. The server reads the file's own title first.
const nameOf = (file) => {
  const name = String((file && file.name) || '').trim();
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name;
};

// An audio album's recordings, as a post carries them, or none: each
// `{ name, duration, url, peaks }`, the first the post's own `url`.
const recordingsOf = (audio) => {
  return (audio && Array.isArray(audio.recordings) && audio.recordings.length > 1) ?
    audio.recordings :
    [];
};

// Why a sound cannot be sent, as a key of audio:problems, or '' when it
// can. How long it plays is found out by the server.
const problem = (file, nodeInfo) => {
  if (!file) {
    return 'none';
  }
  if (!isAudioType(file)) {
    return 'notAudio';
  }
  if (file.size > maxBytes(nodeInfo)) {
    return 'tooLarge';
  }
  return '';
};

// What a post carries as `audio`, or null: `{ duration, url, type, cover }`.
const of = (node) => {
  const audio = node && node.audio;
  return audio && audio.url ? audio : null;
};

export default {
  isOn,
  recordingOn,
  TYPES,
  PICKER,
  isAudioType,
  maxBytes,
  maxSeconds,
  maxFiles,
  nameOf,
  recordingsOf,
  problem,
  of,
};
