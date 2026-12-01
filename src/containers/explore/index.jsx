import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';

import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

import ExploreIcon from '@mui/icons-material/TravelExplore';

import ActorsBrowse from '../actors/Browse';
import FeedCustomBrowse from '../feed/Custom';
import useFeedView from '../feeds/useFeedView';
import BrowseHeader from '../../components/BrowseHeader';
import FeedViewToggle from '../../components/FeedViewToggle';
import PageColumn from '../../components/PageColumn';
import Progress from '../../components/Progress';
import DiscoverEvents from '../events/Discover';
import { TrendingHashtags } from '../hashtags';
import { TrendingLocations } from '../locations';
import api from '../../api';
import i18n from '../../languages';
import explore from '../../utils/explore';
import PeopleTabs from './PeopleTabs';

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
      start: 0, limit: 1, explore: 1, ...mine,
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
// Posts is what was written here by people who chose to be discovered,
// once others answered it, newest first and never ranked: one list, laid
// out as the reader chose for their feeds on Home, in columns or one
// column, with the same buttons to choose, at the end of the tabs (the
// user, 2026-11-30).
// What a visitor may see is the site's to say (SITE_READ_ACCESS), as on
// each list's own page.
const Explore = () => {
  const { tab: asked, sub } = useParams();
  const navigate = useNavigate();
  const site = useSelector((state) => {
    return (state.app && state.app.nodeInfo && state.app.nodeInfo.metadata &&
      state.app.nodeInfo.metadata.nodeName) || process.env.REACT_APP_NAME || '';
  });
  const isAuthenticated = useSelector((state) => { return state.session.isAuthenticated; });
  const [found, setFound] = useState(null);
  const {
    view, isWide, columns, chooseView,
  } = useFeedView();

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

  return (
    <>
      <Box sx={{ mb: { xs: 0, sm: 2 } }}>
        <BrowseHeader
          icon={<ExploreIcon />}
          title={i18n.t('explore:title')}
          subheader={i18n.t(site ? 'explore:subheader' : 'explore:subheaderUnnamed', { site })}
        />
      </Box>
      {!found && <Progress />}
      {found &&
        <>
          {tabs.length > 1 &&
            // Where it is, not held at the top as the page scrolls (the
            // user, 2026-11-30).
            <AppBar
              position="static"
              color="inherit"
              elevation={1}
              sx={{
                mb: 2, flexDirection: 'row', alignItems: 'center', pr: tab === 'posts' && isWide ? 2 : 0,
              }}
            >
              <Tabs
                value={tab}
                onChange={(event, value) => { navigate(`/explore/${value}`, { replace: true }); }}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                aria-label={i18n.t('explore:title')}
                sx={{ flexGrow: 1, minWidth: 0 }}
              >
                {tabs.map((each) => {
                  return <Tab key={each} value={each} label={i18n.t(`explore:tabs.${each}`)} />;
                })}
              </Tabs>
              {tab === 'posts' && isWide && <FeedViewToggle view={view} onChoose={chooseView} />}
            </AppBar>}
          {/* For somebody signed in, Explore is what they have not found
              yet: nobody and nothing they follow, and not themselves (the
              user, 2026-11-30). The People page and search keep everybody. */}
          {tab === 'posts' &&
            <PageColumn wide={columns}>
              {/* In from the edge on a mobile, where the cards are the
                  screen's width. */}
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, px: { xs: 2, sm: 0 } }}>
                {i18n.t('explore:posts.help')}
              </Typography>
              <FeedCustomBrowse feed={api.customFeeds.EXPLORE} columns={columns} />
            </PageColumn>}
          {tab === 'people' &&
            <PeopleTabs
              explore
              unfollowed={isAuthenticated}
              chosen={sub || null}
              onChoose={(value) => { navigate(`/explore/people/${value}`, { replace: true }); }}
            />}
          {tab === 'groups' && <Groups queryFilters={{ unfollowed: isAuthenticated, explore: true }} />}
          {tab === 'events' && <DiscoverEvents isAuthenticated={isAuthenticated} explore />}
          {tab === 'channels' && <Channels queryFilters={{ unfollowed: isAuthenticated, explore: true }} />}
          {tab === 'hashtags' && <TrendingHashtags />}
          {tab === 'locations' && <TrendingLocations />}
        </>}
    </>
  );
};

export default Explore;
