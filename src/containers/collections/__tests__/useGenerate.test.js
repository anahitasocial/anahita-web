import { timesProblem, toServer } from '../useGenerate';

// THE RULE THIS GUARDS (roadmap row 203): an auto-generated timeline's
// times are sent as the server reads them, RFC 3339 in UTC, and only a
// start before a later end, the start already past.
describe('an auto-generated timeline\'s times', () => {
  const now = new Date('2026-12-09T12:00:00Z');

  it('are sent in UTC, to the second', () => {
    expect(toServer('')).toBe('');
    expect(toServer('not a time')).toBe('');
    expect(toServer('2026-07-10T09:00')).toMatch(/^2026-07-1\dT\d\d:00:00Z$/);
  });

  it('are a start, now or past, and an end after it, if any', () => {
    expect(timesProblem('2026-07-10T17:00', '2026-07-10T09:00', now)).toBe('end_first');
    expect(timesProblem('2027-01-01T09:00', '', now)).toBe('start_ahead');
    expect(timesProblem('2026-07-10T09:00', '2026-07-10T17:00', now)).toBe('');
    // No end: up to now, and on while it records (roadmap row 220).
    expect(timesProblem('2026-12-01T09:00', '', now)).toBe('');
    // No start: now.
    expect(timesProblem('', '', now)).toBe('');
    // An end still to come: up to now, then on until it.
    expect(timesProblem('2026-12-01T09:00', '2027-01-01T09:00', now)).toBe('');
  });

  // THE RULE THIS GUARDS (the user, 2026-12-16): a capture may start
  // years back, every coffee since 2010.
  it('start as far back as one likes', () => {
    expect(timesProblem('2010-01-01T08:00', '', now)).toBe('');
  });
});
