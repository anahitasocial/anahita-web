import { vi } from 'vitest';

import { canPinCollection, failureOf, toggled } from '../useCollectionPin';

vi.mock('../../../api', () => {
  return { default: { collections: { pins: vi.fn(), editPins: vi.fn() } } };
});

vi.mock('../../../actions', () => {
  return { default: { app: { alert: { error: vi.fn(), success: vi.fn() } } } };
});

const holodeck = {
  id: 40,
  type: 'node.medium.anthology-service.collection.v1',
  owner: { id: 5 },
  authorized: { pin: true },
};

describe('pinning a collection', () => {
  it('adds it at the end, or takes it out', () => {
    expect(toggled([1, 2], 40)).toEqual([1, 2, 40]);
    expect(toggled([1, 40, 2], 40)).toEqual([1, 2]);
  });

  it('is for whoever runs its profile, on a collection', () => {
    expect(canPinCollection(holodeck)).toBe(true);
    expect(canPinCollection({ ...holodeck, authorized: {} })).toBe(false);
    expect(canPinCollection({ ...holodeck, type: 'node.medium.text-service.note.v1' })).toBe(false);
  });

  it('says when six are pinned already', () => {
    expect(failureOf({ response: { data: { error: 'too_many_pins' } } })).toBe('collections:pin.tooMany');
    expect(failureOf({ response: { status: 500 } })).toBe('collections:pin.failed');
  });
});
