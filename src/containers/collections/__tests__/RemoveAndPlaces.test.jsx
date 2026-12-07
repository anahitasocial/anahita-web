import { vi } from 'vitest';

import { placesFor } from '../AddToCollectionDialog';
import { canRemove } from '../useRemoveFromCollection';
import i18n from '../../../languages';

vi.mock('../../../api', () => {
  return {
    default: {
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
  authorized: { composers: ['photo', 'collection'] },
};

describe('whose collections Add to collection lists', () => {
  it('is the post’s profile first, where the viewer may add there, then the viewer’s', () => {
    expect(placesFor(worf, security, 'collection').map((each) => { return each.id; })).toEqual([40, 7]);
  });

  it('is the viewer’s alone elsewhere, and on the viewer’s own posts', () => {
    expect(placesFor(worf, { ...security, authorized: { composers: ['photo'] } }, 'collection')).toEqual([worf]);
    expect(placesFor(worf, { ...security, authorized: {} }, 'collection')).toEqual([worf]);
    expect(placesFor(worf, worf, 'collection')).toEqual([worf]);
    expect(placesFor(worf, null, 'collection')).toEqual([worf]);
  });
});

describe('who may take a post out of a collection', () => {
  const collection = { id: 50, type: 'node.medium.anthology-service.collection.v1', authorized: { edit: true } };
  const photo = { id: 60, author: { id: 99 } };

  it('is whoever may change the collection, or the post’s author', () => {
    expect(canRemove(worf, collection, photo)).toBe(true);
    const own = { ...photo, author: { id: 7 } };
    expect(canRemove(worf, { ...collection, authorized: { edit: false } }, own)).toBe(true);
  });

  it('is nobody else, and nowhere but a collection’s page', () => {
    expect(canRemove(worf, { ...collection, authorized: { edit: false } }, photo)).toBe(false);
    expect(canRemove(worf, null, photo)).toBe(false);
    expect(canRemove({}, collection, photo)).toBe(false);
  });
});

describe('what Remove asks first', () => {
  it('says that the post is not deleted', () => {
    expect(i18n.t('collections:remove.message')).toMatch(/isn’t deleted/);
  });
});
