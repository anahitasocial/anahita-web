import { vi } from 'vitest';

import { canAddPhotos } from '../AddPhotos';
import { photosOf } from '../useAlbumUpload';
import { canPlay } from '../playAlbum';

vi.mock('../../../api', () => {
  return { default: { albums: { putItem: vi.fn() }, photos: { upload: vi.fn(), add: vi.fn() } } };
});

vi.mock('../../../actions', () => {
  return { default: { app: { alert: { error: vi.fn(), success: vi.fn() } } } };
});

const dax = {
  id: 8, alias: 'dax', name: 'Jadzia Dax', type: 'node.actor.person-service.person.v1',
};
const security = { id: 40, name: 'Deep Space Nine Security', type: 'node.actor.group-service.group.v1' };
const album = {
  id: 50,
  type: 'node.medium.anthology-service.album.v1',
  owner: security,
  authorized: { edit: true },
};

describe('the photos of those picked or dropped', () => {
  it('are the pictures alone, in their order', () => {
    const files = [
      { name: 'runabout.jpg', type: 'image/jpeg' },
      { name: 'log.txt', type: 'text/plain' },
      { name: 'promenade.heic', type: '' },
      { name: 'ops.png', type: 'image/png' },
    ];
    expect(photosOf(files).map((file) => { return file.name; }))
      .toEqual(['runabout.jpg', 'promenade.heic', 'ops.png']);
    expect(photosOf(null)).toEqual([]);
  });
});

describe('who may add photos to an album from its page', () => {
  it('is whoever may change it', () => {
    expect(canAddPhotos(dax, album)).toBe(true);
    expect(canAddPhotos(dax, { ...album, authorized: { edit: false } })).toBe(false);
  });

  it('is nobody on a collection, an album from elsewhere, or signed out', () => {
    expect(canAddPhotos(dax, { ...album, type: 'node.medium.anthology-service.collection.v1' })).toBe(false);
    expect(canAddPhotos(dax, { ...album, uri: 'https://ganymede.example/albums/1' })).toBe(false);
    expect(canAddPhotos({}, album)).toBe(false);
    expect(canAddPhotos(dax, null)).toBe(false);
  });
});

describe('when an album has a slide show to play', () => {
  it('is with more than one picture', () => {
    expect(canPlay(4)).toBe(true);
    expect(canPlay(1)).toBe(false);
    expect(canPlay(0)).toBe(false);
    expect(canPlay(null)).toBe(false);
  });
});
