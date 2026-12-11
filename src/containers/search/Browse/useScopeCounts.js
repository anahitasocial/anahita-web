import { useEffect, useState } from 'react';

import api from '../../../api';
import { Search as SEARCH } from '../../../constants';

const SCOPES = Object.values(SEARCH.SCOPE);

// How many each scope finds (all, posts, media, actors, feeds), for what a
// search that found nothing offers instead (NothingFound). One request for
// all of them (GET /search/counts), and only then: the page had tabs with
// a count beside each, a search of their own for each, and five searches
// at once for one were what made a search fail on a busy server
// (2026-12-11). Asked again when the words or the distance change. Until
// they come, and when they fail, nothing is offered.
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
