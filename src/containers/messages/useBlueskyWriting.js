import { useEffect, useState } from 'react';

import api from '../../api';

// Whether the viewer's own Bluesky account can write messages from here:
// connected, working, and with an app password that allows messages (`GET
// /atproto/settings`). null until known, and when it cannot be known (a
// server without Bluesky), so that nothing is said of it then. Asked only
// while `asks`.
const useBlueskyWriting = (asks) => {
  const [can, setCan] = useState(null);

  useEffect(() => {
    if (!asks || can !== null) {
      return undefined;
    }
    let live = true;
    api.federation.blueskySettings().then(({ data }) => {
      if (live) {
        setCan(Boolean(data && data.connected && !data.broken && data.messages));
      }
    }).catch(() => {});
    return () => { live = false; };
  }, [asks]);

  return can;
};

export default useBlueskyWriting;
