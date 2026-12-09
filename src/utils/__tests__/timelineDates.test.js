import moment from 'moment';

import {
  DAY,
  MINUTE,
  MONTH,
  YEAR,
  before,
  datedFrom,
  formatDated,
  inputValueOf,
  isEdited,
  ownDatedOf,
  startOf,
} from '../timelineDates';

describe('a date in a timeline, as precise as it is known', () => {
  beforeAll(() => { moment.locale('en'); });

  it('is shown as precise as it is', () => {
    expect(formatDated({ date: '1912', precision: YEAR })).toBe('1912');
    expect(formatDated({ date: '1912-04', precision: MONTH })).toBe('April 1912');
    expect(formatDated({ date: '1912-04-15', precision: DAY })).toBe('April 15, 1912');
    // A minute in the viewer's own time, whatever zone it was given in.
    const landing = moment.utc('1969-07-20T20:17Z').local().format('LLL');
    expect(formatDated({ date: '1969-07-20T20:17Z', precision: MINUTE })).toBe(landing);
    expect(formatDated({ date: '1969-07-20T16:17-04:00', precision: MINUTE })).toBe(landing);
  });

  it('shows nothing for a date it cannot read', () => {
    expect(formatDated(null)).toBe('');
    expect(formatDated({ date: '1912-13', precision: MONTH })).toBe('');
    expect(formatDated({ date: '0', precision: YEAR })).toBe('');
  });

  it('reads years from 1', () => {
    expect(startOf({ date: '44', precision: YEAR }).year()).toBe(44);
  });

  it('orders as the server does: the earlier first, the less precise first', () => {
    const year = { date: '1912', precision: YEAR };
    const day = { date: '1912-01-01', precision: DAY };
    const moon = { date: '1969-07-20T20:17Z', precision: MINUTE };
    expect(before(year, day)).toBe(true);
    expect(before(day, year)).toBe(false);
    expect(before(day, moon)).toBe(true);
    // One with no date goes last.
    expect(before(moon, null)).toBe(true);
    expect(before(null, moon)).toBe(false);
  });

  it('goes to and from the browser\'s own inputs', () => {
    const day = { date: '1912-04-15', precision: DAY };
    expect(inputValueOf(day, YEAR)).toBe('1912');
    expect(inputValueOf(day, MONTH)).toBe('1912-04');
    expect(inputValueOf(day, DAY)).toBe('1912-04-15');
    expect(datedFrom('1912', YEAR)).toEqual({ date: '1912', precision: YEAR });
    expect(datedFrom('1912-04', MONTH)).toEqual({ date: '1912-04', precision: MONTH });
    expect(datedFrom('', DAY)).toBeNull();
    expect(datedFrom('10000', YEAR)).toBeNull();
    expect(datedFrom('1912-13', MONTH)).toBeNull();

    // A minute is picked in the viewer's own zone, and kept with it.
    const minute = datedFrom('1969-07-20T16:17', MINUTE);
    expect(minute.precision).toBe(MINUTE);
    expect(moment.parseZone(minute.date).format('YYYY-MM-DDTHH:mm')).toBe('1969-07-20T16:17');
    expect(inputValueOf(minute, MINUTE)).toBe('1969-07-20T16:17');
  });

  it('knows a post\'s own date, and whether it was changed in the timeline', () => {
    const post = { id: 1, createdAt: '2350-03-16T09:30:12Z' };
    const own = ownDatedOf(post);
    expect(own).toEqual({ date: '2350-03-16T09:30Z', precision: MINUTE });
    expect(ownDatedOf({ id: 2 })).toBeNull();

    expect(isEdited(own, post)).toBe(false);
    expect(isEdited({ ...own, caption: 'Eros goes dark' }, post)).toBe(true);
    expect(isEdited({ date: '2350', precision: YEAR }, post)).toBe(true);
    expect(isEdited(null, post)).toBe(false);
  });
});
