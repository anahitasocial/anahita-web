import { vi } from 'vitest';

import {
  DONE, FAILED, GOING, PICKED, WAITING, reasonOf, reorder, retryable, tallyOf,
} from '../useAlbumUpload';
import { picturesChosen, toggled } from '../RemovePhotosDialog';

vi.mock('../../../api', () => {
  return {
    default: { albums: { putItem: vi.fn(), browseItems: vi.fn(), deleteItemFrom: vi.fn() } },
  };
});

vi.mock('../../../actions', () => {
  return { default: { app: { alert: { error: vi.fn(), success: vi.fn() } } } };
});

describe('the photos picked for an album, before they go up', () => {
  const photos = ['bridge', 'ops', 'galley', 'medbay'].map((key) => {
    return { key, state: PICKED, percent: 0 };
  });
  const keys = (list) => { return list.map((photo) => { return photo.key; }); };

  it('move into the place one is dropped on', () => {
    expect(keys(reorder(photos, 'bridge', 'galley'))).toEqual(['ops', 'galley', 'bridge', 'medbay']);
    expect(keys(reorder(photos, 'medbay', 'bridge'))).toEqual(['medbay', 'bridge', 'ops', 'galley']);
  });

  it('stay as they were when dropped nowhere, or on themselves', () => {
    expect(reorder(photos, 'ops', null)).toBe(photos);
    expect(reorder(photos, 'ops', 'ops')).toBe(photos);
    expect(reorder(photos, 'ops', 'cargo-bay')).toBe(photos);
  });
});

describe('how far the photos sent have got', () => {
  it('counts those done or failed of those sent, leaving out those still ordered', () => {
    const photos = [
      { key: 'a', state: DONE },
      { key: 'b', state: FAILED },
      { key: 'c', state: GOING },
      { key: 'd', state: WAITING },
      { key: 'e', state: PICKED },
    ];
    expect(tallyOf(photos)).toEqual({ done: 2, total: 4 });
    expect(tallyOf([])).toEqual({ done: 0, total: 0 });
  });
});

describe('why a photo did not go in', () => {
  it('is said where trying again would not change it', () => {
    expect(reasonOf({ response: { status: 413 } })).toBe('tooLarge');
    expect(reasonOf({ response: { status: 400, data: { error: 'file_unreadable' } } })).toBe('unreadable');
    expect(reasonOf({ response: { status: 415, data: { error: 'file_unsupported' } } })).toBe('unsupported');
  });

  it('is nothing for a failure worth trying again', () => {
    expect(reasonOf({ response: { status: 502 } })).toBe('');
    expect(reasonOf(new Error('Network Error'))).toBe('');
  });

  it('leaves out of Try again those refused for what they are', () => {
    const photos = [
      { key: 'a', state: FAILED, reason: 'tooLarge' },
      { key: 'b', state: FAILED, reason: '' },
      { key: 'c', state: DONE },
    ];
    expect(retryable(photos).map((photo) => { return photo.key; })).toEqual(['b']);
  });
});

describe('the photos chosen to come out of an album', () => {
  const rocinante = { id: 4 };
  const tycho = { id: 5 };
  const tiles = [
    { key: '4-0', post: rocinante },
    { key: '4-1', post: rocinante },
    { key: '4-2', post: rocinante },
    { key: '5-0', post: tycho },
  ];

  it('are posts, in or out whole, at a press of any of their pictures', () => {
    expect(toggled([], 4)).toEqual([4]);
    expect(toggled([4, 5], 4)).toEqual([5]);
  });

  it('are counted by the pictures they take with them', () => {
    expect(picturesChosen(tiles, [4])).toBe(3);
    expect(picturesChosen(tiles, [4, 5])).toBe(4);
    expect(picturesChosen(tiles, [])).toBe(0);
  });
});
