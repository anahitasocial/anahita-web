import React, { useContext, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import useMediaQuery from '@mui/material/useMediaQuery';

import MediumType from '../../proptypes/Medium';
import BackToTop from '../../components/BackToTop';
import PageColumn from '../../components/PageColumn';
import { listSx, useStickyColumn, useTabbedList } from '../../components/SideTabs';
import InPostDialog from '../../routes/postDialogContext';
import CitedByTab from '../media/Read/CitedByTab';
import { Narrowed } from './Narrow';
import i18n from '../../languages';
import { listenForSwipes } from '../../utils/swipe';

// The tabs on a mobile.
const POSTS = 'posts';
const REPLIES = 'replies';
const LOCATIONS = 'locations';
const CITED = 'cited';

// A collection on its own page, laid out as a profile is (the user,
// 2026-12-07): the collection across the whole page, and under it, by the
// viewer's choice (useFeedView, COLLECTIONS), one of two views, each about
// one thing (the user, 2026-12-08):
//
// Side by side is the collection itself: its posts in one column on the
// left, and on the right, in view as they scroll, what
// is said about it, its replies first, the reply box in reach, then its
// Locations and Cited by, each only when it has something.
//
// Masonry is its posts alone, in three columns (a column fewer on a screen
// not so wide).
//
// In both, the posts are narrowed by the tags chosen in the Narrow dialog,
// opened from the collection's card (roadmap row 204); the tags chosen are
// above the posts, each let go by its ✕.
//
// On a mobile, tabs right under the collection: its posts first, then its
// replies, its Locations and Cited by, each a tab of its own, the last two
// only when they have something. So the reply box is a tap away, never at
// the foot of a long page (the user, 2026-12-08).
const CollectionLayout = ({
  medium,
  post,
  items,
  view,
  posts,
  narrowable = false,
  tab,
  onTab,
  replies = null,
  locations = null,
  located = false,
  cited = false,
  children = null,
}) => {
  const inDialog = useContext(InPostDialog);
  const isLarge = useMediaQuery((theme) => { return theme.breakpoints.up('lg'); });
  const isWide = useMediaQuery((theme) => { return theme.breakpoints.up('md'); }) && !inDialog;
  const beside = isWide && view.sideTabs;
  const [detailsRef, detailsTop] = useStickyColumn(beside, 80);
  const [listRef, startList] = useTabbedList();
  const narrowing = narrowable ? (
    <Narrowed
      tags={posts.tags}
      chosen={posts.chosen}
      onChange={posts.setChosen}
      shown={posts.shown.length}
      total={posts.items.length}
    />
  ) : null;
  const postsIn = (columns) => {
    // Every post, where there is nothing to narrow by.
    const these = !narrowable && posts.items ? { ...posts, shown: posts.items } : posts;
    return React.cloneElement(items, { columns, posts: these });
  };
  // The posts alone, across the page, in three columns (the user,
  // 2026-12-07); beside what is said about them, half and half, in one.
  const alone = 3;
  // Back to the top, as in a feed (the user, 2026-12-08): a collection's
  // posts are a long page. Not in a dialog, which scrolls on its own.
  const back = inDialog ? null : <BackToTop />;

  // On a mobile, its tabs.
  const tabs = [
    { value: POSTS, label: i18n.t('collections:tabs.posts') },
    { value: REPLIES, label: i18n.t('collections:tabs.replies') },
    located && locations && { value: LOCATIONS, label: i18n.t('locations:cTitle') },
    cited && { value: CITED, label: i18n.t('media:citations.citedBy') },
  ].filter(Boolean);
  // A tab that has gone, its last location removed, leaves for the posts.
  const open = tabs.some((each) => { return each.value === tab; }) ? tab : POSTS;
  // A swipe across what a tab shows, left or right, opens the next tab or
  // the one before, as on Home (the user, 2026-12-08). Kept in a ref, so
  // that the listener, added once, chooses from the tabs as they are now.
  const swiped = useRef(null);
  swiped.current = (direction) => {
    const order = tabs.map((each) => { return each.value; });
    const next = order[order.indexOf(open) + direction];
    if (next !== undefined) {
      onTab(next);
      startList();
    }
  };
  useEffect(() => {
    const list = listRef.current;
    if (isWide || !list) {
      return undefined;
    }
    return listenForSwipes(list, (direction) => { swiped.current(direction); });
  }, [isWide]);

  const about = [
    // Keyed by the post already (MediaRead).
    replies,
    // Keyed, not boxed: the card draws nothing until it has a location.
    locations && React.cloneElement(locations, { key: 'locations' }),
    <CitedByTab key="cited-by" medium={medium} titled />,
  ];

  if (!isWide) {
    return (
      <PageColumn wide>
        {post}
        <AppBar
          position="static"
          color="default"
          elevation={1}
          sx={{ mt: { xs: 0, sm: 2 }, mb: { xs: 0, sm: 2 } }}
        >
          <Tabs
            value={open}
            onChange={(event, value) => {
              onTab(value);
              startList();
            }}
            variant={tabs.length > 3 ? 'scrollable' : 'fullWidth'}
            scrollButtons={false}
            indicatorColor="primary"
            textColor="primary"
            aria-label={i18n.t('collections:tabs.label')}
          >
            {tabs.map((each) => {
              return (
                <Tab
                  key={each.value}
                  value={each.value}
                  label={each.label}
                  sx={{ minHeight: 48 }}
                />
              );
            })}
          </Tabs>
        </AppBar>
        <Stack ref={listRef} spacing={{ xs: 0, sm: 2 }} useFlexGap sx={listSx}>
          {open === POSTS && narrowing}
          {open === POSTS && postsIn(1)}
          {open === REPLIES && replies}
          {/* Named by their tabs, not again by their cards. */}
          {open === LOCATIONS && React.cloneElement(locations, { titled: false })}
          {open === CITED && <CitedByTab medium={medium} />}
        </Stack>
        {back}
        {children}
      </PageColumn>
    );
  }

  if (!beside) {
    return (
      <PageColumn wide>
        <Stack spacing={2} useFlexGap>
          {post}
          {narrowing}
          {postsIn(isLarge ? alone : alone - 1)}
        </Stack>
        {back}
        {children}
      </PageColumn>
    );
  }

  return (
    <PageColumn wide>
      <Stack spacing={2} useFlexGap>
        {post}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
            columnGap: 2,
            alignItems: 'start',
          }}
        >
          <Stack spacing={2} useFlexGap sx={{ minWidth: 0 }}>
            {narrowing}
            {postsIn(1)}
          </Stack>
          <Stack
            ref={detailsRef}
            spacing={2}
            useFlexGap
            sx={{ position: 'sticky', top: detailsTop, minWidth: 0 }}
          >
            {about}
          </Stack>
        </Box>
      </Stack>
      {back}
      {children}
    </PageColumn>
  );
};

CollectionLayout.propTypes = {
  medium: MediumType.isRequired,
  // The collection's own card, from the post page (media/Read/Default).
  post: PropTypes.node.isRequired,
  items: PropTypes.element.isRequired,
  // How its posts are laid out (useFeedView, COLLECTIONS).
  view: PropTypes.shape({
    sideTabs: PropTypes.bool,
  }).isRequired,
  // Its posts, read with their tags, and the tags chosen
  // (useCollectionPosts), from the post's page, which has the Narrow
  // button on the collection's card.
  posts: PropTypes.shape({
    items: PropTypes.arrayOf(PropTypes.object),
    shown: PropTypes.arrayOf(PropTypes.object).isRequired,
    tags: PropTypes.object.isRequired,
    chosen: PropTypes.instanceOf(Set).isRequired,
    setChosen: PropTypes.func.isRequired,
  }).isRequired,
  // Whether its posts can be narrowed here.
  narrowable: PropTypes.bool,
  // On a mobile, the tab open: posts or replies.
  tab: PropTypes.oneOf([POSTS, REPLIES, LOCATIONS, CITED]).isRequired,
  onTab: PropTypes.func.isRequired,
  replies: PropTypes.node,
  locations: PropTypes.element,
  // Whether it has locations, and posts that cite it: their tabs on a
  // mobile.
  located: PropTypes.bool,
  cited: PropTypes.bool,
  // The Narrow dialog.
  children: PropTypes.node,
};

export default CollectionLayout;
