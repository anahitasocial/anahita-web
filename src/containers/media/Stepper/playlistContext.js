import { createContext, useContext } from 'react';

// A collection's playlist (roadmap row 245), for the light box that plays
// it: null when the light box steps through posts as it always has.
//
// `{ title, ids, byId, currentId, shuffled, ended, playAt, shuffle, stop }`:
// the collection's title; its audio and video posts in the order they
// play; the one playing; whether shuffled; `ended()` when the one playing
// has played to its end, for the next to begin; `playAt(id)` to play
// another; `shuffle(on)`; and `stop()` to end the playlist, closing the
// light box.
const PlaylistContext = createContext(null);

export const usePlaylist = () => {
  return useContext(PlaylistContext);
};

export default PlaylistContext;
