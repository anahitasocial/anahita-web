import { useEffect, useState } from 'react';

import api from '../../../api';

// Whether the server's administrators decided something about a person, or
// about a group, an event or a channel, that the viewer may see (roadmap
// row 158 of anahita-services): the Decisions tab is there only then.
//
// true or false once known, null while asked, and false without asking
// when `ask` is false: somebody else's settings, which an administrator
// may open, are not theirs to appeal. A group's answers 403 to whoever is
// not its admin, which is false too.
const useHasDecisions = ({ ask, profileId = 0 }) => {
  const [has, setHas] = useState(ask ? null : false);

  useEffect(() => {
    if (!ask) {
      setHas(false);
      return undefined;
    }
    let live = true;
    setHas(null);
    api.abuseReports.browseDecisions({ profileId, limit: 1 })
      .then(({ data }) => {
        if (live) {
          setHas(((data.pagination && data.pagination.total) || 0) > 0);
        }
      })
      .catch(() => {
        if (live) {
          setHas(false);
        }
      });
    return () => { live = false; };
  }, [ask, profileId]);

  return has;
};

export default useHasDecisions;
