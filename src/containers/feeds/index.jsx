import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { connect, useDispatch } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import FollowingIcon from '@mui/icons-material/HowToRegOutlined';
import CompleteProfileCard from './CompleteProfileCard';
import FeedBrowse from '../feed/Leaders';
import FeedCustomBrowse from '../feed/Custom';
import useFeedView from './useFeedView';
import usePinnedFeeds from './usePinnedFeeds';
import WhoToFollow from '../recommendations/WhoToFollow';
import VideoOnItsWayCard from '../media/Composer/VideoOnItsWayCard';
import CustomFeedIcon from '../../components/CustomFeedIcon';
import FeedViewToggle from '../../components/FeedViewToggle';
import PageColumn from '../../components/PageColumn';
import SideTabs, {
  listSx, sideTabSx, sideTabsSx, useTabbedList,
} from '../../components/SideTabs';
import actions from '../../actions';
import i18n from '../../languages';
import customFeeds from '../../utils/customFeeds';
import { listenForSwipes } from '../../utils/swipe';
import BackToTop from '../../components/BackToTop';

import PersonType from '../../proptypes/Person';

// Which tab is the feed of the people and groups the viewer follows.
const FOLLOWING = 0;

// Tabs above the feed are held under the top bar as it is scrolled: the top
// bar's height, on a mobile and from a tablet up, and the tabs' with the
// line under them.
const TOP_BAR_HEIGHT = 8 * 7;
const WIDE_TOP_BAR_HEIGHT = 8 * 8;
const HELD_TABS_HEIGHT = 49;

// A feed's name in its tab, on one line: one too long for the room there is
// ends in an ellipsis, and the whole of it is in the tab's title.
const FeedName = ({ name }) => {
  return (
    <Box
      component="span"
      sx={{
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}
    >
      {name}
    </Box>
  );
};

FeedName.propTypes = {
  name: PropTypes.string.isRequired,
};

// Home, for somebody signed in: a place to post, and their feeds.
//
// The first tab is always the feed of the people and groups they follow,
// newest first. After it come the custom feeds they keep here, their own and
// other people's, in the order they put them in. The tab that is open is in
// the address (`?feed=`), so it survives a reload and can be linked to.
//
// At the end of the tabs, where a mobile has it too, is the way to the list
// of feeds, which is where a feed is made, changed and deleted.
//
// On a wide screen the feeds are read one post under another with the tabs
// beside them, or by a pair of buttons in columns, with the tabs above and the
// width of the page. On a narrow one there is one column with the tabs above,
// and the buttons are not shown. Tabs above the feed stay under the top bar
// as it is scrolled, in columns too (the user, 2026-12-19), as tabs beside
// it stay in view; on a mobile a swipe across the feed, left or right, opens
// the next feed or the one before (the user, 2026-12-05).
const FeedsPage = ({
  viewer,
}) => {
  const pinned = usePinnedFeeds(true);

  // The + button posts from here, to the viewer's own profile.
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(actions.composeTarget.home());
    return () => {
      dispatch(actions.composeTarget.clear('home'));
    };
  }, []);
  const {
    view, isWide, columns, sideTabs, chooseView,
  } = useFeedView();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [params, setParams] = useSearchParams();
  // Tabs above the feed are held under the top bar, and a list starts under
  // them, 16 pixels below.
  const held = !sideTabs;
  const topBar = isMobile ? TOP_BAR_HEIGHT : WIDE_TOP_BAR_HEIGHT;
  const [listRef, startList] = useTabbedList(held ?
    topBar + HELD_TABS_HEIGHT + 16 :
    undefined);

  const asked = customFeeds.idOf(params.get('feed')) || FOLLOWING;
  const open = pinned.find((feed) => {
    return feed.id === asked;
  });

  const choose = (feedId) => {
    const chosen = pinned.find((feed) => { return feed.id === feedId; });
    setParams(
      !chosen ? {} : { feed: customFeeds.homeParamOf(chosen) },
      { state: { keepPlace: true } },
    );
    startList();
  };

  // The tabs in their order, for a swipe to the next one or the one before.
  // Kept in a ref, so that the listener, added once, chooses from the
  // tabs as they are now.
  const order = [FOLLOWING, ...pinned.map((feed) => { return feed.id; })];
  const swiped = useRef(null);
  swiped.current = (direction) => {
    const next = order[order.indexOf(open ? open.id : FOLLOWING) + direction];
    if (next !== undefined) {
      choose(next);
    }
  };
  useEffect(() => {
    const list = listRef.current;
    if (!isMobile || !list) {
      return undefined;
    }
    return listenForSwipes(list, (direction) => { swiped.current(direction); });
  }, [isMobile]);

  const tabSx = sideTabs ? sideTabSx : { minHeight: 48 };

  const tabs = (
    <Tabs
      value={open ? open.id : FOLLOWING}
      orientation={sideTabs ? 'vertical' : 'horizontal'}
      variant="scrollable"
      scrollButtons="auto"
      onChange={(event, feedId) => { choose(feedId); }}
      sx={sideTabs ? sideTabsSx : { flexGrow: 1, minWidth: 0 }}
    >
      {/* With an icon, as the custom feeds beside it have. */}
      <Tab
        value={FOLLOWING}
        label={i18n.t('customFeeds:home.following')}
        icon={<FollowingIcon fontSize="small" />}
        iconPosition="start"
        sx={tabSx}
      />
      {pinned.map((feed) => {
        return (
          <Tab
            key={`home-feed-${feed.id}`}
            value={feed.id}
            label={<FeedName name={feed.name} />}
            title={feed.name}
            icon={<CustomFeedIcon name={feed.icon} fontSize="small" />}
            iconPosition="start"
            sx={{ ...tabSx, maxWidth: sideTabs ? '100%' : 240 }}
          />
        );
      })}
    </Tabs>
  );

  const toggle = isWide && (
    <FeedViewToggle
      view={view}
      onChoose={chooseView}
      sx={sideTabs ? { mb: 2 } : { ml: 2 }}
    />
  );

  const feed = (
    <Box
      ref={listRef}
      sx={held ? { ...listSx, '--held-tabs-height': `${HELD_TABS_HEIGHT}px` } : listSx}
    >
      {/* A video posted, on its way, at the head of the feed it will
            be in (roadmap row 115). */}
      <VideoOnItsWayCard />
      {/* Keyed by when it was last changed, so a feed that was just
            edited is read again from the top. */}
      {open ?
        <FeedCustomBrowse
          key={`home-feed-${open.id}-${open.updatedAt}`}
          feed={open}
          columns={columns}
        /> :
        <FeedBrowse columns={columns} />}
    </Box>
  );

  return (
    <>
      <Helmet>
        <title>{i18n.t('home:cTitle')}</title>
      </Helmet>
      {sideTabs ?
        // The feed in the middle of the page, and the tabs beside it.
        <Box
          sx={{
            display: 'grid',
            // Two shares of the room to spare for the tabs, one for the space on the
            // other side, and no more, however long a feed's name.
            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 600px) minmax(0, 2fr)',
            columnGap: 2,
            alignItems: 'start',
          }}
        >
          <Box sx={{ gridColumn: 2, minWidth: 0 }}>
            <CompleteProfileCard viewer={viewer} />
            <WhoToFollow columns={false} />
            {feed}
          </Box>
          {/* The whole of the column beside the posts, which has room to spare
              on a wide page, for a feed's name. */}
          <SideTabs width="100%">
            {toggle}
            {tabs}
          </SideTabs>
        </Box> :
        <>
          <PageColumn>
            <CompleteProfileCard viewer={viewer} />
          </PageColumn>
          {/* A few people to follow, when the installation suggests any: as
              wide as the feeds, side by side when they are in columns. */}
          <PageColumn wide={columns}>
            <WhoToFollow columns={columns} />
          </PageColumn>
          <PageColumn wide={columns}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                borderBottom: 1,
                borderColor: 'divider',
                mb: 2,
                // Held under the top bar, on the page's own colour, so
                // that the feed passes under it.
                position: 'sticky',
                top: topBar,
                zIndex: theme.zIndex.appBar - 1,
                bgcolor: 'background.default',
              }}
            >
              {tabs}
              {toggle}
            </Box>
            {feed}
          </PageColumn>
        </>}
      <BackToTop />
    </>
  );
};

FeedsPage.propTypes = {
  viewer: PersonType.isRequired,
};

const mapStateToProps = (state) => {
  return {
    viewer: state.session.viewer,
  };
};

export default connect(mapStateToProps)(FeedsPage);
