import { useEffect, useState } from 'react';

import api from '../../../api';
import utils from '../../../utils';

// The kinds of collection a profile on the fediverse has here: those of
// its collections and timelines taken in from its server (roadmap row 66),
// each a tab only when there is one, so that the profile of somebody whose
// server has none shows no list that would stay empty for ever. Bluesky
// has no collections to take in.
const KINDS = ['collections', 'timelines'];

const useKeptTabs = (actor) => {
  const [kept, setKept] = useState([]);
  const asked = Boolean(actor && actor.id && utils.federation.isRemote(actor) &&
    utils.federation.fromFediverse(actor));

  useEffect(() => {
    let current = true;
    setKept([]);
    if (!asked) {
      return undefined;
    }
    Promise.all(KINDS.map((kind) => {
      return api[kind].browse({ oid: actor.id, limit: 1 }).then(({ data }) => {
        return data && data.pagination && data.pagination.total > 0 ? kind : null;
      }).catch(() => {
        // Not to be seen: no tab.
        return null;
      });
    })).then((found) => {
      if (current) {
        setKept(found.filter(Boolean));
      }
    });
    return () => {
      current = false;
    };
  }, [actor && actor.id, asked]);

  return kept;
};

export default useKeptTabs;
