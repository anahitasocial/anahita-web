import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import apis from '../../api';
import playlist from '../../utils/playlist';
import utils from '../../utils';
import { ITEMS_CHANGED, announceItemsCounted } from './itemsChanged';
import useLightboxParam from '../media/useLightboxParam';
import {
  KINDS,
  hasTags,
  keyOf,
  narrow,
  tagsOf,
} from './narrowing';

// A collection's posts, read for its page with their tags, and the tags
// chosen to narrow them by (roadmap row 204). Its page holds both, for the
// Narrow button and dialog on the collection's card and its posts further
// down to share. Called on every post's page, it reads nothing for a post
// that is not a collection (`enabled`).
//
// `items` is every post, null while they are first read; `shown` those
// that stay, carrying every tag chosen. Nothing is kept: leaving the page
// lets the choice go.
//
// The post open in the lightbox is in the address (`?lightbox=<id>`), but
// in a dialog (`inAddress` false), whose address is the page's.
const useCollectionPosts = (collection, enabled = true, inAddress = true) => {
  // Its kind's address: /collections.
  const ns = utils.node.getNamespace(collection);
  const [items, setItems] = useState(null);
  // Counted up when its posts change here, such as their order, to read
  // them again.
  const [changes, setChanges] = useState(0);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    const onChanged = (event) => {
      if (event.detail && event.detail.id === collection.id) {
        setChanges((n) => { return n + 1; });
      }
    };
    window.addEventListener(ITEMS_CHANGED, onChanged);
    return () => { window.removeEventListener(ITEMS_CHANGED, onChanged); };
  }, [enabled, collection.id]);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    let current = true;
    apis[ns].browseItems(collection.id, { include: 'tags' }).then((response) => {
      if (current) {
        const read = response.data.data || [];
        setItems(read);
        announceItemsCounted(collection.id, read.length);
      }
    }).catch(() => {
      // Nothing to say where the collection itself is shown: its posts are
      // left out, as they would be with none.
      if (current) {
        setItems([]);
      }
    });
    return () => { current = false; };
  }, [enabled, ns, collection.id, collection.updatedAt, changes]);

  const [chosen, setChosen] = useState(() => { return new Set(); });
  const tags = useMemo(() => { return tagsOf(items); }, [items]);
  // A tag no post carries any more, the posts read again, is let go.
  useEffect(() => {
    const known = new Set();
    KINDS.forEach((kind) => {
      tags[kind].forEach((tag) => { known.add(keyOf(kind, tag)); });
    });
    setChosen((current) => {
      const kept = [...current].filter((key) => { return known.has(key); });
      return kept.length === current.size ? current : new Set(kept);
    });
  }, [tags]);
  const shown = useMemo(() => { return narrow(items, chosen); }, [items, chosen]);
  // Its playlist (roadmap row 245): the audio and video posts of those
  // that stay, as the light box takes them.
  const playable = useMemo(() => { return playlist.of(shown); }, [shown]);
  // The post open in the light box, if any, and which of its photos.
  const lightbox = useLightboxParam(enabled && inAddress);
  const viewing = enabled ? lightbox.id : null;
  const setViewing = (id, at = 0) => {
    if (id) {
      lightbox.open(id, at);
    } else {
      lightbox.close();
    }
  };
  // While it plays, the order its posts play in, and whether shuffled; null
  // when the light box steps through every post, as it always has. Closing
  // the light box ends it. Kept here alone, not in the address.
  const [playing, setPlaying] = useState(null);
  useEffect(() => {
    if (!viewing && playing) {
      setPlaying(null);
    }
  }, [viewing]);
  // Plays them from the first, or from the one given.
  const play = (fromId = null) => {
    const order = playable.allIds;
    if (order.length === 0) {
      return;
    }
    setPlaying({ order, shuffled: false });
    setViewing(fromId || order[0]);
  };
  // Shuffled from the one playing on, or back in the collection's order.
  const shuffle = (on) => {
    setPlaying((current) => {
      if (!current) {
        return current;
      }
      const order = on ? playlist.shuffled(playable.allIds, viewing) : playable.allIds;
      return { order, shuffled: Boolean(on) };
    });
  };

  return {
    items,
    shown,
    tags,
    chosen,
    setChosen,
    viewing,
    viewingPhoto: lightbox.photo,
    setViewing,
    playable,
    playing,
    play,
    shuffle,
    // Whether there is anything to narrow: more than one post, and a tag.
    narrowable: Boolean(items) && items.length > 1 && hasTags(tags),
  };
};

export default useCollectionPosts;
