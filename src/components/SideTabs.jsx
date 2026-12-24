/* global ResizeObserver */
import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';

import { FixedColumns } from './BreakpointMasonry';

// How wide the column beside a feed is, and the buttons that choose a feed's
// view, in that column or at the end of a row of tabs.
export const sideWidth = 160;

// How tabs look in the column beside a feed: the line that marks the open one
// towards the feed, and their labels lined up on the left.
export const sideTabsSx = {
  '& .MuiTabs-indicator': { left: 0, right: 'auto' },
};

export const sideTabSx = {
  minHeight: 48,
  justifyContent: 'flex-start',
  textAlign: 'left',
};

// A tab beside a list with its label alone, no icon: lined up on the left
// too, where MUI centres a label in its column (Explore, Recommendations).
export const sideTextTabSx = { ...sideTabSx, alignItems: 'flex-start' };

// For a column beside a feed that may be taller than the window: its `top`,
// so that it scrolls with the page until its foot is in view, and then stays.
// One that fits stays under the top bar.
export const useStickyColumn = (enabled, top = 80) => {
  const ref = useRef(null);
  const [offset, setOffset] = useState(top);

  useEffect(() => {
    const column = ref.current;
    if (!enabled || !column) {
      return undefined;
    }

    const measure = () => {
      setOffset(Math.min(top, window.innerHeight - column.offsetHeight - 16));
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(column);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [enabled]);

  return [ref, offset];
};

// For the list under a page's tabs: where it is, and what to do when a tab is
// chosen. If the page is scrolled down that list, the next one starts under
// the top bar; otherwise nothing moves. `listSx` keeps the list's room while
// the next one is read, or the page would collapse and the window jump.
export const listSx = { minHeight: 'calc(100vh - 80px)' };

// `above` is how much is held at the top of the screen over the list: the
// top bar and some room, and on Home on a mobile its tabs too.
export const useTabbedList = (above = 80) => {
  const listRef = useRef(null);

  const startList = () => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    const start = list.getBoundingClientRect().top + window.scrollY - above;
    if (window.scrollY > start) {
      window.scrollTo(0, start);
    }
  };

  return [listRef, startList];
};

// The page's bounce at its ends, off while a column beside a feed is
// shown: Safari moves what sticks with the bounce, and a fast scroll that
// reaches the end of a feed before its next page sent the tabs up and down
// (the user, 2026-12-24). Only on a wide screen, where the column is; a
// mobile keeps its pull to refresh.
const useNoBounce = () => {
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.overscrollBehaviorY;
    root.style.overscrollBehaviorY = 'none';
    return () => {
      root.style.overscrollBehaviorY = before;
    };
  }, []);
};

// The column beside a feed. It stays in view as the feed is scrolled, under
// the top bar.
const SideTabs = ({ width = sideWidth, children }) => {
  useNoBounce();
  return (
    <Box sx={{ position: 'sticky', top: 80, width }}>
      {children}
    </Box>
  );
};

SideTabs.propTypes = {
  // The whole of its column, where that has more room than the usual width.
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  children: PropTypes.node.isRequired,
};

// A page in one column with its tabs beside it, as Home is: the list in the
// middle, 600 pixels at most, its cards one under another, and in the
// column on the right `side`, the buttons that choose the view and the tabs
// (Explore, Recommendations). `head`, the page's header, is above the list
// and as wide, so that the page is one column and not a T (the user,
// 2026-12-13).
export const BesideTabs = ({ head = null, side, children }) => {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 600px) minmax(0, 2fr)',
        columnGap: 2,
        alignItems: 'start',
      }}
    >
      <Box sx={{ gridColumn: 2, minWidth: 0 }}>
        {head && <Box sx={{ mb: 2 }}>{head}</Box>}
        <FixedColumns count={1}>{children}</FixedColumns>
      </Box>
      <SideTabs width="100%">{side}</SideTabs>
    </Box>
  );
};

BesideTabs.propTypes = {
  head: PropTypes.node,
  side: PropTypes.node.isRequired,
  children: PropTypes.node.isRequired,
};

export default SideTabs;
