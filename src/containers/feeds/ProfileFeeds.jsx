import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import InfiniteScroll from 'react-infinite-scroll-component';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import AddIcon from '@mui/icons-material/Add';
import ArrangeIcon from '@mui/icons-material/LowPriority';

import ArrangeHomeDialog from './ArrangeHomeDialog';
import CustomFeedDetailsDialog from './DetailsDialog';
import FeedDialog from './FeedDialog';
import FeedRow from './FeedRow';
import useFeedsBrowse from './useFeedsBrowse';
import EmptyList from '../../components/EmptyList';
import Progress from '../../components/Progress';
import actions from '../../actions';
import i18n from '../../languages';
import customFeeds from '../../utils/customFeeds';
import tabIcon from '../actors/Read/tabIcons';

// An icon button with its name in a tooltip and as its accessible name.
const TipButton = ({ label, children, ...props }) => {
  return (
    <Tooltip title={label}>
      <IconButton aria-label={label} size="large" {...props}>
        {children}
      </IconButton>
    </Tooltip>
  );
};

TipButton.propTypes = {
  label: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

// A person's Feeds tab (roadmap row 207), as their Collections and
// Timelines tabs are: the feeds they made that the viewer may see, newest
// first and never ranked, a page at a time. On one's own profile all of
// them, under a card whose + adds a feed and whose Arrange puts the feeds
// on one's home page in order. Adding and editing are in the form's dialog;
// a feed is read at its own address. What the list holds is
// useFeedsBrowse.js's; each feed is drawn by FeedRow.jsx.
//
// The old addresses of the Feeds page lead here (FeedsMoved.jsx), Add's
// with `addFeed` in the address's state, which opens the form.
const ProfileFeeds = ({
  owner,
  viewer,
  alertSuccess,
  alertError,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const signedIn = Boolean(viewer && viewer.id);
  const own = signedIn && viewer.id === owner.id;
  const feeds = useFeedsBrowse({
    ownerId: owner.id, signedIn, alertSuccess, alertError,
  });
  const { shown, isLoading, hasFailed } = feeds;
  // The feed whose details are open in the dialog, or 0.
  const [detailsOf, setDetailsOf] = useState(0);
  // The feed being edited, 'new' for one being added, or null.
  const [editing, setEditing] = useState(null);
  const [arranging, setArranging] = useState(false);

  // Opened from an old address for adding a feed: the form at once, and
  // the address's state cleared, so a reload does not open it again.
  useEffect(() => {
    if (own && location.state && location.state.addFeed) {
      setEditing('new');
      navigate(location.pathname, { replace: true, state: { keepPlace: true } });
    }
  }, [own, location.state]);

  const row = (feed) => {
    return (
      <FeedRow
        key={`custom-feed-${feed.id}`}
        feed={feed}
        viewer={viewer || {}}
        place={feeds.placeOf(feed)}
        waiting={feeds.waiting}
        onDetails={setDetailsOf}
        onPin={feeds.pin}
        onEdit={(chosen) => { setEditing(chosen.id); }}
        onDelete={feeds.deleteItem}
      />
    );
  };

  const addLabel = i18n.t('customFeeds:list.add');
  const arrangeLabel = i18n.t('customFeeds:arrange.menu');

  return (
    <>
      {/* The head of one's own list, as Add collection is: what the tab
          holds, and the ways to add to it and to order one's home page. */}
      {own &&
        <Card sx={{ mb: 2 }}>
          <CardHeader
            avatar={<Avatar>{tabIcon('feeds')}</Avatar>}
            title={i18n.t('customFeeds:cTitle')}
            slotProps={{
              title: { variant: 'subtitle1', noWrap: true },
              content: { sx: { minWidth: 0 } },
            }}
            action={
              <Box sx={{ display: 'flex' }}>
                <TipButton
                  label={arrangeLabel}
                  aria-haspopup="dialog"
                  onClick={() => { setArranging(true); }}
                >
                  <ArrangeIcon />
                </TipButton>
                <TipButton
                  label={addLabel}
                  color="primary"
                  aria-haspopup="dialog"
                  onClick={() => { setEditing('new'); }}
                >
                  <AddIcon />
                </TipButton>
              </Box>
            }
          />
        </Card>}
      {isLoading && <Progress />}
      {!isLoading && hasFailed &&
        <Typography variant="body2" color="error" role="alert" sx={{ p: 2 }}>
          {i18n.t('customFeeds:list.loadFailed')}
        </Typography>}
      {!isLoading && !hasFailed && shown.length === 0 &&
        <EmptyList>
          {i18n.t(own ? 'customFeeds:list.none.own' : 'customFeeds:list.none.other')}
        </EmptyList>}
      {!isLoading && !hasFailed && shown.length > 0 &&
        <InfiniteScroll
          dataLength={shown.length}
          next={feeds.more}
          hasMore={feeds.hasMore}
          loader={<Progress key="feeds-progress" />}
          style={{ overflow: 'visible' }}
        >
          {shown.map(row)}
        </InfiniteScroll>}
      {detailsOf > 0 &&
        <CustomFeedDetailsDialog
          feedId={detailsOf}
          onClose={() => {
            setDetailsOf(0);
          }}
        />}
      {editing &&
        <FeedDialog
          feedId={editing === 'new' ? 0 : editing}
          onClose={() => { setEditing(null); }}
          onSaved={(saved) => {
            setEditing(null);
            // A new feed opens, as it always has: Home on its tab, where
            // the server put it. One changed stays in the list, read
            // again.
            if (editing === 'new') {
              navigate(customFeeds.whereToRead(saved));
            }
          }}
        />}
      {arranging &&
        <ArrangeHomeDialog
          pinned={feeds.pinned}
          onClose={() => { setArranging(false); }}
        />}
    </>
  );
};

ProfileFeeds.propTypes = {
  // The person whose tab it is.
  owner: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }).isRequired,
  viewer: PropTypes.object,
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
};

const mapStateToProps = (state) => {
  return {
    viewer: state.session.isAuthenticated ? state.session.viewer : null,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    alertSuccess: (message) => {
      return dispatch(actions.app.alert.success(message));
    },
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ProfileFeeds);
