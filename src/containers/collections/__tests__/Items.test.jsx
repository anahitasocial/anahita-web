import { vi } from 'vitest';

import { viewable } from '../Items';
import {
  columnsOf, pictureOf, picturesIn, tilesOf,
} from '../AlbumPictures';

vi.mock('../../../api', () => {
  return { default: { collections: { browseItems: vi.fn() } } };
});

vi.mock('../../../actions', () => {
  return { default: { app: { alert: { error: vi.fn(), success: vi.fn() } } } };
});

describe('what the light box steps through in a collection', () => {
  it('is its pictures and videos, in its order; a note opens its own page', () => {
    const photo = { id: 1, type: 'node.medium.photo-service.photo.v1', files: [{ id: 9, filename: 'a.jpg' }] };
    const note = { id: 2, type: 'node.medium.text-service.note.v1', content: 'Ceres' };
    const video = { id: 3, type: 'node.medium.video-service.video.v1', video: { poster: 'p.jpg' } };
    expect(viewable([photo, note, video]).map((each) => { return each.id; })).toEqual([1, 3]);
    expect(viewable(null)).toEqual([]);
  });
});

describe('an album’s picture of a post', () => {
  it('is its first photo, described, in its own shape', () => {
    const post = {
      id: 4,
      title: 'Rocinante',
      files: [
        {
          altText: 'A ship over Ganymede', width: 1200, height: 800, urls: { medium: { url: 'https://example.org/a.jpg' } },
        },
        {
          altText: 'Docked', width: 800, height: 800, urls: { medium: { url: 'https://example.org/b.jpg' } },
        },
      ],
    };
    expect(pictureOf(post)).toEqual({ src: 'https://example.org/a.jpg', alt: 'A ship over Ganymede', ratio: 1.5 });
    expect(pictureOf({ id: 5, files: [] })).toMatchObject({ src: '', ratio: null });
  });
});

describe('an album’s tiles', () => {
  const picture = (name) => {
    return {
      altText: name, width: 800, height: 800, urls: { medium: { url: `https://example.org/${name}.jpg` } },
    };
  };
  const rocinante = {
    id: 4,
    title: 'Rocinante',
    content: 'Docked at **Tycho** station',
    files: [picture('bow'), picture('stern'), picture('hangar')],
  };
  const ganymede = { id: 5, files: [picture('greenhouse')] };

  it('are one to a picture, a post’s together, in order', () => {
    expect(tilesOf([rocinante, ganymede]).map((tile) => { return [tile.post.id, tile.file]; }))
      .toEqual([[4, 0], [4, 1], [4, 2], [5, 0]]);
    expect(picturesIn([rocinante, ganymede])).toBe(4);
  });

  it('carry a post’s title and words on its first alone, as plain words', () => {
    const [first, second] = tilesOf([rocinante]);
    expect(first).toMatchObject({ title: 'Rocinante', subtitle: 'Docked at Tycho station', alt: 'bow' });
    expect(second).toMatchObject({ title: '', subtitle: '', alt: 'stern' });
    expect(tilesOf([ganymede])[0]).toMatchObject({ title: '', subtitle: '' });
  });
});

describe('an album’s columns', () => {
  it('read across each row, in order', () => {
    const tiles = ['a', 'b', 'c', 'd', 'e'].map((key) => { return { key }; });
    const keys = (column) => { return column.map((tile) => { return tile.key; }); };
    expect(columnsOf(tiles, 2).map(keys))
      .toEqual([['a', 'c', 'e'], ['b', 'd']]);
    expect(columnsOf(tiles, 4)[3].map((tile) => { return tile.at; })).toEqual([3]);
    expect(columnsOf([], 3)).toEqual([[], [], []]);
  });
});
