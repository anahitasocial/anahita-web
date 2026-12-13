import { useEffect, useState } from 'react';

import apis from '../../api';
import { NODE_DELETED } from '../../actions/nodeDeleted';

// The viewer's drafts of a kind of collection on a profile (roadmap row 66,
// decisions 49, 50): first in the profile's tab of them, for them alone,
// each a card with the Draft chip. [] for anybody else, and while they are
// read. One deleted here goes from them at once.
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
    const onDeleted = ({ detail }) => {
      if (detail && detail.namespace === ns) {
        setDrafts((list) => { return list.filter((node) => { return node.id !== detail.id; }); });
      }
    };
    window.addEventListener(NODE_DELETED, onDeleted);
    return () => {
      current = false;
      window.removeEventListener(NODE_DELETED, onDeleted);
    };
  }, [ns, ownerId, allowed]);

  return drafts;
};

export default useDrafts;
