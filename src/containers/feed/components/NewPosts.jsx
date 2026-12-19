import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Slide from '@mui/material/Slide';

import NewIcon from '@mui/icons-material/ArrowUpward';

import i18n from '../../../languages';

// How long it stays, in milliseconds: long enough to press it, short
// enough not to sit over the posts being read (the user, 2026-12-14).
export const SHOWN_FOR = 5000;

// Says that there are new posts above, to somebody reading further down,
// and takes them there. It slides down from under the top bar when new
// posts arrive, stays in sight as the page is scrolled, and after a few
// seconds slides back up, out of the way; more posts arriving bring it
// back. Nothing is drawn when nothing waits.
const NewPosts = ({ count, onShow }) => {
  const [open, setOpen] = useState(false);
  // The most it was shown for: it comes again only for more.
  const shownFor = useRef(0);
  const timer = useRef(null);

  useEffect(() => {
    if (!count) {
      shownFor.current = 0;
      setOpen(false);
      return;
    }
    if (count <= shownFor.current) {
      return;
    }
    shownFor.current = count;
    setOpen(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setOpen(false); }, SHOWN_FOR);
  }, [count]);

  useEffect(() => {
    return () => { clearTimeout(timer.current); };
  }, []);

  if (!count) {
    return null;
  }

  return (
    <Box
      sx={{
        position: 'sticky',
        // Under the top bar, and under tabs held there with it (Home, its
        // tabs above the feed, sets --held-tabs-height).
        top: 'calc(80px + var(--held-tabs-height, 0px))',
        zIndex: 2,
        height: 0,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <Slide in={open} direction="down" mountOnEnter unmountOnExit>
        <Button
          variant="contained"
          color="secondary"
          size="small"
          startIcon={<NewIcon />}
          onClick={onShow}
          sx={{ height: 32, borderRadius: 16, whiteSpace: 'nowrap' }}
        >
          {i18n.t('feed:newPosts', { count })}
        </Button>
      </Slide>
    </Box>
  );
};

NewPosts.propTypes = {
  count: PropTypes.number.isRequired,
  onShow: PropTypes.func.isRequired,
};

export default NewPosts;
