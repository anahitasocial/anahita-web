import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import InfiniteScroll from 'react-infinite-scroll-component';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import SearchIcon from '@mui/icons-material/Search';
import SortIcon from '@mui/icons-material/SwapVert';

import ListDialogHeader from '../../../components/ListDialogHeader';
import ProfileRow from '../../../components/ProfileRow';
import Progress from '../../../components/Progress';
import ScheduledDeletion from '../../../components/ScheduledDeletion';
import SignInPrompt from '../../../components/SignInPrompt';
import ControlFollow from '../../controls/Follow';
import ControlRemoveFollower from '../../controls/RemoveFollower';
import api from '../../../api';
import shortCount from '../../../utils/shortCount';
import i18n from '../../../languages';
import permissions from '../../../permissions/actor';
import ActorType from '../../../proptypes/Actor';
import PersonType from '../../../proptypes/Person';
import utils from '../../../utils';
import socialgraph from '../../../utils/socialgraph';
import visitor from '../../../utils/visitor';
import { App as APP } from '../../../constants';
import useCloseOnLeave from '../../../utils/useCloseOnLeave';

const { getActorName } = utils.node;
const { LIMIT } = APP.BROWSE;

// Who follows a profile, who it follows, and who the viewer has in common
// with it: one dialog, opened from the number of followers on the profile.
//
// It took the place of a Social Graph tab, to leave the row of tabs to what
// the profile has posted. Each list is read when its tab is first opened,
// and more of it as the end of it is scrolled to. They are in the order
// people followed, the latest first, or the oldest when that is chosen, and
// may be narrowed to the names that hold what is typed. Search and order
// share a row under the tabs, as Threads has them: the search for the open
// list, the order for every list.
const SocialgraphDialog = ({
  actor,
  open,
  onClose,
  onChanged = () => {},
  startOn = socialgraph.FOLLOWERS,
  viewer,
  isAuthenticated,
  heldBack = false,
}) => {
  const kinds = socialgraph.kinds(actor, viewer);
  const [kind, setKind] = useState(socialgraph.known(kinds, startOn));
  // By kind: { rows, total } once read.
  const [lists, setLists] = useState({});
  const [failed, setFailed] = useState({});
  const [order, setOrder] = useState(socialgraph.LATEST);
  const [orderMenu, setOrderMenu] = useState(null);
  // What is typed, and what the lists were read for, a moment after the
  // typing stops.
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  // What is in common, counted when it was read with no search: a search
  // does not change the number on its tab.
  const [mutualCount, setMutualCount] = useState(null);
  // Which reading a page answers, so that one that comes back late, for an
  // earlier search or order, is dropped.
  const reading = useRef(0);
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });

  // Every list is read again: for a new search or a new order.
  const startOver = () => {
    reading.current += 1;
    setLists({});
    setFailed({});
  };

  const load = (which, start) => {
    const mine = reading.current;
    api.socialgraph.browse({
      filter: which,
      actor,
      start,
      limit: LIMIT,
      q: query || undefined,
      dir: socialgraph.direction(order),
    }).then((result) => {
      if (mine !== reading.current) {
        return;
      }
      if (which === socialgraph.MUTUALS && !query && result.data && result.data.pagination) {
        setMutualCount(result.data.pagination.total);
      }
      setLists((before) => {
        return {
          ...before,
          [which]: socialgraph.merge(before[which], result.data, start),
        };
      });
    }).catch((error) => {
      if (mine !== reading.current) {
        return;
      }
      // Refused: the profile keeps this list to some people (roadmap row
      // 151), which is said calmly, not as a failure.
      const refused = Boolean(error && error.response && error.response.status === 403);
      setFailed((before) => {
        return { ...before, [which]: refused ? 'hidden' : true };
      });
    });
  };

  // Each time it is opened it starts over.
  useEffect(() => {
    if (open) {
      setKind(socialgraph.known(kinds, startOn));
      setOrder(socialgraph.LATEST);
      setQ('');
      setQuery('');
      setMutualCount(null);
      startOver();
    }
  }, [open, actor.id, startOn]);

  // The lists follow what is typed, a moment after the typing stops.
  useEffect(() => {
    if (!open || q.trim() === query) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setQuery(q.trim());
      startOver();
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, [open, q, query]);

  useEffect(() => {
    if (open && !heldBack && !lists[kind] && !failed[kind]) {
      load(kind, 0);
    }
  }, [open, kind, lists[kind], failed[kind], heldBack, order, query]);

  const list = lists[kind];
  // What is in common is counted by the server when it is read, so its
  // number is on its tab once it has been opened.
  const counts = socialgraph.counts(actor, mutualCount === null ? {} : {
    [socialgraph.MUTUALS]: { total: mutualCount },
  });
  // Whoever looks after a profile can remove a follower from it: a person
  // their own, a group's administrators the group's (roadmap row 150). It
  // is not a block: they are not told, and can follow again.
  const canRemove = kind === socialgraph.FOLLOWERS &&
    permissions.canAdminister(actor);

  // Closed by following a link in it (utils/useCloseOnLeave).
  useCloseOnLeave(open, onClose);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={mobile}
      fullWidth
      maxWidth="sm"
      // One height, so that it stays put as a search narrows the list.
      slotProps={{ paper: { sx: mobile ? {} : { height: 'min(640px, calc(100% - 64px))' } } }}
      aria-labelledby={`socialgraph-title-${actor.id}`}
    >
      <ListDialogHeader
        id={`socialgraph-title-${actor.id}`}
        title={getActorName(actor)}
        onClose={onClose}
      />
      <Tabs
        value={kind}
        onChange={(event, value) => {
          setKind(value);
        }}
        variant="fullWidth"
        aria-label={i18n.t('socialgraph:mTitle')}
      >
        {kinds.map((each) => {
          const count = counts[each];
          return (
            <Tab
              key={each}
              value={each}
              label={typeof count === 'number' ?
                <span>
                  {i18n.t(`socialgraph:${each}`)}
                  <Box component="span" sx={{ ml: 1, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                    {shortCount(count, i18n.language)}
                  </Box>
                </span> :
                i18n.t(`socialgraph:${each}`)}
            />
          );
        })}
      </Tabs>
      {!heldBack &&
        <Box sx={{
          display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1,
        }}
        >
          <TextField
            fullWidth
            size="small"
            value={q}
            onChange={(event) => {
              setQ(event.target.value);
            }}
            placeholder={i18n.t('socialgraph:search')}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
              htmlInput: {
                'aria-label': i18n.t('socialgraph:search'),
                maxLength: 100,
                enterKeyHint: 'search',
              },
            }}
          />
          {/* On a mobile the order is its icon alone, to leave the search
              its width; the menu says which it is. */}
          {mobile ?
            <IconButton
              aria-label={i18n.t('socialgraph:order.label')}
              aria-haspopup="menu"
              onClick={(event) => {
                setOrderMenu(event.currentTarget);
              }}
              sx={{ color: 'text.secondary' }}
            >
              <SortIcon />
            </IconButton> :
            <Button
              color="inherit"
              startIcon={<SortIcon />}
              aria-label={i18n.t('socialgraph:order.label')}
              aria-haspopup="menu"
              onClick={(event) => {
                setOrderMenu(event.currentTarget);
              }}
              sx={{ color: 'text.secondary', flexShrink: 0 }}
            >
              {i18n.t(`socialgraph:order.${order}`)}
            </Button>}
          <Menu
            anchorEl={orderMenu}
            open={Boolean(orderMenu)}
            onClose={() => {
              setOrderMenu(null);
            }}
          >
            {socialgraph.ORDERS.map((each) => {
              return (
                <MenuItem
                  key={each}
                  selected={each === order}
                  onClick={() => {
                    setOrderMenu(null);
                    if (each !== order) {
                      setOrder(each);
                      startOver();
                    }
                  }}
                >
                  {i18n.t(`socialgraph:order.${each}`)}
                </MenuItem>
              );
            })}
          </Menu>
        </Box>}
      {/* The list scrolls inside the dialog, so that is what is watched
          for its end. */}
      <DialogContent
        dividers
        id={`socialgraph-scroll-${actor.id}`}
        sx={{ p: 0, minHeight: 240 }}
      >
        {heldBack &&
          <Box sx={{ p: 2 }}>
            <SignInPrompt what="followers" />
          </Box>}
        {!heldBack && !list && !failed[kind] && <Progress />}
        {failed[kind] === 'hidden' &&
          <Typography variant="body2" color="textSecondary" sx={{ p: 2 }}>
            {i18n.t('socialgraph:hidden', { name: getActorName(actor) })}
          </Typography>}
        {failed[kind] === true &&
          <Typography variant="body2" color="error" role="alert" sx={{ p: 2 }}>
            {i18n.t('socialgraph:failed')}
          </Typography>}
        {list && list.rows.length === 0 &&
          <Typography variant="body2" color="textSecondary" sx={{ p: 2 }}>
            {i18n.t(query ? 'socialgraph:noMatch' : `socialgraph:none.${kind}`)}
          </Typography>}
        {list && list.rows.length > 0 &&
          <InfiniteScroll
            dataLength={list.rows.length}
            next={() => {
              load(kind, list.rows.length);
            }}
            hasMore={list.rows.length < list.total}
            loader={<Progress key="socialgraph-progress" />}
            scrollableTarget={`socialgraph-scroll-${actor.id}`}
          >
            <List disablePadding>
              {list.rows.map((row) => {
                const showFollow = isAuthenticated && permissions.canFollow(row, viewer);
                const showRemove = canRemove && row.id !== viewer.id;
                return (
                  <ProfileRow
                    key={`socialgraph-${kind}-${row.id}`}
                    actor={row}
                    followsYou={socialgraph.saysFollowsYou(kind, row, showFollow)}
                    actions={(showFollow || showRemove) &&
                      <>
                        {showFollow && <ControlFollow actor={row} />}
                        {showRemove &&
                          <ControlRemoveFollower
                            actor={actor}
                            follower={row}
                            confirmTitle={i18n.t('socialgraph:removeFollower.title', { name: row.name })}
                            confirmMessage={i18n.t('socialgraph:removeFollower.message')}
                            onRemoved={(follower) => {
                              setLists((before) => {
                                return {
                                  ...before,
                                  [kind]: socialgraph.without(before[kind], follower.id),
                                };
                              });
                              // The profile is read again, for its counts.
                              onChanged();
                            }}
                          />}
                      </>}
                  >
                    {row.deletedAt && <ScheduledDeletion actor={row} sx={{ mt: 0.5 }} />}
                  </ProfileRow>
                );
              })}
            </List>
          </InfiniteScroll>}
      </DialogContent>
    </Dialog>
  );
};

SocialgraphDialog.propTypes = {
  actor: ActorType.isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  // Told when somebody was removed from a list.
  onChanged: PropTypes.func,
  // Which list to open on: followers, leaders or mutuals.
  startOn: PropTypes.string,
  viewer: PersonType.isRequired,
  isAuthenticated: PropTypes.bool.isRequired,
  // The lists are not shown to this viewer: a visitor on a site that shows
  // visitors only the start of things.
  heldBack: PropTypes.bool,
};

const mapStateToProps = (state) => {
  const { viewer, isAuthenticated } = state.session;
  return {
    viewer,
    isAuthenticated,
    heldBack: visitor.isPreviewVisitor(state),
  };
};

export default connect(mapStateToProps)(SocialgraphDialog);
