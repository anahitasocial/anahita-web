import {
  useCallback, useEffect, useRef, useState,
} from 'react';

import api from '../../../api';

// How often the card asks how far an import has got while one runs.
export const POLL_EVERY = 2000;

const PARTS = ['followers', 'follows'];

// Whether either import is going.
export const anyRunning = (progress) => {
  return PARTS.some((part) => {
    return progress && progress[part] && progress[part].state === 'running';
  });
};

// The imports that were running before and are not now: each with how it
// ended, to say so once.
export const endedBetween = (before, now) => {
  return PARTS.filter((part) => {
    return before && before[part] && before[part].state === 'running' &&
      now && now[part] && now[part].state !== 'running';
  }).map((part) => {
    return { part, progress: now[part] };
  });
};

// How far each import from Bluesky has got for a profile, read when the
// card opens, so that coming back to the page shows a run still going, and
// again every two seconds while one runs. `onEnded` is told of each that
// ended while the card was open. The server keeps it (Valkey, a day), so
// any device sees the same.
const useImportProgress = (profileId, enabled, onEnded) => {
  const [progress, setProgress] = useState(null);
  const last = useRef(null);
  const told = useRef(onEnded);
  told.current = onEnded;

  const read = useCallback(() => {
    return api.federation.blueskyImportProgress(profileId).then((result) => {
      const now = result.data || {};
      endedBetween(last.current, now).forEach((ended) => {
        if (told.current) {
          told.current(ended.part, ended.progress);
        }
      });
      last.current = now;
      setProgress(now);
    }).catch(() => {
      // Not known: the card goes on without it.
    });
  }, [profileId]);

  useEffect(() => {
    if (enabled) {
      read();
    }
  }, [enabled, read]);

  const running = anyRunning(progress);
  useEffect(() => {
    if (!enabled || !running) {
      return undefined;
    }
    const timer = setInterval(read, POLL_EVERY);
    return () => { clearInterval(timer); };
  }, [enabled, running, read]);

  return { progress, refresh: read };
};

export default useImportProgress;
