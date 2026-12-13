// A person's word filters (anahita-services row 211,
// docs/word-filters.md): what a post they read matched, as the server
// sends it, `filtered: [{ id, name, action, words }]`, to them alone.
//
// Hide never arrives: the server leaves such a post out. Warn folds a post
// to one line; Blur blurs its pictures. Warn wins over Blur.

const WARN = 'warn';
const BLUR = 'blur';
const HIDE = 'hide';

const ACTIONS = [WARN, BLUR, HIDE];
const PLACES = ['home', 'notifications', 'public', 'threads', 'profiles'];
// How long a filter may last, in seconds: Mastodon's own choices. 0 is
// never.
const ENDS = [0, 1800, 3600, 21600, 43200, 86400, 604800];

// Pixelfed's limits, as the server keeps them.
const MOST_FILTERS = 20;
const MOST_WORDS = 10;
const SHORTEST_WORD = 2;
const LONGEST_WORD = 40;
const LONGEST_NAME = 100;

const NONE = { action: '', names: '' };

// What a post's filters do: the strongest action, and the names of the
// filters that do it, joined; NONE when none matched.
const of = (post) => {
  const matches = (post && Array.isArray(post.filtered)) ? post.filtered : [];
  const warned = matches.filter((match) => { return match.action === WARN; });
  const blurred = matches.filter((match) => { return match.action === BLUR; });
  const chosen = warned.length > 0 ? warned : blurred;
  if (chosen.length === 0) {
    return NONE;
  }
  return {
    action: chosen[0].action,
    names: chosen.map((match) => { return match.name; }).join(', '),
  };
};

// Whether a filter has ended by now.
const hasEnded = (filter, now = Date.now()) => {
  return Boolean(filter && filter.endsAt) && new Date(filter.endsAt).getTime() <= now;
};

// Whether a word or phrase can be kept: 2 to 40 characters.
const isWord = (text) => {
  const { length } = Array.from((text || '').trim());
  return length >= SHORTEST_WORD && length <= LONGEST_WORD;
};

export default {
  WARN,
  BLUR,
  HIDE,
  ACTIONS,
  PLACES,
  ENDS,
  MOST_FILTERS,
  MOST_WORDS,
  LONGEST_WORD,
  LONGEST_NAME,
  NONE,
  of,
  hasEnded,
  isWord,
};
