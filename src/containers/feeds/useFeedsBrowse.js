import { useEffect, useState } from 'react';

import api from '../../api';
import i18n from '../../languages';
import reasonOf, { isExplained } from './reasonOf';

const PAGE = 20;

// One person's feeds, their profile's Feeds tab (roadmap row 207), apart
// from how it is drawn: a page at a time, newest first, the ones the viewer
// may see, all of them for the person themselves; and, for somebody signed
// in, the feeds on their home page, which every row says whether it is
// among, and which Arrange puts in order.
//
// It gives what to show (`shown`), whether it is loading or failed, whether
// there is more and `more()` for it; the feeds on the home page (`pinned`);
// and, for a row, its place on the home page (`placeOf(feed)`, -1 when it
// is not there), `pin(feed, isPinned)` and `deleteItem(feed)`. While one of
// those is on its way, `waiting` is true. A feed made, changed or deleted
// anywhere, or the home page put in order, reads it all again.
const useFeedsBrowse = ({
  ownerId, signedIn, alertSuccess, alertError,
}) => {
  const [list, setList] = useState([]);
  const [next, setNext] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [pinned, setPinned] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);
  const [waiting, setWaiting] = useState(false);

  // The feeds on the viewer's home page; a visitor has none.
  const loadPinned = () => {
    if (!signedIn) {
      return Promise.resolve();
    }
    return api.customFeeds.pinned().then((result) => {
      setPinned(result.data.data || []);
    });
  };

  // A page of the person's feeds, after `start`; the first page anew.
  const loadPage = (start) => {
    return api.customFeeds.discover({ owner: ownerId, start, limit: PAGE }).then((result) => {
      const page = result.data.data || [];
      const pagination = result.data.pagination || {};
      // Each feed once: a page read again after a change can cross one
      // asked for further down, and the same feed came twice.
      setList((before) => {
        if (start === 0) {
          return page;
        }
        const ids = before.map((feed) => { return feed.id; });
        return [...before, ...page.filter((feed) => { return !ids.includes(feed.id); })];
      });
      // camelCased by the API's client, as every key is.
      setNext(pagination.nextStart || 0);
      setHasMore(Boolean(pagination.hasMore));
    });
  };

  const load = () => {
    return Promise.all([loadPinned(), loadPage(0)]).then(() => {
      setHasFailed(false);
    }).catch(() => {
      setHasFailed(true);
    }).finally(() => {
      setIsLoading(false);
    });
  };

  useEffect(() => {
    setList([]);
    setHasMore(false);
    setIsLoading(true);
    load();
    return api.customFeeds.onChange(load);
  }, [ownerId, signedIn]);

  const failed = (response) => {
    const reason = reasonOf(response);

    alertError(i18n.t(isExplained(reason) ?
      `customFeeds:form.errors.${reason}` :
      'customFeeds:prompts.failed'));
  };

  // Runs a change to the feeds, holding the buttons still while it is on
  // its way, and saying so when it fails. What changed is read again when
  // the API's client says so (`onChange`).
  const change = (request) => {
    setWaiting(true);
    request().catch(failed).finally(() => {
      setWaiting(false);
    });
  };

  const pinnedIds = pinned.map((feed) => {
    return feed.id;
  });

  const pin = (feed, isPinned) => {
    change(() => {
      return api.customFeeds.editPinned(feed, isPinned).then(() => {
        alertSuccess(i18n.t(isPinned ? 'customFeeds:prompts.pinned' : 'customFeeds:prompts.unpinned'));
      });
    });
  };

  const deleteItem = (feed) => {
    change(() => {
      return api.customFeeds.deleteItem(feed).then(() => {
        alertSuccess(i18n.t('customFeeds:prompts.deleted'));
      });
    });
  };

  return {
    shown: list,
    isLoading,
    hasFailed,
    hasMore,
    more: () => {
      loadPage(next).catch(() => {
        setHasMore(false);
      });
    },
    waiting,
    pinned,
    placeOf: (feed) => {
      return pinnedIds.indexOf(feed.id);
    },
    pin,
    deleteItem,
  };
};

export default useFeedsBrowse;
