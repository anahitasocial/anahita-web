import { useEffect, useState } from 'react';

import api from '../../api';

// Told when a profile's or a post's locations have changed, from its menu or
// its card, so that every list of them on the page reads them again.
export const LOCATIONS_CHANGED = 'anahita:locations-changed';

export const announceChanged = (nodeId) => {
  window.dispatchEvent(new CustomEvent(LOCATIONS_CHANGED, { detail: { nodeId } }));
};

// The locations a profile or a post is tied to: null while they are first
// read, then a list. Read only when enabled, as by a dialog when it opens.
const useLocations = (node, enabled = true) => {
  // Kept with the id they are of, so that another profile or post's are
  // never shown while its own are read.
  const [read, setRead] = useState({ id: null, locations: null });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!enabled || !node || !node.id) {
      return undefined;
    }
    let current = true;
    const { id } = node;
    api.locations.browse({
      source_id: node.id,
      start: 0,
      limit: 20,
    })
      .then((response) => {
        if (current) {
          setRead({ id, locations: response.data.data || [] });
        }
      })
      .catch((error) => {
        console.error(error);
        if (current) {
          setRead({ id, locations: [] });
        }
      });
    return () => {
      current = false;
    };
  }, [node && node.id, enabled, revision]);

  useEffect(() => {
    const changed = (event) => {
      if (node && event.detail && event.detail.nodeId === node.id) {
        setRevision((before) => { return before + 1; });
      }
    };
    window.addEventListener(LOCATIONS_CHANGED, changed);
    return () => {
      window.removeEventListener(LOCATIONS_CHANGED, changed);
    };
  }, [node && node.id]);

  return node && read.id === node.id ? read.locations : null;
};

export default useLocations;
