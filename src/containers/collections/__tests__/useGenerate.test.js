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
    expect(timesProblem('2026-07-10T17:00', '2026-07-10T09:00', 0, now)).toBe('end_first');
    expect(timesProblem('2027-01-01T09:00', '', 0, now)).toBe('start_ahead');
    expect(timesProblem('2026-07-10T09:00', '2026-07-10T17:00', 0, now)).toBe('');
    // No end: up to now, and on while it records (roadmap row 220).
    expect(timesProblem('2026-12-01T09:00', '', 0, now)).toBe('');
    // No start: now.
    expect(timesProblem('', '', 0, now)).toBe('');
    // An end still to come: up to now, then on until it.
    expect(timesProblem('2026-12-01T09:00', '2027-01-01T09:00', 0, now)).toBe('');
  });

  // THE RULE THIS GUARDS (row 220): a start no further back than the
  // server allows.
  it('start no further back than the server allows', () => {
    expect(timesProblem('2026-11-01T12:00:00Z', '', 30, now)).toBe('too_far_back');
    expect(timesProblem('2026-11-20T12:00:00Z', '', 30, now)).toBe('');
  });
});
