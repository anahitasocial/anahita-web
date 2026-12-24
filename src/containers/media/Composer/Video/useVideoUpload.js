import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';

import api from '../../../../api/videos';
import appActions from '../../../../actions/app';
import audio from '../../../../utils/audio';
import captionFiles from '../../../../utils/captionFiles';
import uploads from '../../../../utils/upload';
import videos from '../../../../utils/videos';
import i18n from '../../../../languages';

// How many parts are on their way at once, how many addresses are asked
// for at a time, and how often a part is tried.
const AT_ONCE = 3;
const ADDRESSES = 6;
const TRIES = 4;
// How often an upload being prepared is asked after.
const ASK_EVERY = 4000;

// Why the server refused, as a key of videos:problems.
const refusalOf = (error) => {
  const response = error && error.response;
  if (!response) {
    return 'network';
  }
  const code = response.data && response.data.error;

  if (response.status === 413 || code === 'too_large') {
    return 'tooLarge';
  }
  if (response.status === 415 || code === 'not_a_video') {
    return 'notAVideo';
  }
  if (response.status === 429) {
    return 'tooMany';
  }
  // A reply to a thread the viewer may not answer.
  if (response.status === 403 && !code) {
    return 'closed';
  }
  if (code === 'uploads_off') {
    return 'off';
  }
  return 'failed';
};

// Why preparing it failed, as the server says, as a key of videos:problems.
// Why a caption file was refused, as the key of its wording, and the
// largest it may be.
const captionRefusalKey = (failure) => {
  const data = (failure && failure.response && failure.response.data) || {};
  return {
    captions_too_large: 'videos:captions.tooLarge',
    not_captions: 'videos:captions.notCaptions',
    too_many_captions: 'videos:captions.tooMany',
  }[data.error] || 'videos:captions.failed';
};

const captionMaxOf = (failure) => {
  const data = (failure && failure.response && failure.response.data) || {};
  return Number(data.max_bytes) || captionFiles.MAX_BYTES;
};

const failureOf = (upload) => {
  return {
    not_a_video: 'notAVideo',
    too_long: 'tooLong',
    too_large: 'tooLarge',
    still: 'still',
    closed: 'closed',
    encoding: 'encoding',
    // In a thread (roadmap row 143): the notes after it could not be made,
    // or one before it failed, so the thread stopped there.
    thread_notes: 'threadNotes',
    thread_stopped: 'threadStopped',
    // An audio album given up, or posted already (roadmap row 205).
    album_stopped: 'failed',
    album_too_large: 'albumTooLarge',
  }[upload && upload.error] || 'failed';
};

// How an audio album stands, from its uploads as last read (roadmap row
// 205): posted, once any of them is, with those that failed left out;
// failed, once none is still on its way and none was posted; or on its
// way. `left` names those left out, in order.
const albumStateOf = (sent, names) => {
  const posted = sent.find((each) => { return each && each.status === 'ready'; });
  const left = [];
  sent.forEach((each, at) => {
    if (each && each.status === 'failed') {
      left.push(names[at]);
    }
  });
  if (posted) {
    return { phase: 'ready', upload: posted, left };
  }
  if (sent.some((each) => { return videos.isInHand(each); })) {
    return { phase: 'processing', left };
  }
  const why = sent.find((each) => { return each && each.status === 'failed'; });
  return { phase: 'failed', upload: why || sent[0], left };
};

// How far what was sent has got while it is made (roadmap row 226), from
// its uploads as last read, one or an album's: the percent of the whole,
// how many are done of how many, whether none has been taken by a worker
// yet, and whether any has stopped moving.
const DONE = ['made', 'assembling', 'ready', 'failed', 'cancelled'];
const preparingOf = (sent) => {
  const all = sent.filter(Boolean);
  const count = all.length;
  if (count === 0) {
    return null;
  }
  const done = all.filter((each) => { return DONE.includes(each.status) && each.status !== 'failed' && each.status !== 'cancelled'; }).length;
  const sum = all.reduce((total, each) => {
    return total + (DONE.includes(each.status) ? 100 : Number(each.progress) || 0);
  }, 0);
  const working = all.some((each) => { return each.status === 'processing' && !each.waiting; });
  return {
    percent: Math.round(sum / count),
    done,
    count,
    waiting: !working && done === 0 && all.some((each) => { return each.waiting; }),
    stalled: all.some((each) => { return Boolean(each.stalled); }),
  };
};

const wait = (ms) => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

// The screen kept on while a video is sent, where the browser can (Screen
// Wake Lock): a mobile that sleeps holds the page, and the upload with it
// (roadmap row 112). The browser lets the lock go when the page is set
// aside, so it is asked for again when the page is back in front.
const useWakeLock = () => {
  const lock = useRef(null);
  const wanted = useRef(false);

  const take = async () => {
    const { wakeLock } = navigator;
    if (!wanted.current || !wakeLock || lock.current || document.visibilityState !== 'visible') {
      return;
    }
    try {
      lock.current = await wakeLock.request('screen');
      lock.current.addEventListener('release', () => {
        lock.current = null;
      });
    } catch (e) {
      // Refused, as on low battery: the upload goes on without it.
    }
  };

  const release = () => {
    wanted.current = false;
    if (lock.current) {
      lock.current.release().catch(() => {});
      lock.current = null;
    }
  };

  useEffect(() => {
    document.addEventListener('visibilitychange', take);
    return () => {
      document.removeEventListener('visibilitychange', take);
      release();
    };
  }, []);

  return {
    hold: () => {
      wanted.current = true;
      take();
    },
    release,
  };
};

// Sends one video: begins the upload, sends the file to storage in parts,
// a few at a time and each tried again when it fails, then hands it over
// and asks after it until it is a post or has failed.
//
// Answers with where it has got to: `phase` ('idle', 'uploading',
// 'processing', 'ready' or 'failed'), `percent` while uploading and
// `minutes`, about how many are left (null until it can tell), `caption`,
// the words of the post it is for, so that it can be told from another, the
// `upload` as the server last described it, `problem`, a key of
// videos:problems, when it failed, and `kind`, `video` or `audio`, what the
// file is.
const useVideoUpload = () => {
  const dispatch = useDispatch();
  const [state, setState] = useState({
    phase: 'idle',
    percent: 0,
    minutes: null,
    caption: '',
    upload: null,
    problem: '',
    kind: 'video',
    // Of an audio album posted, the names of the recordings left out.
    left: [],
    // While it is made: how far it has got (preparingOf).
    preparing: null,
  });
  const controller = useRef(null);
  // What was last begun, to begin again with Try again.
  const last = useRef(null);
  // What was begun of a thread's uploads, to give them all up together,
  // and to say why the thread stopped.
  const begun = useRef([]);
  const alive = useRef(true);
  const awake = useWakeLock();

  useEffect(() => {
    alive.current = true;
    return () => {
      // The page is left: what is on its way stops. A video already handed
      // over goes on being prepared, and is found again in the list.
      alive.current = false;
      if (controller.current) {
        controller.current.abort();
      }
    };
  }, []);

  const set = (changes) => {
    if (alive.current) {
      setState((current) => {
        return { ...current, ...changes };
      });
    }
  };

  const follow = async (upload) => {
    let current = upload;
    while (alive.current && videos.isInHand(current)) {
      // eslint-disable-next-line no-await-in-loop
      await wait(ASK_EVERY);
      if (!alive.current) {
        return;
      }
      try {
        // eslint-disable-next-line no-await-in-loop
        current = (await api.read(current.id)).data;
        set({ preparing: preparingOf([current]) });
      } catch (e) {
        // Asked again in a moment.
      }
    }
    if (current.status === 'ready') {
      set({ phase: 'ready', upload: current });
      return;
    }
    // In a thread, the last stops when one before it does: what is said is
    // why that one did (roadmap row 143).
    let why = current;
    if (current.error === 'thread_stopped') {
      // eslint-disable-next-line no-restricted-syntax
      for (const each of begun.current) {
        try {
          // eslint-disable-next-line no-await-in-loop
          const read = (await api.read(each.id)).data;
          if (read.status === 'failed' && read.error !== 'thread_stopped') {
            why = read;
            break;
          }
        } catch (e) {
          // Said as the last says it.
        }
      }
    }
    set({ phase: 'failed', upload: current, problem: failureOf(why) });
  };

  // An audio album's uploads, asked after together until its post is
  // made, or none of them can be.
  const followAlbum = async (sent, names) => {
    let current = sent;
    for (;;) {
      const now = albumStateOf(current, names);
      if (now.phase === 'ready') {
        set({ phase: 'ready', upload: now.upload, left: now.left });
        return;
      }
      if (now.phase === 'failed') {
        set({
          phase: 'failed', upload: now.upload, problem: failureOf(now.upload), left: now.left,
        });
        return;
      }
      // eslint-disable-next-line no-await-in-loop
      await wait(ASK_EVERY);
      if (!alive.current) {
        return;
      }
      // eslint-disable-next-line no-await-in-loop
      current = await Promise.all(current.map((each) => {
        // Asked again in a moment, when not answered.
        return api.read(each.id).then(({ data }) => { return data; }, () => { return each; });
      }));
      set({ preparing: preparingOf(current) });
    }
  };

  // `before` and `total` are the bytes of a thread's files sent before
  // this one and of them all, so that the progress is the thread's.
  const sendParts = async (upload, file, signal, before = 0, total = file.size) => {
    const parts = videos.partsOf(file.size, upload.partSize);
    const arrived = {};
    const began = Date.now();
    const report = () => {
      const sent = Object.values(arrived).reduce((sum, bytes) => {
        return sum + bytes;
      }, 0);
      set({
        percent: videos.percent(before + sent, total),
        minutes: videos.minutesLeft(sent, total - before, Date.now() - began),
      });
    };

    const sendOne = async (part, url) => {
      for (let attempt = 1; ; attempt += 1) {
        try {
          // eslint-disable-next-line no-await-in-loop
          await api.sendPart(url, file.slice(part.start, part.end), {
            signal,
            onProgress: (bytes) => {
              arrived[part.number] = bytes;
              report();
            },
          });
          arrived[part.number] = part.end - part.start;
          report();
          return;
        } catch (error) {
          arrived[part.number] = 0;
          if (signal.aborted || attempt >= TRIES) {
            throw error;
          }
          // eslint-disable-next-line no-await-in-loop
          await wait(1000 * attempt);
        }
      }
    };

    // Addresses are asked for a few at a time, as they are needed: one
    // signed long before it is used may have run out.
    for (let from = 0; from < parts.length; from += ADDRESSES) {
      const group = parts.slice(from, from + ADDRESSES);
      // eslint-disable-next-line no-await-in-loop
      const answered = (await api.parts(upload, group.map((part) => {
        return part.number;
      }))).data.data;
      const urls = {};
      answered.forEach((entry) => {
        urls[entry.number] = entry.url;
      });

      for (let at = 0; at < group.length; at += AT_ONCE) {
        // eslint-disable-next-line no-await-in-loop
        await Promise.all(group.slice(at, at + AT_ONCE).map((part) => {
          return sendOne(part, urls[part.number]);
        }));
      }
    }
  };

  // Begins a post with a GIF, a video or a sound, and, in a thread written
  // in one go (roadmap row 143), the uploads after it: `more`, each
  // { owner, post, file }, sent one after another, each told the one before
  // it (after_upload) so that the server makes them in order. What is
  // followed is the last: it is ready when the whole thread is, and fails
  // when any before it does.
  // `cover`, a picture its author chose for the first file when it is a
  // sound (roadmap row 184), sent with it before it is complete; one the
  // server refuses leaves the sound to go without it. `captions`, the
  // caption files added to the first file when it is a video (row 231),
  // each { file, lang }, sent the same way; one refused is said, and the
  // video goes without it.
  const start = async (owner, post, file, more = [], cover = null, captions = []) => {
    // Only a single upload is begun again with Try again: of a thread, some
    // may be posted already.
    last.current = more.length === 0 ? { owner, post, file } : null;
    begun.current = [];
    controller.current = new AbortController();
    const { signal } = controller.current;
    set({
      phase: 'uploading',
      percent: 0,
      minutes: null,
      caption: (post && post.content) || '',
      upload: null,
      problem: '',
      // A sound is sent as a video is, and made an audio post by the
      // server (roadmap row 137); what is said of it says so.
      kind: audio.isAudioType(file) ? 'audio' : 'video',
    });
    awake.hold();

    const steps = [{ owner, post, file }, ...more];
    const total = steps.reduce((sum, step) => { return sum + step.file.size; }, 0);
    let upload = null;
    let sent = 0;
    try {
      for (let at = 0; at < steps.length; at += 1) {
        const step = steps[at];
        const said = at > 0 ? { ...step.post, afterUpload: upload.id } : step.post;
        // eslint-disable-next-line no-await-in-loop
        upload = (await api.start(step.owner, said, step.file)).data;
        begun.current.push(upload);
        if (at === 0 && cover) {
          // eslint-disable-next-line no-await-in-loop
          await api.cover(upload, cover).catch((failure) => {
            // Said, not lost: the sound goes without it (the user,
            // 2026-11-30, after a photo just taken went missing).
            dispatch(appActions.alert.error(`${i18n.t(uploads.refusalKey(failure))} ${i18n.t('audio:cover.refused')}`));
          });
        }
        for (let each = 0; at === 0 && each < captions.length; each += 1) {
          const caption = captions[each];
          // eslint-disable-next-line no-await-in-loop
          await api.addCaptions(upload, caption.file, caption.lang).catch((failure) => {
            const size = captionFiles.sizeOf(captionMaxOf(failure));
            dispatch(appActions.alert.error(i18n.t('videos:captions.refused', {
              name: caption.file.name,
              why: i18n.t(captionRefusalKey(failure), { size }),
            })));
          });
        }
        set({ upload });
        // eslint-disable-next-line no-await-in-loop
        await sendParts(upload, step.file, signal, sent, total);
        // eslint-disable-next-line no-await-in-loop
        upload = (await api.complete(upload)).data;
        sent += step.file.size;
      }
    } catch (error) {
      awake.release();
      if (signal.aborted) {
        return false;
      }
      // What was begun is given up, so that it does not sit unfinished:
      // the uploads after one given up stop with it on the server too.
      begun.current.forEach((each) => {
        api.cancel(each).catch(() => {});
      });
      set({ phase: 'failed', problem: refusalOf(error) });
      return false;
    }

    // Once handed over, it is prepared on the server, and the mobile may sleep.
    awake.release();
    set({
      phase: 'processing',
      percent: 100,
      minutes: null,
      upload,
      preparing: preparingOf([upload]),
    });
    follow(upload);
    return true;
  };

  // Begins an audio album (roadmap row 205): `recordings`, each
  // { file, name }, in order, the first carrying the post and saying how
  // many there are, each after naming it and its place. Sent one after
  // another, the progress the album's; the post is made by the server once
  // the last is ready. A name left empty is the server's to find: the
  // file's own title, or its name.
  const startAlbum = async (owner, post, recordings, cover = null) => {
    last.current = null;
    begun.current = [];
    controller.current = new AbortController();
    const { signal } = controller.current;
    set({
      phase: 'uploading',
      percent: 0,
      minutes: null,
      caption: (post && post.content) || '',
      upload: null,
      problem: '',
      kind: 'audio',
      left: [],
    });
    awake.hold();

    const total = recordings.reduce((sum, each) => { return sum + each.file.size; }, 0);
    const names = recordings.map((each) => { return each.name.trim() || audio.nameOf(each.file); });
    let first = null;
    let sent = 0;
    try {
      for (let at = 0; at < recordings.length; at += 1) {
        const { file, name } = recordings[at];
        const said = {
          recordingName: name.trim(),
          fileName: file.name || '',
          ...(at === 0 ?
            { ...post, albumSize: recordings.length } :
            { album: first.id, position: at }),
        };
        // eslint-disable-next-line no-await-in-loop
        let upload = (await api.start(owner, said, file)).data;
        begun.current.push(upload);
        if (at === 0) {
          first = upload;
          if (cover) {
            // eslint-disable-next-line no-await-in-loop
            await api.cover(upload, cover).catch((failure) => {
              dispatch(appActions.alert.error(`${i18n.t(uploads.refusalKey(failure))} ${i18n.t('audio:cover.refused')}`));
            });
          }
          set({ upload });
        }
        // eslint-disable-next-line no-await-in-loop
        await sendParts(upload, file, signal, sent, total);
        // eslint-disable-next-line no-await-in-loop
        upload = (await api.complete(upload)).data;
        begun.current[at] = upload;
        sent += file.size;
      }
    } catch (error) {
      awake.release();
      if (signal.aborted) {
        return false;
      }
      // Its first given up, the whole album is, on the server too.
      if (first) {
        api.cancel(first).catch(() => {});
      }
      set({ phase: 'failed', problem: refusalOf(error) });
      return false;
    }

    awake.release();
    set({
      phase: 'processing',
      percent: 100,
      minutes: null,
      upload: first,
      preparing: preparingOf(begun.current),
    });
    followAlbum(begun.current, names);
    return true;
  };

  // Gives up what is being sent or prepared.
  const cancel = () => {
    awake.release();
    if (controller.current) {
      controller.current.abort();
    }
    // A thread's uploads all, the one in hand among them.
    const all = begun.current.length > 0 ? begun.current : [state.upload];
    all.forEach((each) => {
      if (each && videos.isInHand(each)) {
        api.cancel(each).catch(() => {});
      }
    });
    begun.current = [];
    last.current = null;
    set({
      phase: 'idle',
      percent: 0,
      minutes: null,
      caption: '',
      upload: null,
      problem: '',
      left: [],
    });
  };

  // The same video, post and profile again, after it failed.
  const retry = () => {
    if (last.current) {
      const { owner, post, file } = last.current;
      start(owner, post, file);
    }
  };

  const reset = () => {
    last.current = null;
    set({
      phase: 'idle',
      percent: 0,
      minutes: null,
      caption: '',
      upload: null,
      problem: '',
    });
  };

  return {
    ...state,
    start,
    startAlbum,
    cancel,
    retry,
    reset,
  };
};

// How far it has got, in words: "42% · about 6 minutes left".
const progressOf = (upload) => {
  const { percent, minutes } = upload;
  if (minutes) {
    return i18n.t('videos:upload.left', { percent, count: minutes });
  }
  return i18n.t('videos:upload.uploading', { percent });
};

// What is said of an upload of this kind: a key of audio's words for a
// sound, where there is one, and of videos' otherwise.
const wordsOf = (kind, key) => {
  const own = `audio:${key}`;
  return kind === 'audio' && i18n.exists(own) ? own : `videos:${key}`;
};

// How far it has got while it is made, in words (roadmap row 226): longer
// than usual, an album's count, its turn, or the percent.
const preparingWords = (upload) => {
  const { preparing, kind } = upload;
  if (!preparing) {
    return i18n.t(wordsOf(kind, 'upload.preparing'));
  }
  if (preparing.stalled) {
    return i18n.t('videos:upload.stalled');
  }
  if (preparing.count > 1) {
    return i18n.t('audio:album.preparing', { done: preparing.done, count: preparing.count });
  }
  if (preparing.waiting) {
    return i18n.t('videos:upload.waiting');
  }
  return i18n.t(wordsOf(kind, 'upload.preparingAt'), { percent: preparing.percent });
};

// Why an upload failed, in words, with the limits of its kind.
const problemOf = (kind, problem, nodeInfo) => {
  const isAudio = kind === 'audio';
  const key = isAudio && problem === 'notAVideo' ? 'notAudio' : (problem || 'failed');
  return i18n.t(wordsOf(kind, `problems.${key}`), {
    size: videos.megabytes(isAudio ? audio.maxBytes(nodeInfo) : videos.maxBytes(nodeInfo)),
    minutes: Math.floor((isAudio ? audio.maxSeconds(nodeInfo) : videos.maxSeconds(nodeInfo)) / 60),
    animationSize: videos.megabytes(videos.animationMaxBytes(nodeInfo)),
    seconds: videos.animationMaxSeconds(nodeInfo),
  });
};

export {
  albumStateOf, failureOf, preparingOf, preparingWords, progressOf, problemOf, wordsOf,
};

export default useVideoUpload;
