import React from 'react';
import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';

import Box from '@mui/material/Box';

import focal from '../utils/focal';
import photoFiles from '../utils/photoFiles';
import utils from '../utils';

// How many pictures the grid shows of those there are: nine at most, in
// rows of three (the user, 2026-12-13), never a row half full.
export const picturesShown = (count) => {
  if (count >= 9) return 9;
  if (count >= 3) return Math.floor(count / 3) * 3;
  return count;
};

// Photo posts as squares, by their first image, three a row, each opening
// its post: related photos under a photo, and a profile's photos in its
// Photos card's Grid (the user, 2026-12-13).
const PictureGrid = ({ posts }) => {
  const shown = posts.slice(0, picturesShown(posts.length));
  const columns = Math.min(3, shown.length);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gap: 1,
        px: 2,
        pb: 2,
      }}
    >
      {shown.map((post) => {
        const file = photoFiles.filesOf(post)[0];
        return (
          <Box
            key={`picture-${post.id}`}
            component={RouterLink}
            to={utils.node.getURL(post)}
            sx={{
              display: 'block', borderRadius: 1, overflow: 'hidden', lineHeight: 0,
            }}
          >
            <Box
              component="img"
              src={photoFiles.urlOf(file, 'medium')}
              alt={photoFiles.altOf(post)}
              loading="lazy"
              sx={{
                width: '100%',
                aspectRatio: '1',
                objectFit: 'cover',
                objectPosition: focal.position(focal.pointOf(file && file.urls)),
              }}
            />
          </Box>
        );
      })}
    </Box>
  );
};

PictureGrid.propTypes = {
  posts: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default PictureGrid;
