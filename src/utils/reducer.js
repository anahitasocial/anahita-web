import _ from './lodash';

// The shape every list slice has. Defaulted here because a parent can be
// written to before anything has browsed it — tagging a location adds to a
// slice the gadget never fills in, and `{ ...undefined }.byId` is undefined,
// which threw before the add could resolve.
const emptyList = () => {
  return {
    byId: {},
    allIds: [],
  };
};

const editItem = (list, item, defaultItem) => {
  const items = {
    ...emptyList(),
    ...list,
  };

  // Replaced, not written through. The spread above is shallow, so byId and
  // allIds were still the previous state's own objects and both helpers
  // edited them in place — mutating the state redux had already handed out.
  items.byId = {
    ...items.byId,
    [item.id]: item,
  };
  items.allIds = _.union(items.allIds, [item.id]);
  items.current = {
    ...defaultItem,
    ...item,
  };

  return items;
};

// The list after a post was pinned or unpinned.
//
// A profile has one pin, so pinning a post takes the pin from whichever
// post on that profile had it. The server does that; this does the same to
// the copies held here, so the old one does not go on saying it is pinned.
// Works on any list of posts or of feed items: a feed item that is a repost
// is left alone, the mark is on posts.
//
// Returns the same list when nothing in it changes.
const pinChanged = (list, node) => {
  if (!list || !list.byId || !node || !node.id) {
    return list;
  }

  const ownerId = node.owner && node.owner.id;
  const byId = { ...list.byId };
  let changed = false;

  Object.keys(byId).forEach((key) => {
    const item = byId[key];
    if (!item) {
      return;
    }

    if (item.id === node.id) {
      if (Boolean(item.pinned) !== Boolean(node.pinned)) {
        byId[key] = { ...item, pinned: Boolean(node.pinned) };
        changed = true;
      }
      return;
    }

    const sameProfile = ownerId && item.owner && item.owner.id === ownerId;
    if (node.pinned && sameProfile && item.pinned) {
      byId[key] = { ...item, pinned: false };
      changed = true;
    }
  });

  if (!changed) {
    return list;
  }

  const current = list.current && byId[list.current.id] ?
    { ...list.current, pinned: byId[list.current.id].pinned } :
    list.current;

  return { ...list, byId, current };
};

// The list after the viewer saved a post, or took it out of what they
// saved: the mark on that post, wherever it is in the list, and on a post a
// feed item reposts. Returns the same list when nothing in it changes.
const savedChanged = (list, id, saved) => {
  if (!list || !list.byId || !id) {
    return list;
  }

  const byId = { ...list.byId };
  let changed = false;

  Object.keys(byId).forEach((key) => {
    const item = byId[key];
    if (!item) {
      return;
    }

    if (item.id === id && Boolean(item.isSavedByViewer) !== Boolean(saved)) {
      byId[key] = { ...item, isSavedByViewer: Boolean(saved) };
      changed = true;
    }

    const { parent } = item;
    if (parent && parent.id === id && Boolean(parent.isSavedByViewer) !== Boolean(saved)) {
      byId[key] = {
        ...byId[key],
        parent: { ...parent, isSavedByViewer: Boolean(saved) },
      };
      changed = true;
    }
  });

  if (!changed) {
    return list;
  }

  const current = list.current && list.current.id === id ?
    { ...list.current, isSavedByViewer: Boolean(saved) } :
    list.current;

  return { ...list, byId, current };
};

// The list after the viewer put a post in one of their word filters
// (anahita-services row 211): a Hide filter takes it out, and reposts of
// it; Warn or Blur adds the filter to what it matched, on the post and on
// every repost of it. The post's own page is never filtered: `current`
// stays as it was.
const filteredChanged = (list, id, match) => {
  if (!list || !list.byId || !list.allIds || !id || !match) {
    return list;
  }

  const byId = { ...list.byId };
  const add = (post) => {
    const kept = (post.filtered || []).filter((other) => { return other.id !== match.id; });
    return { ...post, filtered: [...kept, match] };
  };

  if (match.action === 'hide') {
    const gone = list.allIds.filter((key) => {
      const item = byId[key];
      return Boolean(item) && (item.id === id || Boolean(item.parent && item.parent.id === id));
    });
    if (gone.length === 0) {
      return list;
    }
    gone.forEach((key) => { delete byId[key]; });
    return {
      ...list,
      byId,
      allIds: list.allIds.filter((key) => { return !gone.includes(key); }),
    };
  }

  let changed = false;
  Object.keys(byId).forEach((key) => {
    const item = byId[key];
    if (!item) {
      return;
    }
    if (item.id === id) {
      byId[key] = add(item);
      changed = true;
    }
    if (item.parent && item.parent.id === id) {
      byId[key] = { ...byId[key], parent: add(item.parent) };
      changed = true;
    }
  });

  return changed ? { ...list, byId } : list;
};

// The list after the viewer liked a post, or took the like back: the mark
// and the count on every copy of that post in the list, the post itself and
// a post a feed item reposts. One post shows twice when it is in the feed
// and reposted in it too; liking one copy left the other unliked, and
// liking that one was then refused as liked already (roadmap row 167).
// Returns the same list when nothing in it changes.
const likeChanged = (list, node) => {
  if (!list || !list.byId || !node || !node.id) {
    return list;
  }

  const liked = Boolean(node.isLikedByViewer);
  const marks = { isLikedByViewer: liked };
  if (typeof node.likesCount === 'number') {
    marks.likesCount = node.likesCount;
  }
  const differs = (copy) => {
    return Boolean(copy.isLikedByViewer) !== liked ||
      (marks.likesCount !== undefined && copy.likesCount !== marks.likesCount);
  };

  const byId = { ...list.byId };
  let changed = false;

  Object.keys(byId).forEach((key) => {
    const item = byId[key];
    if (!item) {
      return;
    }

    if (item.id === node.id && differs(item)) {
      byId[key] = { ...item, ...marks };
      changed = true;
    }

    const { parent } = item;
    if (parent && parent.id === node.id && differs(parent)) {
      byId[key] = {
        ...byId[key],
        parent: { ...parent, ...marks },
      };
      changed = true;
    }
  });

  if (!changed) {
    return list;
  }

  const current = list.current && list.current.id === node.id ?
    { ...list.current, ...marks } :
    list.current;

  return { ...list, byId, current };
};

const deleteItem = (list, item, defaultItem) => {
  const items = {
    ...emptyList(),
    ...list,
  };

  items.byId = _.omit(items.byId, [item.id]);
  items.allIds = items.allIds.filter((id) => {
    return id !== item.id;
  });
  items.current = { ...defaultItem };

  return items;
};

export default {
  editItem,
  deleteItem,
  pinChanged,
  savedChanged,
  filteredChanged,
  likeChanged,
};
