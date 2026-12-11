import { useEffect, useState } from 'react';

import api from '../../../api';
import { Search as SEARCH } from '../../../constants';

const SCOPES = Object.values(SEARCH.SCOPE);

// How many each tab of the search page finds, for the counts beside the
// tabs and for the words when the open one finds nothing. One request for
// all of them (GET /search/counts): one for each tab, five searches at
// once, were what made a search fail on a busy server (2026-12-11). Asked
// again when the words or the distance change, not when the order does,
// which changes no count. Until they come, and when they fail, no tab has
// a count.
const useScopeCounts = (term, params = {}) => {
  const [counts, setCounts] = useState({});
  const key = JSON.stringify(params);

  useEffect(() => {
    let current = true;
    setCounts({});

    if (!term) {
      return undefined;
    }

    api.search.counts({ ...params, term }).then(({ data }) => {
      if (!current || !data) {
        return;
      }
      const known = {};
      SCOPES.forEach((scope) => {
        if (typeof data[scope] === 'number') {
          known[scope] = data[scope];
        }
      });
      setCounts(known);
    }).catch(() => {
      // No counts.
    });

    return () => {
      current = false;
    };
  }, [term, key]);

  return counts;
};

export default useScopeCounts;
