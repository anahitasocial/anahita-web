import { useEffect, useState } from 'react';

import apis from '../../api';

// The viewer's drafts of a kind of collection on a profile (roadmap row 66,
// decisions 49, 50): first in the profile's tab of them, for them alone,
// each a card with the Draft chip. [] for anybody else, and while they are
// read.
const useDrafts = (ns, ownerId, allowed) => {
  const [drafts, setDrafts] = useState([]);

  useEffect(() => {
    setDrafts([]);
    if (!allowed || !ownerId) {
      return undefined;
    }
    let current = true;
    apis[ns].browse({ oid: ownerId, limit: 100, drafts: 1 }).then(({ data }) => {
      if (current) {
        setDrafts(data.data || []);
      }
    }).catch(() => {});
    return () => { current = false; };
  }, [ns, ownerId, allowed]);

  return drafts;
};

export default useDrafts;
