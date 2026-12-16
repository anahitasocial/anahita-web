// Custom feeds: what one shows (its definition), kept in the shape the server
// reads, and put into words.
//
// The server checks every definition and is the one that decides. What is
// here keeps the editor from offering what it would refuse, and says in a
// sentence what a feed shows, so that nothing about a feed is hidden from
// whoever reads it.

const MEDIA_TYPES = ['note', 'article', 'topic', 'photo', 'video', 'audio'];
const ACTOR_TYPES = ['person', 'group', 'event', 'channel'];
const ACCESS = ['myself', 'followers', 'registered', 'public'];

// The server's limits, repeated so the editor can stop at them.
const LIMITS = {
  actors: 100,
  hashtags: 40,
  keywords: 40,
  locations: 40,
  keywordMin: 2,
  keywordMax: 50,
  pinned: 10,
  // An area's radius, in kilometres (feeds.MinRadiusKm, MaxRadiusKm).
  radiusMin: 1,
  radiusMax: 500,
};

const MATCH_ALL = 'all';
const MATCH_ANY = 'any';

const list = (value) => {
  return Array.isArray(value) ? value : [];
};

// A definition with every part present, from one that may have some
// missing: a new feed, or what the server sent.
const complete = (definition) => {
  const given = definition || {};
  const sources = given.sources || {};
  const filters = given.filters || {};
  const exclude = given.exclude || {};

  return {
    sources: {
      following: Boolean(sources.following),
      actors: list(sources.actors),
    },
    filters: {
      actorTypes: list(filters.actorTypes),
      mediaTypes: list(filters.mediaTypes),
      hashtagsAny: list(filters.hashtagsAny),
      keywordsAny: list(filters.keywordsAny),
      locationsAny: list(filters.locationsAny),
      // Only posts these profiles wrote: it always narrows, whatever the
      // match (the user, 2026-12-16: "every time I had a coffee").
      authors: list(filters.authors),
      language: filters.language || '',
      // An area: a point and a radius in kilometres, or nothing.
      near: filters.near && filters.near.radiusKm ? {
        latitude: Number(filters.near.latitude),
        longitude: Number(filters.near.longitude),
        radiusKm: Number(filters.near.radiusKm),
        // Wherever its reader is, rather than a point kept with it.
        live: Boolean(filters.near.live),
      } : null,
      // Where it was written: '' anywhere, 'here', or 'elsewhere'.
      origin: filters.origin || '',
    },
    exclude: {
      hashtags: list(exclude.hashtags),
      keywords: list(exclude.keywords),
      actors: list(exclude.actors),
    },
    includeReplies: Boolean(given.includeReplies),
    order: given.order || 'newest',
    // Whether a post must match every kind of thing asked for, or one of
    // them (anahita-services roadmap row 149). A feed that says nothing is
    // all, as every feed saved before was.
    match: given.match === MATCH_ANY ? MATCH_ANY : MATCH_ALL,
  };
};

// What a new feed starts as: whoever the viewer follows, and, once more is
// asked for, a post matching any of it (the user, 2026-11-15).
const starting = () => {
  return complete({ sources: { following: true }, match: MATCH_ANY });
};

// A feed of one hashtag, over the whole site.
const ofHashtag = (hashtag) => {
  return complete({ filters: { hashtagsAny: [hashtag] } });
};

// A feed of any of several hashtags, over the whole site.
const ofHashtags = (hashtags) => {
  return complete({ filters: { hashtagsAny: hashtags } });
};

// A feed of one place, over the whole site.
const ofLocation = (id) => {
  return complete({ filters: { locationsAny: [Number(id)] } });
};

// A hashtag as the server keeps it: no "#", lower case.
const cleanHashtag = (value = '') => {
  return value.trim().replace(/^#+/, '').toLowerCase();
};

const cleanKeyword = (value = '') => {
  return value.trim().replace(/\s+/g, ' ');
};

const hasSources = (definition) => {
  const { sources } = complete(definition);

  return sources.following || sources.actors.length > 0;
};

// How many kinds of thing a post is asked to match: where it comes from,
// its hashtags, its words, its locations and its area. Any or all is a
// choice from two.
const matchingKinds = (definition) => {
  const { filters } = complete(definition);

  return [
    hasSources(definition),
    filters.hashtagsAny.length > 0,
    filters.keywordsAny.length > 0,
    filters.locationsAny.length > 0,
    Boolean(filters.near),
  ].filter(Boolean).length;
};

// Whether a post matching one of what is asked for is in.
const matchesAny = (definition) => {
  return complete(definition).match === MATCH_ANY && matchingKinds(definition) > 1;
};

const narrows = (definition) => {
  const { filters } = complete(definition);

  return filters.hashtagsAny.length > 0 ||
    filters.keywordsAny.length > 0 ||
    filters.locationsAny.length > 0 ||
    filters.authors.length > 0 ||
    Boolean(filters.near);
};

// Why the server would refuse this definition, as the word it would answer
// with, or '' when it would not. Only what can be told here.
const problem = (definition) => {
  const { sources, filters, exclude } = complete(definition);

  // The whole site only through what narrows it, or as what was written
  // here: the site's own timeline (anahita-services roadmap row 175).
  if (!hasSources(definition) && !narrows(definition) && filters.origin !== 'here') {
    return 'too_broad';
  }
  if (sources.actors.length > LIMITS.actors || exclude.actors.length > LIMITS.actors ||
    filters.authors.length > LIMITS.actors) {
    return 'too_many_actors';
  }
  if (filters.hashtagsAny.length > LIMITS.hashtags || exclude.hashtags.length > LIMITS.hashtags) {
    return 'too_many_hashtags';
  }
  if (filters.keywordsAny.length > LIMITS.keywords || exclude.keywords.length > LIMITS.keywords) {
    return 'too_many_keywords';
  }
  if (filters.locationsAny.length > LIMITS.locations) {
    return 'too_many_locations';
  }
  if (filters.near && (filters.near.radiusKm < LIMITS.radiusMin ||
    filters.near.radiusKm > LIMITS.radiusMax)) {
    return 'invalid_near';
  }

  const badKeyword = [...filters.keywordsAny, ...exclude.keywords].find((keyword) => {
    return keyword.length < LIMITS.keywordMin || keyword.length > LIMITS.keywordMax;
  });
  if (badKeyword !== undefined) {
    return 'keyword_length';
  }

  return '';
};

// A definition as one string, to tell whether two show the same thing.
const fingerprint = (definition) => {
  const whole = complete(definition);
  // With one kind of thing to match, any and all show the same.
  if (matchingKinds(whole) < 2) {
    whole.match = MATCH_ALL;
  }
  return JSON.stringify(whole);
};

const joined = (words, t) => {
  if (words.length <= 1) {
    return words.join('');
  }

  return t('customFeeds:summary.list', {
    first: words.slice(0, -1).join(', '),
    last: words[words.length - 1],
  });
};

// What a feed shows, in a sentence: "Photos and notes from profiles you
// follow, tagged #garden or #seeds, without replies, newest first."
//
// `t` is the translator, and `names` the names of the profiles and places
// the definition lists, by id, where they are known. Whose feed it is
// changes the wording of "follow": yours, or its owner's.
const summary = (definition, t, { names = {}, isOwn = true } = {}) => {
  const {
    sources, filters, exclude, includeReplies,
  } = complete(definition);

  const named = (ids, countKey) => {
    const known = ids.map((id) => {
      return names[id];
    }).filter(Boolean);

    return known.length === ids.length && known.length <= 3 ?
      joined(known, t) :
      t(countKey, { count: ids.length });
  };

  const kinds = filters.mediaTypes.length > 0 ?
    joined(filters.mediaTypes.map((kind) => {
      return t(`customFeeds:summary.media.${kind}`);
    }), t) :
    t('customFeeds:summary.media.any');

  const from = [];
  if (sources.following) {
    from.push(t(isOwn ? 'customFeeds:summary.following' : 'customFeeds:summary.followingOwner'));
  }
  if (sources.actors.length > 0) {
    from.push(named(sources.actors, 'customFeeds:summary.profiles'));
  }
  if (from.length === 0) {
    from.push(t('customFeeds:summary.everyone'));
  }

  const parts = [t('customFeeds:summary.from', { kinds, from: joined(from, t) })];
  // Whoever wrote them, which narrows whatever else is asked.
  if (filters.authors.length > 0) {
    parts.push(t('customFeeds:summary.by', {
      who: named(filters.authors, 'customFeeds:summary.people'),
    }));
  }

  // What a post is asked to match. With any (anahita-services roadmap row
  // 149), "or" between them: "from Naomi, or tagged #ceres".
  const matching = [];
  if (filters.hashtagsAny.length > 0) {
    matching.push(t('customFeeds:summary.tagged', {
      tags: filters.hashtagsAny.map((tag) => { return `#${tag}`; }).join(t('customFeeds:summary.or')),
    }));
  }
  if (filters.keywordsAny.length > 0) {
    matching.push(t('customFeeds:summary.mentioning', {
      words: filters.keywordsAny.map((word) => { return `“${word}”`; }).join(t('customFeeds:summary.or')),
    }));
  }
  if (filters.locationsAny.length > 0) {
    matching.push(t('customFeeds:summary.at', {
      places: named(filters.locationsAny, 'customFeeds:summary.places'),
    }));
  }
  if (filters.near) {
    matching.push(t(filters.near.live ? 'customFeeds:summary.nearLive' : 'customFeeds:summary.near', {
      count: filters.near.radiusKm,
    }));
  }

  const on = filters.actorTypes.length > 0 ?
    t('customFeeds:summary.on', {
      kinds: joined(filters.actorTypes.map((kind) => {
        return t(`customFeeds:summary.actor.${kind}`);
      }), t),
    }) :
    '';

  if (matchesAny(definition)) {
    // From everyone, the first of them reads on from "from everyone".
    const fromSomebody = hasSources(definition);
    matching.forEach((part, index) => {
      parts.push(index === 0 && !fromSomebody ? part : t('customFeeds:summary.orThat', { part }));
    });
    if (on) {
      parts.push(on);
    }
  } else {
    if (on) {
      parts.push(on);
    }
    parts.push(...matching);
  }
  if (filters.origin) {
    parts.push(t(`customFeeds:summary.origin.${filters.origin}`));
  }
  if (filters.language) {
    parts.push(t('customFeeds:summary.language', { language: filters.language.toUpperCase() }));
  }

  const without = [
    ...exclude.hashtags.map((tag) => { return `#${tag}`; }),
    ...exclude.keywords.map((word) => { return `“${word}”`; }),
  ];
  if (exclude.actors.length > 0) {
    without.push(named(exclude.actors, 'customFeeds:summary.profiles'));
  }
  if (without.length > 0) {
    parts.push(t('customFeeds:summary.without', { what: joined(without, t) }));
  }

  parts.push(t(includeReplies ? 'customFeeds:summary.withReplies' : 'customFeeds:summary.withoutReplies'));
  parts.push(t('customFeeds:summary.newest'));

  const sentence = parts.join(', ');

  return `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)}.`;
};

// The names of what a feed's definition lists, by id, from what the server
// sent with it.
const namesOf = (references) => {
  const names = {};

  list(references).forEach((node) => {
    names[node.id] = node.name || node.title || node.alias || '';
  });

  return names;
};

// Whether anybody but its owner can open a feed.
const isShared = (feed) => {
  return Boolean(feed) && Boolean(feed.access) && feed.access !== 'myself';
};

// Where a feed is read: /feeds/12-arts-design, its name as the server
// makes it readable (`slug`, roadmap row 176), or /feeds/12 without one.
const urlOf = (feed) => {
  return feed.slug ? `/feeds/${feed.id}-${feed.slug}` : `/feeds/${feed.id}`;
};

// A feed open as a tab of Home: /?feed=12-arts-design, as its own page
// reads (roadmap row 176).
const homeParamOf = (feed) => {
  return feed.slug ? `${feed.id}-${feed.slug}` : `${feed.id}`;
};

const homeUrlOf = (feed) => {
  return `/?feed=${homeParamOf(feed)}`;
};

// The feed an address names: only its id is read, so an address with an
// old name, or none, still opens it.
const idOf = (param = '') => {
  const id = parseInt(String(param), 10);
  return Number.isNaN(id) ? 0 : id;
};

const FEED_TYPE = 'node.feed.feed-service.generator.v1';

// Whether a node, as search sends one, is a custom feed.
const isFeed = (node) => {
  return Boolean(node) && node.type === FEED_TYPE;
};

// A feed as search sends it, a node with a `feed` block, in the shape the
// rest of the app has a feed in.
const fromSearch = (node) => {
  const details = node.feed || {};

  return {
    id: node.id,
    type: node.type,
    name: node.name || '',
    body: node.body || '',
    access: node.access || '',
    icon: details.icon || 'feed',
    definition: complete(details.definition),
    owner: node.owner,
    createdAt: node.createdAt,
  };
};

// When a feed was made, as a date to read: "11 October 2026". '' for one
// with no date.
const madeOn = (feed, language) => {
  const made = feed && feed.createdAt ? new Date(feed.createdAt) : null;

  if (!made || Number.isNaN(made.getTime())) {
    return '';
  }

  try {
    return new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(made);
  } catch (e) {
    return made.toDateString();
  }
};

// What to share of a feed: where it is, its name, and who can see it.
const toShare = (feed) => {
  return {
    path: urlOf(feed),
    title: feed.name,
    text: feed.body,
    access: feed.access,
  };
};

// Where a feed is opened after it is saved: Home on its tab when it is kept
// there, and its own page otherwise.
const whereToRead = (feed) => {
  return feed.isPinned ? homeUrlOf(feed) : urlOf(feed);
};

// Leaves a dialog that has an address of its own: back to wherever it was
// opened from, or to `fallback` when it was opened by its address, with
// nothing before it to go back to.
const leave = (navigate, fallback) => {
  const state = (typeof window !== 'undefined' && window.history && window.history.state) || {};

  if (state.idx > 0) {
    navigate(-1);
  } else {
    navigate(fallback, { replace: true });
  }
};

export default {
  MEDIA_TYPES,
  ACTOR_TYPES,
  ACCESS,
  LIMITS,
  MATCH_ALL,
  MATCH_ANY,
  complete,
  starting,
  ofHashtag,
  ofHashtags,
  ofLocation,
  cleanHashtag,
  cleanKeyword,
  hasSources,
  matchingKinds,
  matchesAny,
  narrows,
  problem,
  fingerprint,
  summary,
  namesOf,
  isShared,
  isFeed,
  fromSearch,
  leave,
  madeOn,
  toShare,
  urlOf,
  idOf,
  homeParamOf,
  homeUrlOf,
  whereToRead,
};
