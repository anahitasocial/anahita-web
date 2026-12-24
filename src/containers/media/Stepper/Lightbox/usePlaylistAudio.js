import { useEffect, useRef } from 'react';

import audioFiles from '../../../../utils/audio';
import { usePlaylist } from '../playlistContext';
import { useSharedPlayer } from '../../../../components/player/SharedPlayer';

// In a playlist (roadmap row 245), an audio post starts by itself in the
// app's one player when the light box comes to it, unless a content
// warning is over it, and the playlist goes on when it has played to its
// end, an album after its last recording. A video stops what that player
// was playing, for the two never to play at once. Closing the light box
// stops listening: what plays goes on in the bar until its post ends.
const usePlaylistAudio = (medium, hidden) => {
  const playlist = usePlaylist();
  const shared = useSharedPlayer();
  // The latest of each, for what is told later.
  const latest = useRef({ playlist, shared });
  latest.current = { playlist, shared };
  const id = medium ? medium.id : null;
  const playing = Boolean(playlist && shared);

  useEffect(() => {
    if (!playing || !medium) {
      return;
    }
    const player = latest.current.shared;
    if (medium.video) {
      if (player.now) {
        player.close();
      }
      return;
    }
    const audio = audioFiles.of(medium);
    if (audio && !hidden && !player.isCurrent(medium)) {
      player.start(medium, audio);
    }
  }, [playing, id, hidden]);

  useEffect(() => {
    if (!playing) {
      return undefined;
    }
    return latest.current.shared.whenPostEnds((post) => {
      const list = latest.current.playlist;
      if (list && post && String(post.id) === String(id)) {
        list.ended();
      }
    });
  }, [playing, id]);
};

export default usePlaylistAudio;
