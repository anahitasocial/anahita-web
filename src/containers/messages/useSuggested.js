import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import messages from '../../utils/messages';
import socialgraph from '../../utils/socialgraph';
import suggested from '../../utils/suggested';
import api from '../../api';

const CHATS = 30;
const PAGE = 50;

// Who New message suggests (utils/suggested.js), read while it is open:
// the people of the viewer's latest chats, then a page of their followers
// and a page of those they follow, a page more of each as the list is
// scrolled. Only people who could be written to: their groups and their
// people on Bluesky left out (utils/messages.js, isWritable).
const useSuggested = (open) => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const [lists, setLists] = useState({ recent: [], followers: [], following: [] });
  const [more, setMore] = useState({ followers: false, following: false });
  const [isLoading, setIsLoading] = useState(false);
  const read = useRef({ followers: 0, following: 0 });
  const asked = useRef(0);

  const writable = (nodes) => {
    return (nodes || []).filter((node) => {
      return messages.isWritable(node) && !node.restricted;
    });
  };

  const page = (filter, start) => {
    return api.socialgraph.browse({
      filter, actor: viewer, start, limit: PAGE,
    }).then(({ data }) => { return data.data || []; }).catch(() => { return []; });
  };

  useEffect(() => {
    if (!open || !viewer.id) {
      return;
    }
    asked.current += 1;
    const mine = asked.current;
    setIsLoading(true);
    Promise.all([
      api.messages.browse({ state: 'accepted', start: 0, limit: CHATS })
        .then(({ data }) => { return data.data || []; }).catch(() => { return []; }),
      page(socialgraph.FOLLOWERS, 0),
      page(socialgraph.LEADERS, 0),
    ]).then(([chats, followers, following]) => {
      if (mine !== asked.current) {
        return;
      }
      read.current = { followers: followers.length, following: following.length };
      setMore({ followers: followers.length === PAGE, following: following.length === PAGE });
      setLists({
        recent: writable(suggested.recentOf(chats, viewer.id)),
        followers: writable(followers),
        following: writable(following),
      });
    }).finally(() => {
      if (mine === asked.current) {
        setIsLoading(false);
      }
    });
  }, [open, viewer.id]);

  // A page more of whichever list has more.
  const loadMore = () => {
    const mine = asked.current;
    return Promise.all([
      more.followers ? page(socialgraph.FOLLOWERS, read.current.followers) : Promise.resolve([]),
      more.following ? page(socialgraph.LEADERS, read.current.following) : Promise.resolve([]),
    ]).then(([followers, following]) => {
      if (mine !== asked.current) {
        return;
      }
      read.current = {
        followers: read.current.followers + followers.length,
        following: read.current.following + following.length,
      };
      setMore({
        followers: more.followers && followers.length === PAGE,
        following: more.following && following.length === PAGE,
      });
      setLists((before) => {
        return {
          ...before,
          followers: [...before.followers, ...writable(followers)],
          following: [...before.following, ...writable(following)],
        };
      });
    });
  };

  return {
    lists,
    isLoading,
    hasMore: more.followers || more.following,
    loadMore,
  };
};

export default useSuggested;
