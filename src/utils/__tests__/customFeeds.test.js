/**
 * @jest-environment node
 */
/* eslint-env jest */
import i18n from '../../languages';
import feeds from '../customFeeds';

const t = (key, options) => {
  return i18n.t(key, { lng: 'en-CA', ...options });
};

describe('a custom feed\'s definition', () => {
  it('is made whole from whatever part of it there is', () => {
    expect(feeds.complete(undefined)).toEqual({
      sources: { following: false, actors: [] },
      filters: {
        actorTypes: [],
        mediaTypes: [],
        hashtagsAny: [],
        keywordsAny: [],
        locationsAny: [],
        authors: [],
        language: '',
        near: null,
        origin: '',
      },
      exclude: { hashtags: [], keywords: [], actors: [] },
      includeReplies: false,
      order: 'newest',
      match: 'all',
    });
    expect(feeds.complete({ filters: { hashtagsAny: ['garden'] } }).filters.hashtagsAny).toEqual(['garden']);
    expect(feeds.starting().sources.following).toBe(true);
    expect(feeds.ofHashtag('garden').filters.hashtagsAny).toEqual(['garden']);
    // A place is known by its number, however it reached here.
    expect(feeds.ofLocation('42').filters.locationsAny).toEqual([42]);
    expect(feeds.problem(feeds.ofLocation(42))).toBe('');
  });

  it('keeps hashtags and keywords as the server does', () => {
    expect(feeds.cleanHashtag(' #Garden ')).toBe('garden');
    expect(feeds.cleanHashtag('##seeds')).toBe('seeds');
    expect(feeds.cleanKeyword('  heirloom   tomato ')).toBe('heirloom tomato');
  });

  it('is refused when it would be the whole site', () => {
    expect(feeds.problem({})).toBe('too_broad');
    expect(feeds.problem({ filters: { mediaTypes: ['photo'] } })).toBe('too_broad');
    expect(feeds.problem({ filters: { actorTypes: ['group'] } })).toBe('too_broad');
    // The site's own timeline (roadmap row 175), and not everything from
    // elsewhere.
    expect(feeds.problem({ filters: { origin: 'here' } })).toBe('');
    expect(feeds.problem({ filters: { origin: 'elsewhere' } })).toBe('too_broad');
    expect(feeds.problem({ sources: { following: true } })).toBe('');
    expect(feeds.problem({ sources: { actors: [4] } })).toBe('');
    expect(feeds.problem({ filters: { hashtagsAny: ['garden'] } })).toBe('');
    expect(feeds.problem({ filters: { keywordsAny: ['compost'] } })).toBe('');
    expect(feeds.problem({ filters: { locationsAny: [9] } })).toBe('');
  });

  it('is refused past the limits', () => {
    const many = (count) => {
      return Array.from({ length: count }, (unused, index) => {
        return `word${index}`;
      });
    };

    expect(feeds.problem({ filters: { hashtagsAny: many(41) } })).toBe('too_many_hashtags');
    expect(feeds.problem({ filters: { keywordsAny: many(41) } })).toBe('too_many_keywords');
    expect(feeds.problem({ sources: { following: true }, exclude: { keywords: many(41) } })).toBe('too_many_keywords');
    const places = (count) => {
      return Array.from({ length: count }, (unused, index) => {
        return index + 1;
      });
    };
    expect(feeds.problem({ filters: { locationsAny: places(41) } })).toBe('too_many_locations');
    // A region's places, and a country's words, fit (the user, 2026-11-01).
    expect(feeds.problem({ filters: { locationsAny: places(40) } })).toBe('');
    expect(feeds.problem({ filters: { keywordsAny: many(40) } })).toBe('');
    expect(feeds.problem({ filters: { hashtagsAny: many(40) } })).toBe('');
    expect(feeds.problem({ filters: { keywordsAny: ['a'] } })).toBe('keyword_length');
    const ids = Array.from({ length: 101 }, (unused, index) => {
      return index + 1;
    });
    expect(feeds.problem({ sources: { actors: ids } })).toBe('too_many_actors');
  });

  it('has a link worth sending only when somebody else can open it', () => {
    expect(feeds.isShared({ access: 'myself' })).toBe(false);
    expect(feeds.isShared({ access: 'followers' })).toBe(true);
    expect(feeds.isShared({ access: 'public' })).toBe(true);
    expect(feeds.isShared({})).toBe(false);
    expect(feeds.urlOf({ id: 12 })).toBe('/feeds/12');
  });

  it('says when it was made, or nothing when it does not know', () => {
    expect(feeds.madeOn({ createdAt: '2026-10-11T18:30:00Z' }, 'en-GB')).toMatch(/1[01] October 2026/);
    expect(feeds.madeOn({}, 'en-GB')).toBe('');
    expect(feeds.madeOn({ createdAt: 'not a date' }, 'en-GB')).toBe('');
  });

  it('is read from a search result', () => {
    const node = {
      id: 12,
      type: 'node.feed.feed-service.generator.v1',
      name: 'Gardens',
      access: 'public',
      feed: { icon: 'hashtag', definition: { filters: { hashtagsAny: ['garden'] } } },
    };

    expect(feeds.isFeed(node)).toBe(true);
    expect(feeds.isFeed({ type: 'node.medium.text-service.note.v1' })).toBe(false);
    expect(feeds.isFeed(undefined)).toBe(false);

    const feed = feeds.fromSearch(node);
    expect(feed.icon).toBe('hashtag');
    expect(feed.definition.filters.hashtagsAny).toEqual(['garden']);
    expect(feed.definition.sources.following).toBe(false);
    expect(feeds.fromSearch({ id: 1, type: node.type }).icon).toBe('feed');
  });

  it('tells two definitions apart by what they show', () => {
    expect(feeds.fingerprint({ sources: { following: true } }))
      .toBe(feeds.fingerprint(feeds.starting()));
    expect(feeds.fingerprint(feeds.starting())).not.toBe(feeds.fingerprint(feeds.ofHashtag('garden')));
  });
});

describe('any or all (roadmap row 149)', () => {
  it('starts a new feed at any, and keeps what a saved one says', () => {
    expect(feeds.starting().match).toBe('any');
    expect(feeds.complete({ sources: { following: true } }).match).toBe('all');
    expect(feeds.complete({ match: 'any' }).match).toBe('any');
    expect(feeds.complete({ match: 'some' }).match).toBe('all');
  });

  it('is a choice once two kinds of thing are asked for', () => {
    expect(feeds.matchingKinds(feeds.starting())).toBe(1);
    expect(feeds.matchesAny(feeds.starting())).toBe(false);
    const both = { sources: { actors: [4] }, filters: { hashtagsAny: ['ceres'] }, match: 'any' };
    expect(feeds.matchingKinds(both)).toBe(2);
    expect(feeds.matchesAny(both)).toBe(true);
    expect(feeds.matchesAny({ ...both, match: 'all' })).toBe(false);
  });

  it('says or between what a post may match', () => {
    const anyOf = {
      sources: { actors: [4] },
      filters: { hashtagsAny: ['ceres'], keywordsAny: ['dock'] },
      match: 'any',
    };
    expect(feeds.summary(anyOf, t, { names: { 4: 'Naomi' } }))
      .toBe('Posts from Naomi, or tagged #ceres, or mentioning “dock”, without replies, newest first.');
    expect(feeds.summary({ filters: { hashtagsAny: ['ceres'], keywordsAny: ['dock'] }, match: 'any' }, t))
      .toBe('Posts from everyone, tagged #ceres, or mentioning “dock”, without replies, newest first.');
    expect(feeds.summary({ ...anyOf, match: 'all' }, t, { names: { 4: 'Naomi' } }))
      .toBe('Posts from Naomi, tagged #ceres, mentioning “dock”, without replies, newest first.');
  });
});

describe('what a custom feed shows, in a sentence', () => {
  it('is the plainest for a feed of profiles followed', () => {
    expect(feeds.summary(feeds.starting(), t))
      .toBe('Posts from profiles you follow, without replies, newest first.');
    expect(feeds.summary(feeds.starting(), t, { isOwn: false }))
      .toBe('Posts from profiles its owner follows, without replies, newest first.');
  });

  it('names the hashtag of a feed of one', () => {
    expect(feeds.summary(feeds.ofHashtag('garden'), t))
      .toBe('Posts from everyone, tagged #garden, without replies, newest first.');
  });

  it('says every part of a full one', () => {
    const definition = {
      sources: { following: true, actors: [4, 7] },
      filters: {
        mediaTypes: ['photo', 'note'],
        actorTypes: ['group'],
        hashtagsAny: ['garden', 'seeds'],
        keywordsAny: ['compost'],
        locationsAny: [9],
        language: 'fr',
      },
      exclude: { hashtags: ['spam'], keywords: ['ad'], actors: [11] },
      includeReplies: true,
    };

    expect(feeds.summary(definition, t, { names: { 4: 'Carol', 7: 'Cyclists', 9: 'The allotment' } }))
      .toBe('Photos and notes from profiles you follow and Carol and Cyclists, posted on groups, ' +
        'tagged #garden or #seeds, mentioning “compost”, at The allotment, in FR, ' +
        'leaving out #spam, “ad” and 1 chosen profile, with replies, newest first.');
  });

  it('counts the profiles it cannot name', () => {
    expect(feeds.summary({ sources: { actors: [4, 7] } }, t))
      .toBe('Posts from 2 chosen profiles, without replies, newest first.');
    expect(feeds.summary({ sources: { actors: [4] } }, t))
      .toBe('Posts from 1 chosen profile, without replies, newest first.');
  });

  it('reads the names sent with a feed', () => {
    expect(feeds.namesOf([{ id: 4, name: 'Carol' }, { id: 9, name: '', alias: 'the-allotment' }]))
      .toEqual({ 4: 'Carol', 9: 'the-allotment' });
    expect(feeds.namesOf(undefined)).toEqual({});
  });
});

describe('an area and where posts were written', () => {
  const keysOf = (key, values = {}) => {
    return `${key}${values.count !== undefined ? `:${values.count}` : ''}`;
  };
  const around = (radiusKm) => {
    return { filters: { near: { latitude: 49.28, longitude: -123.12, radiusKm } } };
  };

  it('narrows as a place does, within 1 to 500 km', () => {
    expect(feeds.narrows(around(10))).toBe(true);
    expect(feeds.problem(around(10))).toBe('');
    expect(feeds.problem(around(900))).toBe('invalid_near');
    expect(feeds.problem({})).toBe('too_broad');
  });

  it('is said in the summary', () => {
    const said = feeds.summary({ filters: { ...around(25).filters, origin: 'elsewhere' } }, keysOf);
    expect(said).toContain('customFeeds:summary.near:25');
    expect(said).toContain('customFeeds:summary.origin.elsewhere');
  });
});

describe('a feed\'s address (roadmap row 176)', () => {
  it('reads as its name, and is opened by its id alone', () => {
    expect(feeds.urlOf({ id: 12, slug: 'arts-design' })).toBe('/feeds/12-arts-design');
    expect(feeds.urlOf({ id: 13, slug: '' })).toBe('/feeds/13');
    expect(feeds.idOf('12-arts-design')).toBe(12);
    expect(feeds.idOf('12-an-old-name')).toBe(12);
    expect(feeds.idOf('12')).toBe(12);
    expect(feeds.idOf('add')).toBe(0);
    // As a tab of Home, the same way.
    expect(feeds.homeUrlOf({ id: 12, slug: 'arts-design' })).toBe('/?feed=12-arts-design');
    expect(feeds.homeUrlOf({ id: 13 })).toBe('/?feed=13');
  });
});
