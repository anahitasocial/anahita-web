import audioFiles from './audio';
import videos from './videos';

// A collection's playlist (roadmap row 245): its audio and video posts, in
// its order, played one after the other in the light box. Photos and text
// are not in it, nor a GIF made a looping clip, nor a video from another
// server not copied here yet, which the light box does not play.

// Whether a post plays in a playlist.
const isPlayable = (post) => {
  if (!post) {
    return false;
  }
  if (post.video) {
    return !videos.isLoop(post.video);
  }
  return Boolean(audioFiles.of(post));
};

// A collection's posts, as the light box takes them, `{ allIds, byId }`:
// those that play, in the order given.
const of = (posts) => {
  const allIds = [];
  const byId = {};
  (posts || []).forEach((post) => {
    if (isPlayable(post) && !byId[post.id]) {
      allIds.push(post.id);
      byId[post.id] = post;
    }
  });
  return { allIds, byId };
};

// The ids in a new order, each once, with `first` kept first: shuffled
// from the one playing on, so that what plays goes on playing.
const shuffled = (ids, first = null, random = Math.random) => {
  const rest = ids.filter((id) => { return String(id) !== String(first); });
  for (let at = rest.length - 1; at > 0; at -= 1) {
    const other = Math.floor(random() * (at + 1));
    [rest[at], rest[other]] = [rest[other], rest[at]];
  }
  const kept = ids.find((id) => { return String(id) === String(first); });
  return kept === undefined ? rest : [kept, ...rest];
};

// How long a post plays, in seconds, or 0 where it is not known: a
// video's length, an audio album's recordings together, a sound's own.
const lengthOf = (post) => {
  if (!post) {
    return 0;
  }
  if (post.video) {
    return Number(post.video.duration) || 0;
  }
  const audio = audioFiles.of(post);
  if (!audio) {
    return 0;
  }
  const recordings = audioFiles.recordingsOf(audio);
  if (recordings.length > 0) {
    return recordings.reduce((sum, each) => { return sum + (Number(each.duration) || 0); }, 0);
  }
  return Number(audio.duration) || 0;
};

export default {
  isPlayable,
  of,
  shuffled,
  lengthOf,
};
