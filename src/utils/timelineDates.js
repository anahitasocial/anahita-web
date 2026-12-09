import moment from 'moment';

// A post's date in a timeline (roadmap row 66, decisions 16 and 28), as
// the services keep it (anahita-services anahita-libs/timelines): a date
// as precise as it is known, and a caption of the curator's, as a
// gallery's wall card (decision 58).
//
//   { date: '1912', precision: 'year', caption: 'The Titanic sails' }
//   { date: '1912-04' , precision: 'month' }
//   { date: '1912-04-15', precision: 'day' }
//   { date: '1969-07-20T20:17Z', precision: 'minute' }   with its zone
//
// What is here: how each is shown, in the viewer's language; the order the
// server keeps them in, for Arrange to show a new date in its place before
// it is saved; and the browser's own inputs for each precision, as the
// event form picks its times.

export const YEAR = 'year';
export const MONTH = 'month';
export const DAY = 'day';
export const MINUTE = 'minute';
export const PRECISIONS = [YEAR, MONTH, DAY, MINUTE];

// The most letters a caption has, as the server holds it.
export const CAPTION_MAX = 500;

const RANK = {
  [YEAR]: 0, [MONTH]: 1, [DAY]: 2, [MINUTE]: 3,
};

const MINUTE_FORM = 'YYYY-MM-DDTHH:mmZ';

// The first moment a date names, in UTC, or null when it names none.
export const startOf = (dated) => {
  if (!dated || !dated.date) {
    return null;
  }
  const { date, precision } = dated;
  let start = null;
  if (precision === YEAR && /^\d{1,4}$/.test(date)) {
    start = moment.utc({ year: Number(date), month: 0, date: 1 });
  } else if (precision === MONTH && /^\d{4}-\d{2}$/.test(date)) {
    start = moment.utc(date, 'YYYY-MM', true);
  } else if (precision === DAY && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    start = moment.utc(date, 'YYYY-MM-DD', true);
  } else if (precision === MINUTE) {
    start = moment.parseZone(date, [MINUTE_FORM, moment.ISO_8601], true).utc();
  }
  return start && start.isValid() && start.year() >= 1 ? start : null;
};

// Whether one item comes before another, as the server orders them: the
// earlier date first, and of two that begin together the less precise.
export const before = (a, b) => {
  const startA = startOf(a);
  const startB = startOf(b);
  if (!startA || !startB) {
    return Boolean(startA) && !startB;
  }
  if (!startA.isSame(startB)) {
    return startA.isBefore(startB);
  }
  return RANK[a.precision] < RANK[b.precision];
};

// A date as it is shown, as precise as it is: 1912, April 1912, 15 April
// 1912, or 20 July 1969, 20:17, a minute in the viewer's own time, as the
// times of posts are. In the viewer's language, by moment's.
export const formatDated = (dated) => {
  const start = startOf(dated);
  if (!start) {
    return '';
  }
  switch (dated.precision) {
    case YEAR:
      return String(start.year());
    case MONTH:
      return start.format('MMMM YYYY');
    case DAY:
      return start.format('LL');
    default:
      // In the viewer's own time, as every other time is shown.
      return start.clone().local().format('LLL');
  }
};

// What the browser's own input shows for a date, at a precision: a year
// as a number, then `month`, `date` and `datetime-local`, a minute in the
// viewer's own zone.
export const inputValueOf = (dated, precision) => {
  const start = startOf(dated);
  if (!start) {
    return '';
  }
  const local = dated.precision === MINUTE ? start.clone().local() : start;
  switch (precision) {
    case YEAR:
      return String(local.year());
    case MONTH:
      return local.format('YYYY-MM');
    case DAY:
      return local.format('YYYY-MM-DD');
    default:
      return local.format('YYYY-MM-DDTHH:mm');
  }
};

// The input each precision is picked with.
export const inputTypeOf = (precision) => {
  return {
    [YEAR]: 'number', [MONTH]: 'month', [DAY]: 'date', [MINUTE]: 'datetime-local',
  }[precision] || 'date';
};

// A date from what an input says, at its precision; a minute taken in the
// viewer's own zone, and kept with it. Null when it says none.
export const datedFrom = (value, precision) => {
  const text = (value || '').trim();
  if (!text) {
    return null;
  }
  let dated = null;
  if (precision === YEAR) {
    const year = Number(text);
    dated = Number.isInteger(year) && year >= 1 && year <= 9999 ?
      { date: String(year), precision } :
      null;
  } else if (precision === MINUTE) {
    const local = moment(text, 'YYYY-MM-DDTHH:mm', true);
    dated = local.isValid() ? { date: local.format(MINUTE_FORM), precision } : null;
  } else {
    dated = { date: text, precision };
  }
  return dated && startOf(dated) ? dated : null;
};

// The date a post goes in at, its own, as the server gives it: the minute
// it was posted, in UTC, and no caption.
export const ownDatedOf = (post) => {
  const posted = post && post.createdAt ? moment.utc(post.createdAt) : null;
  if (!posted || !posted.isValid()) {
    return null;
  }
  return { date: posted.format('YYYY-MM-DDTHH:mm[Z]'), precision: MINUTE };
};

// Whether a post's place in a timeline is other than its own: a date of
// the curator's, or a caption. What Reset takes away.
export const isEdited = (dated, post) => {
  if (!dated) {
    return false;
  }
  if (dated.caption) {
    return true;
  }
  const own = ownDatedOf(post);
  if (!own) {
    return false;
  }
  const start = startOf(dated);
  return dated.precision !== MINUTE || !start || !start.isSame(startOf(own));
};
