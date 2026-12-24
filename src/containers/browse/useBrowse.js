import {
  useEffect, useLayoutEffect, useRef, useState,
} from 'react';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';

import actions from '../../actions';
import { App as APP } from '../../constants';

const { LIMIT } = APP.BROWSE;

// A list read from the server a page at a time: what it holds, whether there
// is more, and the way to the next page. Every list of posts or profiles
// browses with this, and draws what it gives with a component that only
// draws (docs/plans/logic-and-presentation.md).
//
//   browse(params)  the list's browse action, given start and limit with
//                   the params
//   reset()         its reset action, which empties it
//   prepend(nodes)  its prepend action, for what is posted while it is open
//   select(state)   its place in the store: { items, error, isFetching } and
//                   either hasMore or total; a list of posts adds skipped
//                   and shortPage, for the posts a word filter hides
//                   (anahita-services row 211)
//   params          what else the server is asked with, as the filters
//   queryKey        what the list is of: when it changes, the list is emptied
//                   and read again from its first page
//   nextStart       where the next page begins, given the start and how many
//                   are held, those hidden counted in; a page after the
//                   start unless said. The home feed counts what it holds,
//                   as new posts go on top
//   failed          given a page the server refused, for a list that says
//                   why in its own place; such a list leaves `error` out of
//                   what it selects, so that no alert is shown as well
//   skip            true while there is nothing to ask for, as a search
//                   with no words: the list is emptied and nothing asked
//
// It gives the list, whether there is more, `next()` for the next page,
// `again()` to ask once more for the page it is on, after a failure, and
// `prepend(nodes)`.
//
// The pagination belongs to the query: `start` is worked out while drawing,
// not reset in an effect, which would leave one moment with a new query and
// the old page, and ask the server for that. No page is asked for while one
// is on its way, or when there is no more: a scroll can arrive then, most of
// all after a tab change.
const useBrowse = ({
  browse,
  reset,
  prepend,
  select,
  params = {},
  queryKey = '',
  limit = LIMIT,
  nextStart,
  failed,
  skip = false,
}) => {
  const dispatch = useDispatch();
  const {
    items,
    hasMore: said,
    total = 0,
    error = '',
    isFetching = false,
    skipped = 0,
    shortPage = false,
  } = useSelector(select, shallowEqual);

  const [page, setPage] = useState({ key: queryKey, start: 0 });
  const [tries, setTries] = useState(0);
  const start = page.key === queryKey ? page.start : 0;
  // Whether the server has answered since the list was emptied: before that
  // it is empty because nothing has been read yet, not because there is
  // nothing.
  const [answered, setAnswered] = useState(false);
  const wasFetching = useRef(false);
  useEffect(() => {
    if (wasFetching.current && !isFetching) {
      setAnswered(true);
    }
    wasFetching.current = isFetching;
  }, [isFetching]);

  // What the server left out is counted as read. A list counted by its
  // total has none before the first answer, which is not "no more": until
  // then there is more to come, and the list shows that it is loading.
  const counted = answered ? total > items.allIds.length + skipped : !skip;
  const hasMore = said === undefined ? counted : said;

  // Emptied when the list is opened and when it is left. The store keeps
  // what was there since: a post read on its own page joins its kind's list,
  // and a list left while a page was on its way gets that page. Emptied
  // before anything is drawn (a layout effect), so that none of it is seen.
  useLayoutEffect(() => {
    dispatch(reset());
    return () => {
      dispatch(reset());
    };
  }, []);

  // A new query empties the list first, ahead of the request for it and
  // before it is drawn, which also marks one still on its way as stale.
  const isMounted = useRef(false);
  useLayoutEffect(() => {
    if (isMounted.current) {
      dispatch(reset());
      setAnswered(false);
      setPage({ key: queryKey, start: 0 });
    } else {
      isMounted.current = true;
    }
  }, [queryKey]);

  useEffect(() => {
    if (skip) {
      dispatch(reset());
      return;
    }
    const asked = dispatch(browse({ ...params, start, limit }));
    if (failed && asked && asked.catch) {
      asked.catch(failed);
    }
  }, [start, queryKey, tries, skip]);

  useEffect(() => {
    if (error) {
      dispatch(actions.app.alert.error(error));
    }
  }, [error]);

  // Not before the first answer either: the first page is still to come.
  const next = () => {
    if (isFetching || !hasMore || !answered) {
      return;
    }
    const held = items.allIds.length + skipped;
    setPage({ key: queryKey, start: nextStart ? nextStart(start, held) : start + limit });
  };

  // A page mostly hidden by the viewer's word filters, or all of it, is
  // read past at once: there may be nothing on the screen to scroll.
  useEffect(() => {
    if (shortPage && answered && !isFetching && hasMore && !skip) {
      next();
    }
  }, [shortPage, answered, isFetching]);

  return {
    items,
    hasMore,
    total,
    error,
    isFetching,
    answered,
    isEmpty: answered && !isFetching && !hasMore && items.allIds.length === 0,
    next,
    again: () => {
      setTries((n) => { return n + 1; });
    },
    prepend: (nodes) => {
      return prepend && dispatch(prepend(nodes));
    },
  };
};

export default useBrowse;
