// Deleting one's old posts (roadmap row 132): the ages offered, what may be
// kept, and a choice as the card holds it.

// In days: off, a month, three months, six months, a year, two years.
const AGES = [0, 30, 90, 180, 365, 730];

// What may be kept, in the card's order.
const KEEPS = ['pinned', 'saved', 'articles', 'interactions'];

// The likes and reposts together that keep a post, unless chosen.
const MIN_INTERACTIONS = 10;

// A choice as the server sends it: { afterDays, keep, minInteractions }.
const fromServer = (data = {}) => {
  return {
    afterDays: Number(data.afterDays) || 0,
    keep: KEEPS.filter((each) => { return (data.keep || []).includes(each); }),
    minInteractions: Number(data.minInteractions) || MIN_INTERACTIONS,
  };
};

// A choice with one thing kept, or not, in the card's order.
const withKeep = (choice, each, on) => {
  const kept = new Set(choice.keep);
  if (on) {
    kept.add(each);
  } else {
    kept.delete(each);
  }
  return { ...choice, keep: KEEPS.filter((k) => { return kept.has(k); }) };
};

// Whether two choices delete the same posts. Off is off, whatever it keeps.
const isSame = (a, b) => {
  if (!a || !b) {
    return a === b;
  }
  if (!a.afterDays && !b.afterDays) {
    return true;
  }
  return a.afterDays === b.afterDays &&
    a.minInteractions === b.minInteractions &&
    a.keep.join() === b.keep.join();
};

export default {
  AGES,
  KEEPS,
  MIN_INTERACTIONS,
  fromServer,
  withKeep,
  isSame,
};
