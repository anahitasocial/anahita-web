import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

import { makeStyles } from 'tss-react/mui';

import InfiniteScroll from 'react-infinite-scroll-component';

import actions from '../../../actions';

import ActorsCard from './Card';
import Masonry from '../../../components/BreakpointMasonry';
import Progress from '../../../components/Progress';
import useBrowse from '../../browse/useBrowse';

const DEFAULT_FILTERS = {
  q: '',
  disabled: false,
  oid: 0,
  filter: '',
};

const useStyles = makeStyles()((theme) => {
  return {
    // On a mobile no gap between them, only the cards' own lines, as the
    // feed has them (the user, 2026-11-21).
    card: {
      marginBottom: theme.spacing(2),
      [theme.breakpoints.down('sm')]: {
        marginBottom: 0,
      },
    },
  };
});

// People, groups or events, by `namespace`: the list through useBrowse, kept
// to what the filters ask for, drawn as cards in a masonry. No alert on an
// error, as before.
const ActorsBrowse = ({ namespace, queryFilters = DEFAULT_FILTERS }) => {
  const { classes } = useStyles();
  const viewer = useSelector((state) => { return state.session.viewer; });

  const {
    q = '',
    disabled = false,
    oid = 0,
    filter = '',
    // People and groups: `all`, here and on other servers in one list,
    // those here first (the user, 2026-12-12); `local` or `remote` for one
    // of the two.
    from = '',
    // Not the viewer, nor whoever they follow: Explore, for somebody
    // signed in (the user, 2026-11-30).
    unfollowed = false,
    // Only those filled in, as Explore lists them: a profile photo, and a
    // bio or a cover photo, and followers for one here (the user,
    // 2026-11-30).
    explore = false,
  } = queryFilters;

  const list = useMemo(() => {
    return {
      browse: actions[namespace].browse,
      reset: actions[namespace].reset,
      select: (state) => {
        const { total, isFetching } = state[namespace];
        return { items: state[namespace][namespace], total, isFetching };
      },
    };
  }, [namespace]);

  const { items, hasMore, next } = useBrowse({
    ...list,
    params: {
      q,
      disabled,
      oid,
      filter,
      ...(from ? { from } : {}),
      ...(unfollowed ? { unfollowed: 1 } : {}),
      ...(explore ? { explore: 1 } : {}),
    },
    queryKey: `${namespace}|${q}|${disabled}|${oid}|${filter}|${from}|${unfollowed}|${explore}`,
  });

  return (
    <InfiniteScroll
      dataLength={items.allIds.length}
      next={next}
      hasMore={hasMore}
      loader={
        <Progress key={`${namespace}-progress`} />
        }
    >
      <Masonry>
        {items.allIds.map((itemId) => {
          const node = items.byId[itemId];
          const key = `${namespace}_node_list_item_${node.id}`;
          return (
            <div
              className={classes.card}
              key={key}
            >
              <ActorsCard actor={node} viewer={viewer} />
            </div>
          );
        })}
      </Masonry>
    </InfiniteScroll>
  );
};

ActorsBrowse.propTypes = {
  namespace: PropTypes.string.isRequired,
  queryFilters: PropTypes.object,
};

// One component for each namespace, made once: callers ask for it while
// drawing, and a new component each time would empty and read the list again
// on every unrelated redraw of the page.
const byNamespace = {};

export default (namespace) => {
  if (!byNamespace[namespace]) {
    const ForNamespace = (props) => {
      return <ActorsBrowse {...props} namespace={namespace} />;
    };
    byNamespace[namespace] = ForNamespace;
  }

  return byNamespace[namespace];
};
