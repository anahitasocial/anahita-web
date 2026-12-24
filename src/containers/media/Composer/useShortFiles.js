import {
  useEffect, useMemo, useRef, useState,
} from 'react';

import i18n from '../../../languages';
import audioFiles from '../../../utils/audio';
import captionFiles from '../../../utils/captionFiles';
import chosenMedia from '../../../utils/chosenMedia';
import photoPosition from '../../../utils/photoPosition';
import { preparePhoto } from '../../../utils/preparePhoto';
import kinds from '../../../utils/postKinds';
import videos from '../../../utils/videos';
import useVoiceRecorder, { canRecord } from './useVoiceRecorder';

// What is put with the short box's first note (useShortComposer): photos,
// and who is in them; or a GIF, a video or a sound, picked, dropped where
// the photos are, or recorded here. One or the other, as in a reply.
//
//   open      whether the composer is open: the microphone is let go when
//             it closes
//   takes     what the profile takes, of note, photo, video and audio
//   nodeInfo  the server's, for what it has on and how large a file may be
//   choices   the post's (usePostChoices), told of every file, to say when
//             one was made with AI
//   upload    the app's (Video/SharedVideoUpload): one file on its way at a
//             time
//   busy      while the post is being sent
// What a sound's cover may be sent as when it needs nothing done:
// video-service takes JPEG, PNG, WebP and GIF, not AVIF.
const COVER_AS_IT_IS = ['image/jpeg', 'image/png', 'image/webp'];

const useShortFiles = ({
  open,
  takes,
  nodeInfo,
  choices,
  upload,
  busy,
}) => {
  const [photoItems, setPhotoItems] = useState([]);
  const [isAddingPhotos, setIsAddingPhotos] = useState(false);
  // Photos picked with the photo button, handed to the editor to take.
  const [incoming, setIncoming] = useState(null);
  // Where the first photo with a position was taken, read in this browser
  // as it was picked; offered for suggesting locations near it, and used
  // only if asked. Kept nowhere but here, and gone with the photos.
  const [photoPoint, setPhotoPoint] = useState(null);
  // Who is in the photos, tagged once the post is made (roadmap row 103).
  const [people, setPeople] = useState([]);
  const [isTagging, setIsTagging] = useState(false);
  const [video, setVideo] = useState(null);
  const [videoProblem, setVideoProblem] = useState('');
  // A sound's cover, chosen before it is posted (roadmap row 184).
  const [cover, setCover] = useState(null);
  // A video's caption files, each { key, file, lang }, made elsewhere and
  // sent with it (roadmap row 231).
  const [captions, setCaptions] = useState([]);
  // An audio album (roadmap row 205): its recordings, each { key, file,
  // name }, in order, the first also `video`, so that what is said and
  // done of a sound is said and done of it; none for a sound alone.
  const [album, setAlbum] = useState([]);

  const canPhotos = kinds.isOffered(takes, 'photo', nodeInfo);
  const canVideo = kinds.isOffered(takes, 'video', nodeInfo);
  const canAudio = kinds.isOffered(takes, 'audio', nodeInfo);
  const hasPhotos = photoItems.length > 0;
  // The file picked is a sound rather than a video.
  const isSound = audioFiles.isAudioType(video);
  // A video on its way, being sent or prepared, which the app sends: one
  // at a time, so the Video button is off until it is posted.
  const videoBusy = upload.phase === 'uploading' || upload.phase === 'processing';
  // What is said while one is on its way: a sound's words for a sound.
  const onItsWay = i18n.t(upload.kind === 'audio' ? 'composer:audioOnItsWay' : 'composer:videoOnItsWay');

  // Why a GIF, a video or a sound chosen cannot be posted, in words, or ''.
  const checkFile = (chosen) => {
    return chosenMedia.problemOf(chosen, nodeInfo, canAudio);
  };

  // A video picked with its own button, or picked or dropped where the
  // photos are. Not while another is on its way.
  const takeVideo = (chosen) => {
    if (videoBusy) {
      setVideoProblem(onItsWay);
      return;
    }
    const problem = checkFile(chosen);
    if (problem) {
      setVideoProblem(problem);
      return;
    }
    setVideoProblem('');
    setVideo(chosen);
    setAlbum([]);
    setCover(null);
    setCaptions([]);
    choices.noticeFiles([chosen]);
    setIsAddingPhotos(false);
    // A video posted earlier that is done, or failed, is let go.
    if (upload.phase === 'ready' || upload.phase === 'failed') {
      upload.reset();
    }
  };

  // Sounds picked with the Audio button: one is a sound alone; more, an
  // audio album, of as many as the server takes, each a sound it takes.
  const takeSounds = (chosen) => {
    if (chosen.length < 2) {
      takeVideo(chosen[0]);
      return;
    }
    if (videoBusy) {
      setVideoProblem(onItsWay);
      return;
    }
    const max = audioFiles.maxFiles(nodeInfo);
    if (chosen.length > max) {
      setVideoProblem(i18n.t('audio:album.tooMany', { max }));
      return;
    }
    const refused = chosen.find((each) => {
      return !audioFiles.isAudioType(each) || checkFile(each);
    });
    if (refused) {
      setVideoProblem(`${refused.name}: ${checkFile(refused) || i18n.t('audio:problems.notAudio')}`);
      return;
    }
    setVideoProblem('');
    setAlbum(chosen.map((file, at) => {
      return { key: `${at}-${file.name}-${file.size}`, file, name: '' };
    }));
    setVideo(chosen[0]);
    setCover(null);
    setCaptions([]);
    choices.noticeFiles(chosen);
    setIsAddingPhotos(false);
    if (upload.phase === 'ready' || upload.phase === 'failed') {
      upload.reset();
    }
  };

  // One of its recordings taken out: with one left, it is a sound alone.
  const removeRecording = (at) => {
    const rest = album.filter((each, index) => { return index !== at; });
    setAlbum(rest.length > 1 ? rest : []);
    setVideo(rest.length > 0 ? rest[0].file : null);
  };

  const renameRecording = (at, name) => {
    setAlbum((current) => {
      return current.map((each, index) => { return index === at ? { ...each, name } : each; });
    });
  };

  // A sound recorded here (useVoiceRecorder), taken as one chosen is; at
  // most as long as an audio post may be.
  const recorder = useVoiceRecorder({
    maxSeconds: audioFiles.maxSeconds(nodeInfo),
    onRecorded: takeVideo,
  });
  // The microphone let go when the composer closes, nothing kept.
  useEffect(() => {
    if (!open) {
      recorder.cancel();
    }
  }, [open]);

  // To listen to the sound before it is posted, from the file itself; an
  // album is its list.
  const isAlbum = album.length > 1;
  const albumBytes = album.reduce((sum, each) => { return sum + each.file.size; }, 0);
  const listenTo = useMemo(() => {
    return isSound && !isAlbum ? URL.createObjectURL(video) : '';
  }, [video, isSound, isAlbum]);
  useEffect(() => {
    return () => {
      if (listenTo) {
        URL.revokeObjectURL(listenTo);
      }
    };
  }, [listenTo]);

  // The cover, shown in the player before it is posted.
  const coverUrl = useMemo(() => {
    return cover ? URL.createObjectURL(cover) : '';
  }, [cover]);
  useEffect(() => {
    return () => {
      if (coverUrl) {
        URL.revokeObjectURL(coverUrl);
      }
    };
  }, [coverUrl]);

  // The last photo taken out: the place for them closes, as it opened.
  const hadPhotos = useRef(false);
  useEffect(() => {
    if (photoItems.length > 0) {
      hadPhotos.current = true;
    } else if (hadPhotos.current) {
      hadPhotos.current = false;
      setIsAddingPhotos(false);
    }
  }, [photoItems.length]);

  // What may be added now. Hidden while posting rather than disabled: a
  // tooltip on a disabled button is never seen. None while a sound is
  // being recorded.
  const recording = recorder.phase === 'recording' || recorder.phase === 'asking';
  const filesOff = busy || videoBusy || hasPhotos || Boolean(video) || recording;
  const offers = {
    photos: canPhotos && !busy && !video && !hasPhotos && !recording,
    video: canVideo && !filesOff,
    audio: canAudio && !filesOff,
    record: canAudio && audioFiles.recordingOn(nodeInfo) && canRecord() && !filesOff,
  };

  return {
    canPhotos,
    canVideo,
    canAudio,
    photoItems,
    setPhotoItems,
    hasPhotos,
    isAddingPhotos,
    incoming,
    photoPoint,
    people,
    setPeople,
    isTagging,
    setIsTagging,
    video,
    isSound,
    album,
    isAlbum,
    albumBytes,
    takeSounds,
    removeRecording,
    renameRecording,
    listenTo,
    videoProblem,
    videoBusy,
    onItsWay,
    recorder,
    offers,
    checkFile,
    takeVideo,
    // Photo opens the system's picker at once, and what is picked shows
    // straight away, being sent.
    addPhotos: (files) => {
      setIsAddingPhotos(true);
      setIncoming({ files });
    },
    takeIncoming: () => {
      setIncoming(null);
    },
    // Photos picked in the editor: whether one was made with AI, and where
    // the first with a position was taken.
    photosPicked: (files) => {
      choices.noticeFiles(files);
      if (!photoPoint) {
        photoPosition.read(files).then((point) => {
          if (point) {
            setPhotoPoint(point);
          }
        });
      }
    },
    removeVideo: () => {
      setVideo(null);
      setAlbum([]);
      setCover(null);
      setCaptions([]);
    },
    // A video's caption files (roadmap row 231): a .vtt or .srt file
    // chosen, in the language its name says, else the post's, until
    // another is chosen for it.
    captions,
    canCaptions: Boolean(video) && !isSound && !videos.isAnimation(video),
    addCaptions: (chosen) => {
      if (!chosen) {
        return;
      }
      if (!captionFiles.isCaptionFile(chosen)) {
        setVideoProblem(i18n.t('videos:captions.notCaptions'));
        return;
      }
      if (chosen.size > captionFiles.MAX_BYTES) {
        setVideoProblem(i18n.t('videos:captions.tooLarge', { size: captionFiles.sizeOf(captionFiles.MAX_BYTES) }));
        return;
      }
      setVideoProblem('');
      setCaptions((before) => {
        return [...before, { key: `${Date.now()}-${chosen.name}`, file: chosen, lang: captionFiles.languageOf(chosen, choices.language) }];
      });
    },
    captionLanguage: (at, lang) => {
      setCaptions((before) => {
        return before.map((each, i) => { return i === at ? { ...each, lang } : each; });
      });
    },
    removeCaptions: (at) => {
      setCaptions((before) => {
        return before.filter((each, i) => { return i !== at; });
      });
    },
    cover,
    coverUrl,
    // A picture chosen as the sound's cover, or none: made ready as a photo
    // is, no larger than is kept, a camera's HEIC made a JPEG, so that a
    // photo just taken is not refused for its size (the user, 2026-11-30).
    // What video-service takes as it is: JPEG, PNG and WebP.
    chooseCover: (file) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        setCover(null);
        return;
      }
      preparePhoto(file, COVER_AS_IT_IS).then(setCover);
    },
    removeCover: () => {
      setCover(null);
    },
    // All of it let go, once the post is made.
    clear: () => {
      setCover(null);
      setCaptions([]);
      setPhotoItems([]);
      setPeople([]);
      setPhotoPoint(null);
      setIsAddingPhotos(false);
      setIncoming(null);
      setVideo(null);
      setAlbum([]);
      setVideoProblem('');
    },
  };
};

export default useShortFiles;
