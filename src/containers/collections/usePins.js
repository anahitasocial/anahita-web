import { useEffect, useState } from 'react';

import apis from '../../api';

// A profile's pinned collections (roadmap row 66): first in its Collections
// tab, and what Pin and Unpin in a collection's menu say. Read once for
// each profile and kept, so a tab of collections asks once, not once for
// each card; said on the window when they change here.
export const PINS_CHANGED = 'anahita:collection-pins-changed';

const kept = new Map();

const read = (ownerId) => {
  if (!kept.has(ownerId)) {
    kept.set(ownerId, apis.collections.pins(ownerId).then((response) => {
      return response.data.data || [];
    }).catch((error) => {
      kept.delete(ownerId);
      throw error;
    }));
  }
  return kept.get(ownerId);
};

// Pins these of a profile's collections, in this order; the list the server
// then has is kept and told to whatever shows it.
export const setPins = (ownerId, ids) => {
  return apis.collections.editPins(ownerId, ids).then((response) => {
    const list = response.data.data || [];
    kept.set(ownerId, Promise.resolve(list));
    window.dispatchEvent(new CustomEvent(PINS_CHANGED, { detail: { ownerId, list } }));
    return list;
  });
};

// A profile's pinned collections: null while they are read, then a list,
// empty when there are none or they could not be read.
const usePins = (ownerId, enabled = true) => {
  const [state, setState] = useState({ ownerId: null, list: null });

  useEffect(() => {
    if (!ownerId || !enabled) {
      return undefined;
    }
    let current = true;
    read(ownerId).then((list) => {
      if (current) {
        setState({ ownerId, list });
      }
    }).catch(() => {
      if (current) {
        setState({ ownerId, list: [] });
      }
    });
    const onChanged = (event) => {
      if (event.detail && event.detail.ownerId === ownerId) {
        setState({ ownerId, list: event.detail.list });
      }
    };
    window.addEventListener(PINS_CHANGED, onChanged);
    return () => {
      current = false;
      window.removeEventListener(PINS_CHANGED, onChanged);
    };
  }, [ownerId, enabled]);

  return state.ownerId === ownerId ? state.list : null;
};

export default usePins;
