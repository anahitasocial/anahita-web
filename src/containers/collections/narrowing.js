import utils from '../../utils';

// What a location is, for its address (utils.node.getKindURL).
const LOCATION_TYPE = 'node.tag.location-service.location.v1';

// Narrowing a collection by its posts' tags (roadmap row 204): of the posts
// shown already, only those that carry every tag chosen stay, in the page,
// with no request. Filtering, by contrast, asks the server again.
//
// A post's tags come with it when its list asks for them (include=tags):
// `hashtags` ({id, name}), `locations` ({id, name, alias, latitude,
// longitude}) and `mentions` ({id, name, handle}).

// The three kinds, in the order the widget shows them.
export const KINDS = ['locations', 'hashtags', 'mentions'];

// A tag as one choice: its kind and its id, so a hashtag and a location
// with the same id are never taken for each other.
export const keyOf = (kind, tag) => {
  return `${kind}:${tag.id}`;
};

// The keys of the tags one post carries.
export const keysOf = (post) => {
  const keys = new Set();
  KINDS.forEach((kind) => {
    (post[kind] || []).forEach((tag) => { keys.add(keyOf(kind, tag)); });
  });
  return keys;
};

// Each kind's tags across the posts, each once, the most carried first and,
// among equals, the first met first, in the collection's order.
export const tagsOf = (posts) => {
  const out = {};
  KINDS.forEach((kind) => {
    const found = new Map();
    (posts || []).forEach((post) => {
      const seen = new Set();
      (post[kind] || []).forEach((tag) => {
        if (seen.has(tag.id)) {
          return;
        }
        seen.add(tag.id);
        const known = found.get(tag.id);
        if (known) {
          known.count += 1;
        } else {
          found.set(tag.id, { tag, count: 1, order: found.size });
        }
      });
    });
    out[kind] = [...found.values()]
      .sort((a, b) => { return (b.count - a.count) || (a.order - b.order); })
      .map((entry) => { return entry.tag; });
  });
  return out;
};

// Whether any post has a tag at all.
export const hasTags = (tags) => {
  return KINDS.some((kind) => { return tags[kind].length > 0; });
};

// The posts that carry every chosen tag, in their order; all of them when
// nothing is chosen.
export const narrow = (posts, chosen) => {
  if (!chosen || chosen.size === 0) {
    return posts || [];
  }
  return (posts || []).filter((post) => {
    const keys = keysOf(post);
    return [...chosen].every((key) => { return keys.has(key); });
  });
};

// The places to pin on the map: those of the posts that stay, and any
// chosen, each once.
export const pinsOf = (posts, chosen, all) => {
  const ids = new Set();
  (posts || []).forEach((post) => {
    (post.locations || []).forEach((tag) => { ids.add(tag.id); });
  });
  return all.filter((tag) => {
    return ids.has(tag.id) || (chosen && chosen.has(keyOf('locations', tag)));
  });
};

// Where each tag's own page is: a hashtag by its name in lower case, as
// its links in a post's text are; a location by its id and alias; a
// profile by its handle.
export const urlOf = (kind, tag) => {
  switch (kind) {
    case 'hashtags':
      return `/hashtags/${encodeURIComponent(tag.name.toLowerCase())}/`;
    case 'locations':
      return utils.node.getKindURL({ ...tag, type: LOCATION_TYPE });
    case 'mentions':
      return `/@${tag.handle}/`;
    default:
      return '/';
  }
};
