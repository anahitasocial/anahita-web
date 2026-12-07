import { vi } from 'vitest';

import { placesFor } from '../AddToCollectionDialog';
import { canRemove } from '../useRemoveFromCollection';
import i18n from '../../../languages';

vi.mock('../../../api', () => {
  return {
    default: {
      albums: { deleteItemFrom: vi.fn() },
      collections: { deleteItemFrom: vi.fn() },
    },
  };
});

vi.mock('../../../actions', () => {
  return { default: { app: { alert: { error: vi.fn(), success: vi.fn() } } } };
});

const worf = {
  id: 7, alias: 'worf', name: 'Worf', type: 'node.actor.person-service.person.v1',
};
const security = {
  id: 40,
  name: 'Deep Space Nine Security',
  type: 'node.actor.group-service.group.v1',
  authorized: { composers: ['photo', 'album'] },
};

describe('whose albums Add to album lists', () => {
  it('is the post’s profile first, where the viewer may add there, then the viewer’s', () => {
    expect(placesFor(worf, security, 'album').map((each) => { return each.id; })).toEqual([40, 7]);
  });

  it('is the viewer’s alone elsewhere, and on the viewer’s own posts', () => {
    expect(placesFor(worf, { ...security, authorized: { composers: ['photo'] } }, 'album')).toEqual([worf]);
    expect(placesFor(worf, { ...security, authorized: {} }, 'album')).toEqual([worf]);
    expect(placesFor(worf, worf, 'album')).toEqual([worf]);
    expect(placesFor(worf, null, 'album')).toEqual([worf]);
  });
});

describe('who may take a post out of a collection', () => {
  const album = { id: 50, type: 'node.medium.anthology-service.album.v1', authorized: { edit: true } };
  const photo = { id: 60, author: { id: 99 } };

  it('is whoever may change the collection, or the post’s author', () => {
    expect(canRemove(worf, album, photo)).toBe(true);
    const own = { ...photo, author: { id: 7 } };
    expect(canRemove(worf, { ...album, authorized: { edit: false } }, own)).toBe(true);
  });

  it('is nobody else, and nowhere but a collection’s page', () => {
    expect(canRemove(worf, { ...album, authorized: { edit: false } }, photo)).toBe(false);
    expect(canRemove(worf, null, photo)).toBe(false);
    expect(canRemove({}, album, photo)).toBe(false);
  });
});

describe('what Remove asks first', () => {
  it('says in an album how many photos go with a post, and that none is deleted', () => {
    expect(i18n.t('albums:remove.message', { count: 1 })).toMatch(/isn’t deleted/);
    expect(i18n.t('albums:remove.message', { count: 4 })).toMatch(/All 4 photos/);
    expect(i18n.t('collections:remove.message')).toMatch(/isn’t deleted/);
  });
});
