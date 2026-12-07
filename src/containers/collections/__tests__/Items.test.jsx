import { vi } from 'vitest';

import { viewable } from '../Items';
import { pictureOf } from '../AlbumPictures';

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
