import { postOf } from '../usePostStepper';

const note = { id: 1, type: 'node.medium.text-service.note.v1' };
const photo = { id: 2, type: 'node.medium.photo-service.photo.v1' };

// THE RULE THIS GUARDS (the user, 2026-12-14, and for every list that
// scrolls on, 2026-12-17): a list's posts open in the
// light box, a repost as the post reposted; a reply opens its thread, and
// a collection or a timeline its own page.
describe('what a list of posts opens in its light box', () => {
  it('opens a post as itself, and a repost as the post reposted', () => {
    expect(postOf(note)).toBe(note);
    expect(postOf({ id: 9, type: 'node.repost.v1', parent: photo })).toBe(photo);
  });

  it('leaves a reply, a collection, a timeline and a profile to their pages', () => {
    expect(postOf({ ...note, id: 3, rootId: 1 })).toBeNull();
    expect(postOf({ id: 4, type: 'node.medium.curation-service.collection.v1' })).toBeNull();
    expect(postOf({ id: 5, type: 'node.medium.curation-service.timeline.v1' })).toBeNull();
    expect(postOf({ id: 6, type: 'node.actor.person.v1' })).toBeNull();
    expect(postOf({ id: 7, type: 'node.repost.v1', parent: null })).toBeNull();
  });
});
