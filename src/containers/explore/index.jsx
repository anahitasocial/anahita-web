import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';

import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import ExploreIcon from '@mui/icons-material/TravelExplore';

import ActorsBrowse from '../actors/Browse';
import FeedCustomBrowse from '../feed/Custom';
import useFeedView, { EXPLORE } from '../feeds/useFeedView';
import BrowseHeader from '../../components/BrowseHeader';
import FeedViewToggle from '../../components/FeedViewToggle';
import PageColumn from '../../components/PageColumn';
import Progress from '../../components/Progress';
import { BesideTabs, sideTextTabSx, sideTabsSx } from '../../components/SideTabs';
import DiscoverEvents from '../events/Discover';
import { TrendingHashtags } from '../hashtags';
import { TrendingLocations } from '../locations';
import api from '../../api';
import i18n from '../../languages';
import explore from '../../utils/explore';

const People = ActorsBrowse('people');
const Groups = ActorsBrowse('groups');
const Channels = ActorsBrowse('channels');

// What each list is asked for, its first one, to tell whether its tab is
// shown: nothing empty is shown to somebody deciding whether to join. For
// somebody signed in, profiles they follow are left out (`mine`), so a tab
// of only those is not shown either. Only profiles and events filled in
// are listed (`explore`, the user, 2026-11-30): a picture, and words about
// them, and followers for a profile here.
const PROBES = {
  posts: () => { return api.customFeeds.peek({ feed: api.customFeeds.EXPLORE, limit: 1 }); },
  groups: (mine) => {
    return api.groups.browse({
      start: 0, limit: 1, explore: 1, from: 'all', ...mine,
    });
  },
  events: () => { return api.eventDetails.discover({ start: 0, limit: 1, explore: true }); },
  channels: (mine) => {
    return api.channels.browse({
      start: 0, limit: 1, explore: 1, ...mine,
    });
  },
  hashtags: () => { return api.hashtags.trending({ limit: 1 }); },
  locations: () => { return api.locations.trending({ limit: 1 }); },
};

// Explore (roadmap row 185, the user, 2026-11-29; 16 pixels under its tabs): what there is on the
// site, for somebody deciding whether to join, pictures first. A page of
// its own, with no search box (search is in the app bar); its tabs Posts,
// People, Groups, Events, Channels, Hashtags and Locations, each shown only
// when it has something in it, asked of each list at once when the page
// opens.
//
// Posts is what people who chose to be discovered wrote, here and on other
// servers, as every feed holds them, once others answered it, newest first
// and never ranked; with no line to say so (the user, 2026-11-30).
//
// On a wide screen it is seen in columns, the tabs above, or in one column
// with the tabs beside it, as Home is: chosen here, and kept apart from
// Home's choice (the user, 2026-12-12).
// What a visitor may see is the site's to say (SITE_READ_ACCESS), as on
// each list's own page.
const Explore = () => {
  const { tab: asked } = useParams();
  const navigate = useNavigate();
  const { search } = useLocation();
  const isAuthenticated = useSelector((state) => { return state.session.isAuthenticated; });
  const [found, setFound] = useState(null);
  const {
    view, isWide, columns, sideTabs, chooseView,
  } = useFeedView(EXPLORE);

  useEffect(() => {
    let gone = false;
    const keys = Object.keys(PROBES);
    const mine = isAuthenticated ? { unfollowed: 1 } : {};
    Promise.allSettled(keys.map((key) => { return PROBES[key](mine); })).then((answers) => {
      if (gone) {
        return;
      }
      const has = {};
      answers.forEach((answer, i) => {
        has[keys[i]] = answer.status === 'fulfilled' && explore.hasAny(answer.value);
      });
      setFound(has);
    });
    return () => { gone = true; };
  }, [isAuthenticated]);

  const tabs = explore.visible(found || {});
  const tab = explore.chosen(tabs, asked);

  const toggle = isWide && (
    <FeedViewToggle
      view={view}
      onChoose={chooseView}
      sx={sideTabs ? { mb: 2 } : { mx: 2 }}
    />
  );

  const tabsList = tabs.length > 1 && (
    <Tabs
      value={tab}
      // The view stays as it is from one tab to the next.
      onChange={(event, value) => { navigate(`/explore/${value}${search}`, { replace: true }); }}
      orientation={sideTabs ? 'vertical' : 'horizontal'}
      variant="scrollable"
      scrollButtons="auto"
      allowScrollButtonsMobile
      aria-label={i18n.t('explore:title')}
      sx={sideTabs ? sideTabsSx : { flexGrow: 1, minWidth: 0 }}
    >
      {tabs.map((each) => {
        return (
          <Tab
            key={each}
            value={each}
            label={i18n.t(`explore:tabs.${each}`)}
            sx={sideTabs ? sideTextTabSx : null}
          />
        );
      })}
    </Tabs>
  );

  // For somebody signed in, Explore is what they have not found yet: nobody
  // and nothing they follow, and not themselves (the user, 2026-11-30). The
  // People page and search keep everybody. People and groups from here and
  // from other servers in one list, those here first; events are in time
  // order, wherever they are held (the user, 2026-12-12).
  const list = (
    <>
      {tab === 'posts' &&
        (sideTabs ?
          <FeedCustomBrowse feed={api.customFeeds.EXPLORE} columns={false} /> :
          <PageColumn wide={columns}>
            <FeedCustomBrowse feed={api.customFeeds.EXPLORE} columns={columns} />
          </PageColumn>)}
      {tab === 'people' &&
        <People queryFilters={{ from: 'all', unfollowed: isAuthenticated, explore: true }} />}
      {tab === 'groups' &&
        <Groups queryFilters={{ from: 'all', unfollowed: isAuthenticated, explore: true }} />}
      {tab === 'events' && <DiscoverEvents isAuthenticated={isAuthenticated} explore />}
      {tab === 'channels' && <Channels queryFilters={{ unfollowed: isAuthenticated, explore: true }} />}
      {tab === 'hashtags' && <TrendingHashtags />}
      {tab === 'locations' && <TrendingLocations />}
    </>
  );

  const header = (
    <BrowseHeader
      icon={<ExploreIcon />}
      title={i18n.t('explore:title')}
    />
  );

  // In one column the header is the list's width, the tabs beside both.
  if (sideTabs) {
    return (
      <BesideTabs
        head={header}
        side={
          <>
            {toggle}
            {found && tabsList}
          </>
        }
      >
        {found ? list : <Progress />}
      </BesideTabs>
    );
  }

  return (
    <>
      <Box sx={{ mb: { xs: 0, sm: 2 } }}>
        {header}
      </Box>
      {!found && <Progress />}
      {found &&
        <>
          {(tabsList || toggle) &&
            // Where it is, not held at the top as the page scrolls (the
            // user, 2026-11-30).
            <AppBar
              position="static"
              color="inherit"
              elevation={1}
              sx={{
                mb: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end',
              }}
            >
              {tabsList}
              {toggle}
            </AppBar>}
          {list}
        </>}
    </>
  );
};

export default Explore;
