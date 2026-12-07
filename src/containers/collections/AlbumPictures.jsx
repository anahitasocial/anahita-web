import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import ImageList from '@mui/material/ImageList';
import ImageListItem from '@mui/material/ImageListItem';
import SeveralIcon from '@mui/icons-material/PhotoLibraryOutlined';

import i18n from '../../languages';
import photoFiles from '../../utils/photoFiles';
import utils from '../../utils';

// The first picture of a post, its address, how it is described and its
// shape, so that the list keeps its place as the pictures come in.
export const pictureOf = (post) => {
  const first = photoFiles.filesOf(post)[0];
  const src = photoFiles.urlOf(first, 'medium') || utils.node.getPortraitURL(post, 'medium');
  const ratio = first && first.width && first.height ? first.width / first.height : null;
  return { src, alt: photoFiles.altOf(post, 0), ratio };
};

// An album's photos (roadmap row 66), in its order, as a masonry image list:
// each picture whole, in its own shape. A post of several photos shows its
// first, marked with how many; each opens the light box, which steps
// through the whole album.
const AlbumPictures = ({
  items, columns = 3, label = '', onView,
}) => {
  return (
    <ImageList
      variant="masonry"
      cols={columns}
      gap={8}
      aria-label={label || undefined}
      sx={{ m: 0 }}
    >
      {items.map((post) => {
        const { src, alt, ratio } = pictureOf(post);
        const count = photoFiles.countOf(post);
        if (!src) {
          return null;
        }
        return (
          <ImageListItem key={`album-photo-${post.id}`}>
            <ButtonBase
              onClick={() => { onView(post.id); }}
              aria-label={[
                alt || i18n.t('albums:items.photo'),
                count > 1 ? i18n.t('albums:items.more', { count }) : '',
              ].filter(Boolean).join(', ')}
              sx={{
                display: 'block',
                width: '100%',
                borderRadius: 1,
                overflow: 'hidden',
                '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
              }}
            >
              <Box
                component="img"
                src={src}
                alt=""
                loading="lazy"
                sx={{
                  display: 'block',
                  width: '100%',
                  height: 'auto',
                  aspectRatio: ratio ? `${ratio}` : undefined,
                  objectFit: 'cover',
                }}
              />
              {count > 1 &&
                <Box
                  aria-hidden
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    px: 1,
                    borderRadius: 2,
                    bgcolor: 'rgba(0, 0, 0, 0.56)',
                    color: 'common.white',
                    typography: 'caption',
                  }}
                >
                  <SeveralIcon sx={{ fontSize: 16 }} />
                  {count}
                </Box>}
            </ButtonBase>
          </ImageListItem>
        );
      })}
    </ImageList>
  );
};

AlbumPictures.propTypes = {
  items: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.number.isRequired,
  })).isRequired,
  columns: PropTypes.number,
  // What the list is called to somebody who cannot see it: the album's title.
  label: PropTypes.string,
  // Opens the light box at a post.
  onView: PropTypes.func.isRequired,
};

export default AlbumPictures;
