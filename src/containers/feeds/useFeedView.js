import { useState } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import useViewParam from './useViewParam';

// How a feed is laid out on a wide screen: one post under another, or in
// columns. The choice is the viewer's, kept in their browser, one for the
// feeds and another for profiles, so that columns on Home leave profiles in
// one (the user, 2026-11-09). Each starts as the site's choice,
// REACT_APP_FEED_VIEW (`stream` or `columns`), one column when it has made
// none (roadmap row 139). On a narrow screen there is one column either way.
// An address may ask for one (useViewParam), and choosing one puts it there.
export const STREAM = 'stream';
export const COLUMNS = 'columns';
export const FEEDS = 'feeds';
export const PROFILES = 'profiles';
// A collection's page: its details beside its posts, or its posts alone in
// three columns (the user, 2026-12-07).
export const COLLECTIONS = 'collections';
// Explore and Recommendations, each its own (the user, 2026-12-12).
export const EXPLORE = 'explore';
export const SUGGESTIONS = 'suggestions';
// Where each is kept: the feeds' under the name both had before.
const VIEW_KEYS = {
  [FEEDS]: 'home.feedView',
  [PROFILES]: 'profile.feedView',
  [COLLECTIONS]: 'collection.feedView',
  [EXPLORE]: 'explore.feedView',
  [SUGGESTIONS]: 'suggestions.feedView',
};
// What each starts as. A collection starts with its details beside its
// posts, whatever the site chose for feeds.
const FIRST_VIEWS = {
  [COLLECTIONS]: () => { return STREAM; },
  // Explore and Recommendations start in columns, as their cards were
  // before they could be seen in one.
  [EXPLORE]: () => { return COLUMNS; },
  [SUGGESTIONS]: () => { return COLUMNS; },
};

// The site's default, read when a view is first needed, so that a test can
// set it.
export const siteView = () => {
  return process.env.REACT_APP_FEED_VIEW === COLUMNS ? COLUMNS : STREAM;
};

const rememberedView = (key, first = siteView) => {
  try {
    const kept = window.localStorage.getItem(key);
    return [COLUMNS, STREAM].includes(kept) ? kept : first();
  } catch (e) {
    return first();
  }
};

const rememberView = (key, view) => {
  try {
    window.localStorage.setItem(key, view);
  } catch (e) {
    // Not kept, and chosen again next time.
  }
};

// Each view's word in the address (useViewParam), as its button names it:
// a collection's columns are its masonry, a timeline's its line of dates.
const wordsOf = (place, dated) => {
  if (place === COLLECTIONS) {
    return { [STREAM]: 'side-by-side', [COLUMNS]: dated ? 'timeline' : 'masonry' };
  }
  return { [STREAM]: 'one-column', [COLUMNS]: 'columns' };
};

// `place` is FEEDS, PROFILES, COLLECTIONS, EXPLORE or SUGGESTIONS; `dated`, for a collection,
// whether it is a timeline; `inAddress`, false in a dialog over a page. A
// view asked for in the address comes first. Only a page whose address can
// be shared says its view there: Home is the viewer's own, and its view is
// kept in this browser alone (the user, 2026-12-11).
const useFeedView = (place = FEEDS, { dated = false, inAddress = true } = {}) => {
  const key = VIEW_KEYS[place] || VIEW_KEYS[FEEDS];
  const [kept, setView] = useState(() => {
    return rememberedView(key, FIRST_VIEWS[place]);
  });
  const address = useViewParam(wordsOf(place, dated), inAddress && place !== FEEDS);
  const view = address.asked || kept;
  const isWide = useMediaQuery((theme) => {
    return theme.breakpoints.up('md');
  });

  return {
    view,
    isWide,
    columns: isWide && view === COLUMNS,
    // One post under another, with the tabs beside them.
    sideTabs: isWide && view === STREAM,
    chooseView: (chosen) => {
      setView(chosen);
      rememberView(key, chosen);
      address.show(chosen);
    },
  };
};

export default useFeedView;
