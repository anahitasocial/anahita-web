import { recordingProblem, timesProblem, toServer } from '../useGenerate';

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

  it('are a start, then a later end, the start already past', () => {
    expect(timesProblem('', '2026-07-10T17:00', now)).toBe('times_needed');
    expect(timesProblem('2026-07-10T17:00', '2026-07-10T09:00', now)).toBe('end_first');
    expect(timesProblem('2027-01-01T09:00', '2027-01-02T09:00', now)).toBe('start_ahead');
    expect(timesProblem('2026-07-10T09:00', '2026-07-10T17:00', now)).toBe('');
    // An end still to come gathers what was posted so far.
    expect(timesProblem('2026-12-01T09:00', '2027-01-01T09:00', now)).toBe('');
  });
});

// THE RULE THIS GUARDS (roadmap row 206): a timeline that keeps recording
// ends no further ahead than the server's days.
describe('a recording timeline\'s end', () => {
  const now = new Date('2026-12-09T12:00:00Z');

  it('is within the days the server allows', () => {
    expect(recordingProblem('2026-12-18T12:00:00Z', 10, now)).toBe('');
    expect(recordingProblem('2026-12-20T12:00:00Z', 10, now)).toBe('too_far');
    // Before the server has said, nothing is held against it.
    expect(recordingProblem('2026-12-20T12:00:00Z', 0, now)).toBe('');
  });
});
