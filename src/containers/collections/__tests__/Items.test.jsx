import { vi } from 'vitest';

import { viewable } from '../Items';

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
