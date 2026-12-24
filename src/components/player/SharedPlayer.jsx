import React, {
  createContext, useContext, useEffect, useRef, useState,
} from 'react';
import PropTypes from 'prop-types';

import audioFiles from '../../utils/audio';
import audioPlayer from '../../utils/audioPlayer';
import utils from '../../utils';
import videos from '../../utils/videos';

const Shared = createContext(null);

// One player for the whole app (roadmap row 226): the sound of a post goes
// on playing while somebody moves from page to page, in the bar at the
// bottom of the screen (NowPlaying.jsx). It is kept here, round the routes,
// with its one <audio>; a post's player on a card or a page
// (components/AudioPlayer.jsx) shows it when its post is the one playing,
// and starts it when tapped. One sound at a time, an album's recordings in
// order or shuffled, each once. Only while the site is open in the tab:
// nothing is kept anywhere.
//
// Told to the device too (the Media Session API), so that a mobile's lock
// screen and a keyboard's media keys play, pause and skip.
const SharedPlayer = ({ children }) => {
  const element = useRef(null);
  // What plays: { post, audio, at }, `at` an album's recording; or null.
  const [now, setNow] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [shuffled, setShuffled] = useState(false);
  const played = useRef([]);
  // Set when something is chosen: it plays once its file is in place.
  const playWhenSet = useRef(false);
  const startAt = useRef(0);
  // Told when a post has played to its end, an album after its last
  // recording: a playlist (roadmap row 245) goes on to its next.
  const endListeners = useRef(new Set());

  const recordings = now ? audioFiles.recordingsOf(now.audio) : [];
  const current = now && (recordings.length > 0 ?
    recordings[Math.min(now.at, recordings.length - 1)] :
    now.audio);

  const play = () => {
    const sound = element.current;
    if (!sound) {
      return;
    }
    sound.playbackRate = audioPlayer.speed();
    audioPlayer.started(sound);
    sound.play().catch(() => {
      setIsPlaying(false);
    });
  };

  // The speed chosen, for every sound.
  useEffect(() => {
    const listen = (event) => {
      if (element.current) {
        element.current.playbackRate = event.detail;
      }
    };
    window.addEventListener(audioPlayer.SPEED_EVENT, listen);
    return () => {
      window.removeEventListener(audioPlayer.SPEED_EVENT, listen);
    };
  }, []);

  // Another post or recording: from its start, or where it was asked to
  // start, and played if asked.
  const key = now ? `${now.post.id}:${now.at}` : '';
  useEffect(() => {
    if (!now) {
      return;
    }
    setTime(startAt.current);
    setLength((current && current.duration) || 0);
    const sound = element.current;
    if (sound && startAt.current > 0) {
      sound.currentTime = startAt.current;
    }
    startAt.current = 0;
    if (playWhenSet.current) {
      playWhenSet.current = false;
      play();
    }
  }, [key]);

  const toggle = () => {
    const sound = element.current;
    if (!sound) {
      return;
    }
    if (sound.paused) {
      play();
    } else {
      sound.pause();
    }
  };

  const isCurrent = (post) => {
    return Boolean(now && post && String(now.post.id) === String(post.id));
  };

  // A post's sound, or one of an album's recordings, from where it is
  // asked to start: played; the one playing, pause or play on.
  const start = (post, audio, at = 0, from = 0) => {
    if (isCurrent(post) && now.at === at && from === 0) {
      toggle();
      return;
    }
    played.current = isCurrent(post) ? [...new Set([...played.current, at])] : [at];
    playWhenSet.current = true;
    startAt.current = from;
    setNow({ post, audio, at });
  };

  const playAt = (at) => {
    if (now) {
      start(now.post, now.audio, at);
    }
  };

  const seek = (seconds) => {
    const sound = element.current;
    if (!sound || !length) {
      return;
    }
    const to = Math.max(0, Math.min(length, seconds));
    sound.currentTime = to;
    setTime(to);
  };

  const next = () => {
    if (!now || recordings.length === 0) {
      return false;
    }
    const after = audioPlayer.nextOf({
      at: now.at, count: recordings.length, shuffled, played: played.current,
    });
    if (after === null) {
      return false;
    }
    playAt(after);
    return true;
  };

  // Back to its start, or, at its start, the one before it.
  const previous = () => {
    if (now && recordings.length > 0 && time < 3 && now.at > 0) {
      playAt(now.at - 1);
      return;
    }
    seek(0);
  };

  // Listens for a post played to its end; returns how to stop listening.
  const whenPostEnds = (listener) => {
    endListeners.current.add(listener);
    return () => { endListeners.current.delete(listener); };
  };

  const close = () => {
    const sound = element.current;
    if (sound) {
      sound.pause();
      audioPlayer.stopped(sound);
    }
    setNow(null);
    setIsPlaying(false);
    setTime(0);
  };

  // What plays, told to the device: its name, who made it, its picture.
  useEffect(() => {
    const { mediaSession } = navigator;
    if (!mediaSession || typeof window.MediaMetadata !== 'function') {
      return;
    }
    if (!now) {
      mediaSession.metadata = null;
      return;
    }
    const author = now.post.author || {};
    // As the bar shows it: the recording's own picture, else the post's.
    const picture = (current && current.cover && videos.urlOf(current.cover)) ||
      audioPlayer.picture(now.post, now.audio, {
        cover: (node) => { return utils.node.getCoverURL(node, 'medium'); },
        file: videos.urlOf,
        avatar: (actor) => { return utils.node.getAvatarURL(actor, 'medium'); },
      }).src;
    mediaSession.metadata = new window.MediaMetadata({
      title: (current && current.name) || now.post.title || '',
      artist: utils.node.getPersonName(author) || '',
      album: recordings.length > 0 ? (now.post.title || '') : '',
      artwork: picture ? [{ src: picture }] : [],
    });
  }, [key]);

  // The device's own buttons, kept in step with what they would do now.
  useEffect(() => {
    const { mediaSession } = navigator;
    if (!mediaSession || !mediaSession.setActionHandler) {
      return;
    }
    const handlers = {
      play: now ? play : null,
      pause: now ? () => { element.current.pause(); } : null,
      previoustrack: now ? previous : null,
      nexttrack: now && recordings.length > 0 ? next : null,
    };
    Object.entries(handlers).forEach(([action, handler]) => {
      try {
        mediaSession.setActionHandler(action, handler);
      } catch (e) {
        // An action this browser does not know.
      }
    });
  });

  // Made anew each time on purpose: it carries the time played, which
  // changes a few times a second while a sound plays, for the players
  // that show it, and only they read it.
  // eslint-disable-next-line react/jsx-no-constructed-context-values
  const value = {
    now,
    current,
    recordings,
    at: now ? now.at : 0,
    isPlaying,
    time,
    length,
    shuffled,
    setShuffled,
    isCurrent,
    start,
    playAt,
    toggle,
    seek,
    next,
    previous,
    close,
    whenPostEnds,
    // Where the post is: its page, for the bar's name.
    pageOf: (post) => { return utils.node.getURL(post); },
  };

  return (
    <Shared.Provider value={value}>
      {children}
      {now && current &&
        <audio
          ref={element}
          src={videos.urlOf(current.url)}
          preload="metadata"
          onPlay={() => { setIsPlaying(true); }}
          onPause={() => { setIsPlaying(false); }}
          onEnded={() => {
            setIsPlaying(false);
            // An album's next, if there is one to play; else it stops,
            // and stays in the bar, ready to play again.
            if (!next()) {
              setTime(0);
              played.current = [now.at];
              audioPlayer.stopped(element.current);
              [...endListeners.current].forEach((listener) => { listener(now.post); });
            }
          }}
          onTimeUpdate={(event) => { setTime(event.currentTarget.currentTime); }}
          onLoadedMetadata={(event) => {
            if (Number.isFinite(event.currentTarget.duration)) {
              setLength(event.currentTarget.duration);
            }
          }}
        >
          <track kind="captions" />
        </audio>}
    </Shared.Provider>
  );
};

SharedPlayer.propTypes = {
  children: PropTypes.node.isRequired,
};

// The app's player, or null outside it (a test, the composer's own).
export const useSharedPlayer = () => {
  return useContext(Shared);
};

export default SharedPlayer;
