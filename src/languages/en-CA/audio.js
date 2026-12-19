// Audio posts (roadmap row 137): a sound, sent as a video is. What is said
// of one where it is not what is said of a video (videos.js).
export default {
  cTitle: 'Audio',
  mTitle: 'Audio',
  upload: {
    preparingAt: 'Preparing your audio · {{percent}}%',
    ready: 'Your audio is posted.',
    preparing: 'Preparing your audio',
    processing: 'Preparing your audio. It will be posted when it is ready, and you can leave this page.',
  },
  problems: {
    albumTooLarge: 'This album has more recordings than can be posted here.',
    none: 'Choose a sound first.',
    notAudio: 'This file is not a sound that can be posted. Use MP3, M4A, AAC, Ogg, Opus, WAV or FLAC.',
    tooLarge: 'This sound is larger than {{size}}.',
    tooLong: 'This is longer than can be posted: {{minutes}} minutes.',
    closed: 'This thread no longer takes your replies, so the sound was not posted.',
    tooMany: 'You have posted as many videos and sounds as you can today.',
    off: 'Sounds cannot be posted here.',
    encoding: 'This sound could not be prepared.',
    network: 'The upload did not go through. Check your connection and try again.',
    failed: 'Something went wrong and the sound could not be posted.',
  },
  // The player (components/AudioPlayer.jsx, roadmap row 184): where the
  // sound is, for screen readers, the time left, and its settings behind
  // a cog: the speed.
  player: {
    // The bar at the bottom of the screen (roadmap row 226).
    nowPlaying: 'Now playing',
    previous: 'Previous',
    next: 'Next',
    close: 'Stop and close',
    shuffle: 'Shuffle',
    recordings: 'Recordings',
    position: 'Where it is',
    left: '{{time}} left',
    settings: 'Player settings',
    speed: 'Speed',
  },
  // An audio album (roadmap row 205): many recordings in one post.
  album: {
    preparing: 'Preparing your album · {{done}} of {{count}} recordings ready',
    recordings_one: '{{count}} recording',
    recordings_other: '{{count}} recordings',
    tooMany: 'An album holds up to {{max}} recordings.',
    name: 'Name of recording {{number}}',
    remove: 'Remove recording {{number}}',
    postedWithout: 'Your album is posted without {{names}}, which could not be prepared.',
  },
  // An audio post's cover, in its menu (roadmap row 184, phase 2).
  cover: {
    add: 'Add cover',
    change: 'Change cover',
    remove: 'Remove cover',
    refused: 'The sound is posted without it; you can add a cover on the post.',
  },
};
