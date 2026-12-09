import { vi } from 'vitest';

import { asksOn, placesFor } from '../AddToCollectionDialog';
import { canRemove, putIn } from '../useRemoveFromCollection';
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

  it('is the post’s profile too where a follower may only ask, each post approved first', () => {
    const asked = { ...security, authorized: { composers: ['photo'], asks: ['timeline'] } };
    expect(placesFor(worf, asked, 'timeline').map((each) => { return each.id; })).toEqual([40, 7]);
    expect(asksOn(asked, 'timeline')).toBe(true);
    expect(placesFor(worf, asked, 'collection')).toEqual([worf]);
    // Where the viewer adds at once, nothing waits.
    expect(asksOn({ ...asked, authorized: { composers: ['timeline'], asks: ['timeline'] } }, 'timeline')).toBe(false);
  });
});

describe('who may take a post out of a collection', () => {
  const collection = { id: 50, type: 'node.medium.curation-service.collection.v1', authorized: { edit: true } };
  const photo = { id: 60, author: { id: 99 } };

  it('is whoever may change the collection, or the post’s author', () => {
    expect(canRemove(worf, collection, photo)).toBe(true);
    const own = { ...photo, author: { id: 7 } };
    expect(canRemove(worf, { ...collection, authorized: { edit: false } }, own)).toBe(true);
  });

  it('is whoever put it in, as the server says (added_by)', () => {
    const added = { ...photo, addedBy: { id: 7, name: 'Worf' } };
    expect(canRemove(worf, { ...collection, authorized: { edit: false } }, added)).toBe(true);
    expect(putIn(worf, added)).toBe(true);
    expect(putIn(worf, { ...photo, addedBy: { id: 8 } })).toBe(false);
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
