import playlist from '../playlist';

const video = { id: 1, video: { duration: 95, files: [] } };
const loop = { id: 2, video: { duration: 3, loop: true } };
const sound = { id: 3, audio: { url: '/videos/3/files/audio.m4a', duration: 61 } };
const album = {
  id: 4,
  audio: {
    url: '/videos/4/files/audio.m4a',
    duration: 60,
    recordings: [
      { name: 'Dawn', duration: 60, url: 'a' },
      { name: 'Dusk', duration: 30, url: 'b' },
    ],
  },
};
const photo = { id: 5, photos: [{ id: 9 }] };
const note = { id: 6, body: 'Words alone' };

// THE RULE THIS GUARDS (the user, 2026-12-24, roadmap row 245): a
// collection's playlist holds its audio and video posts only, in its
// order; photos, text and GIFs are not in it.
describe('a collection\'s playlist', () => {
  it('holds its audio and video posts, in its order', () => {
    const items = playlist.of([photo, album, note, video, loop, sound]);
    expect(items.allIds).toEqual([4, 1, 3]);
    expect(Object.keys(items.byId)).toEqual(['1', '3', '4']);
  });

  it('holds each post once', () => {
    expect(playlist.of([video, video]).allIds).toEqual([1]);
  });

  it('is empty for photos and text alone', () => {
    expect(playlist.of([photo, note]).allIds).toEqual([]);
    expect(playlist.of(null).allIds).toEqual([]);
  });

  it('shuffles each once, the one playing kept first', () => {
    const ids = [1, 2, 3, 4, 5];
    const order = playlist.shuffled(ids, 3, () => { return 0; });
    expect(order[0]).toBe(3);
    expect([...order].sort()).toEqual(ids);
  });

  it('shuffles all of them where nothing plays yet', () => {
    const order = playlist.shuffled([1, 2, 3], null, () => { return 0.99; });
    expect([...order].sort()).toEqual([1, 2, 3]);
  });

  it('says how long each plays', () => {
    expect(playlist.lengthOf(video)).toBe(95);
    expect(playlist.lengthOf(sound)).toBe(61);
    expect(playlist.lengthOf(album)).toBe(90);
    expect(playlist.lengthOf(photo)).toBe(0);
  });
});
