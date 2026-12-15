import { useEffect, useRef, useState } from 'react';

import api from '../../../api';
import utils from '../../../utils';

// How long after a reading that goes on its posts are read once more.
export const PERSON_READ_AGAIN = 6000;

// What was asked for each profile, shared by every page that opens it in
// the next minute: the page can be drawn twice as it opens, and the one
// drawn last must hear what the first asked, or the posts kept are not
// shown until it is opened again.
const ASKED_FOR = 60000;
const asked = new Map();

const refreshOnce = (actor) => {
  const before = asked.get(actor.id);
  if (before && Date.now() - before.at < ASKED_FOR) {
    return before.answer;
  }
  const answer = api.federation.refreshPerson(actor);
  asked.set(actor.id, { at: Date.now(), answer });
  return answer;
};

// For the tests: forgets what was asked.
export const forgetAsked = () => { asked.clear(); };

// Somebody on another server, as their profile is opened by somebody
// signed in: read again from their server when what was kept of them is
// old (roadmap row 130), and, when nobody here follows them, their three
// latest posts read from there, so that they can be judged before they
// are followed (roadmap row 218). Once each time the page is opened.
//
// `onProfile` is called when the profile is to be read again. What it
// gives is a number that changes when their posts are to be read again:
// at once when any was kept, and once more a few seconds later when the
// reading goes on.
const usePersonRefresh = (actor, { isAuthenticated, isAsked, onProfile }) => {
  const [postsRead, setPostsRead] = useState(0);
  const refreshedFor = useRef(0);
  const open = useRef(true);
  const readAgain = useRef(null);

  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
      clearTimeout(readAgain.current);
    };
  }, []);

  useEffect(() => {
    const isPersonElsewhere = utils.node.isPerson(actor) && utils.federation.isRemote(actor);
    if (!isAuthenticated || !isAsked || !isPersonElsewhere || refreshedFor.current === actor.id) {
      return;
    }
    refreshedFor.current = actor.id;
    refreshOnce(actor).then(({ data }) => {
      if (!open.current || !data) {
        return;
      }
      if (data.refreshed) {
        onProfile();
      }
      if (data.kept > 0) {
        setPostsRead((n) => { return n + 1; });
      }
      if (data.done === false) {
        clearTimeout(readAgain.current);
        readAgain.current = setTimeout(() => {
          if (open.current) {
            setPostsRead((n) => { return n + 1; });
          }
        }, PERSON_READ_AGAIN);
      }
    }).catch(() => {});
  }, [actor.id, isAsked, isAuthenticated]);

  return postsRead;
};

export default usePersonRefresh;
