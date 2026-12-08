import React from 'react';
import PropTypes from 'prop-types';
import { makeStyles } from 'tss-react/mui';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import useMediaQuery from '@mui/material/useMediaQuery';

import MediumType from '../../../proptypes/Medium';
import AltBadge from '../../../components/AltBadge';
import Slide from '../../../components/PhotoSlideImage';
import i18n from '../../../languages';
import photoFiles from '../../../utils/photoFiles';
import { GRID, MASONRY } from './usePhotoView';

const useStyles = makeStyles()(() => {
  return {
    whole: {
      display: 'block',
      width: '100%',
      height: 'auto',
      userSelect: 'none',
    },
    square: {
      display: 'block',
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      userSelect: 'none',
    },
  };
});

// The gutter between the photos, and as far in from the card's edges, as
// its header and text are; none under them, where the header has its own.
const GUTTER = 2;
const INSET = { px: GUTTER, pt: GUTTER };

// A picture's own shape, where the server knows it, so that the page keeps
// its place as the pictures come in.
const ratioOf = (file) => {
  return file && file.width && file.height ? `${file.width / file.height}` : undefined;
};

// The pictures dealt into columns in turn, the first to the first column,
// the second to the second, so that they read across each row, left to
// right, in the post's order, as a collection's cards do.
export const columnsOf = (count, columns) => {
  const dealt = Array.from({ length: Math.max(columns, 1) }, () => { return []; });
  for (let at = 0; at < count; at += 1) {
    dealt[at % dealt.length].push(at);
  }
  return dealt;
};

// A post's photos on its own page, other than in the carousel (roadmap row
// 66; the user, 2026-12-07): Masonry, two or three across, each whole in
// its own shape; or
// Grid, squares of one size, three or four across, each cut around where
// its subject is. Each with the card's own corners, 16 pixels apart and
// 16 in from the card's edges, one even gutter, in line with the words
// under them (the user, 2026-12-08).
// Each opens the light box at that photo. A screen reader is told each
// one's place in the post, whatever column it is in.
const PhotoViews = ({ medium, view, onOpen = null }) => {
  const { classes } = useStyles();
  const isWide = useMediaQuery((theme) => { return theme.breakpoints.up('md'); });
  const files = photoFiles.filesOf(medium);
  const count = files.length;

  const picture = (at, square) => {
    const image = (
      <Slide
        medium={medium}
        index={at}
        size={square ? 'medium' : 'large'}
        imageClassName={square ? classes.square : classes.whole}
        focused={square}
      />
    );
    return (
      <Box
        key={files[at].id || at}
        role="listitem"
        aria-posinset={at + 1}
        aria-setsize={count}
        sx={{ position: 'relative', overflow: 'hidden', borderRadius: 1 }}
        // Each its own shape: a style, not a class for every one.
        style={{ aspectRatio: square ? '1' : ratioOf(files[at]) }}
      >
        {onOpen ?
          <ButtonBase
            aria-label={i18n.t('media:stepper.open')}
            onClick={() => { onOpen(at); }}
            disableTouchRipple
            focusRipple
            sx={{ display: 'block', width: '100%', height: '100%' }}
          >
            {image}
          </ButtonBase> :
          image}
        {!square && <AltBadge text={photoFiles.descriptionOf(medium, at)} />}
      </Box>
    );
  };

  const list = {
    role: 'list',
    'aria-label': medium.title || i18n.t('photos:mTitle'),
  };

  if (view === GRID) {
    return (
      <Box
        {...list}
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${isWide ? 4 : 3}, minmax(0, 1fr))`,
          gap: GUTTER,
          ...INSET,
        }}
      >
        {files.map((file, at) => { return picture(at, true); })}
      </Box>
    );
  }

  // Masonry.
  return (
    <Box
      {...list}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: GUTTER,
        ...INSET,
      }}
    >
      {columnsOf(count, isWide ? 3 : 2).map((column) => {
        return (
          <Box
            key={`column-${column[0]}`}
            role="presentation"
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: GUTTER,
            }}
          >
            {column.map((at) => { return picture(at, false); })}
          </Box>
        );
      })}
    </Box>
  );
};

PhotoViews.propTypes = {
  medium: MediumType.isRequired,
  view: PropTypes.oneOf([MASONRY, GRID]).isRequired,
  // Opens the light box at a photo, given its place.
  onOpen: PropTypes.func,
};

export default PhotoViews;
