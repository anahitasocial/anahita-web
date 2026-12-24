/* eslint-env jest */
import { isModerating } from '../moderation';

// Whether an administrator acting on something is moderating it, and so is
// asked why (roadmap row 158).
const admin = { id: 1, personType: 'administrator' };
const member = { id: 2, personType: 'registered' };
const PERSON = 'node.actor.actor-service.person.v1';
const NOTE = 'node.medium.text-service.note.v1';

describe('isModerating', () => {
  it('is an administrator acting on a profile not theirs', () => {
    expect(isModerating(admin, { id: 5, type: PERSON })).toBe(true);
  });

  it('is not their own profile, nor one they are an admin of', () => {
    expect(isModerating(admin, { id: 1, type: PERSON })).toBe(false);
    expect(isModerating(admin, { id: 5, type: PERSON, isAdministrated: true })).toBe(false);
  });

  it('is somebody else\'s post, not in a profile they look after', () => {
    expect(isModerating(admin, { id: 9, type: NOTE, author: { id: 5 } })).toBe(true);
    expect(isModerating(admin, { id: 9, type: NOTE, author: { id: 1 } })).toBe(false);
    expect(isModerating(admin, {
      id: 9, type: NOTE, author: { id: 5 }, owner: { id: 7, isAdministrated: true },
    })).toBe(false);
  });

  it('is never anybody who is not an administrator', () => {
    expect(isModerating(member, { id: 5, type: PERSON })).toBe(false);
    expect(isModerating(null, { id: 5, type: PERSON })).toBe(false);
  });
});
