import { useEffect, useState } from 'react';

import apis from '../../api';

// A profile's pinned collections of one kind (roadmap row 66): first in its
// Collections or Albums tab, and what Pin and Unpin in a collection's menu
// say. Read once for each kind and profile and kept, so a tab of them asks
// once, not once for each card; said on the window when they change here.
export const PINS_CHANGED = 'anahita:collection-pins-changed';

const kept = new Map();

const keyOf = (ns, ownerId) => {
  return `${ns}:${ownerId}`;
};

const read = (ns, ownerId) => {
  const key = keyOf(ns, ownerId);
  if (!kept.has(key)) {
    kept.set(key, apis[ns].pins(ownerId).then((response) => {
      return response.data.data || [];
    }).catch((error) => {
      kept.delete(key);
      throw error;
    }));
  }
  return kept.get(key);
};

// Pins these of a profile's collections of one kind, in this order; the
// list the server then has is kept and told to whatever shows it.
export const setPins = (ns, ownerId, ids) => {
  return apis[ns].editPins(ownerId, ids).then((response) => {
    const list = response.data.data || [];
    kept.set(keyOf(ns, ownerId), Promise.resolve(list));
    window.dispatchEvent(new CustomEvent(PINS_CHANGED, { detail: { ns, ownerId, list } }));
    return list;
  });
};

// A profile's pinned collections: null while they are read, then a list,
// empty when there are none or they could not be read.
const usePins = (ns, ownerId, enabled = true) => {
  const key = ownerId ? keyOf(ns, ownerId) : null;
  const [state, setState] = useState({ key: null, list: null });

  useEffect(() => {
    if (!key || !enabled) {
      return undefined;
    }
    let current = true;
    read(ns, ownerId).then((list) => {
      if (current) {
        setState({ key, list });
      }
    }).catch(() => {
      if (current) {
        setState({ key, list: [] });
      }
    });
    const onChanged = (event) => {
      const { detail } = event;
      if (detail && keyOf(detail.ns, detail.ownerId) === key) {
        setState({ key, list: detail.list });
      }
    };
    window.addEventListener(PINS_CHANGED, onChanged);
    return () => {
      current = false;
      window.removeEventListener(PINS_CHANGED, onChanged);
    };
  }, [key, enabled]);

  return state.key === key ? state.list : null;
};

export default usePins;
