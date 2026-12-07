import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import ImageList from '@mui/material/ImageList';
import ImageListItem from '@mui/material/ImageListItem';
import ImageListItemBar from '@mui/material/ImageListItemBar';

import i18n from '../../languages';
import photoFiles from '../../utils/photoFiles';
import plainText from '../../utils/plainText';
import utils from '../../utils';

// One picture of a post, its address, how it is described and its shape,
// so that the list keeps its place as the pictures come in.
export const pictureOf = (post, index = 0) => {
  const file = photoFiles.filesOf(post)[index];
  const src = photoFiles.urlOf(file, 'medium') ||
    (index === 0 ? utils.node.getPortraitURL(post, 'medium') : '');
  const ratio = file && file.width && file.height ? file.width / file.height : null;
  return { src, alt: photoFiles.altOf(post, index), ratio };
};

// Every picture of the posts, in order, a post's own together: a post of
// four photos is four tiles. Its title and the opening of its words go on
// its first alone, not said again on the rest.
export const tilesOf = (posts) => {
  return (posts || []).flatMap((post) => {
    const count = Math.max(photoFiles.countOf(post), 1);
    return Array.from({ length: count }, (unused, file) => {
      return {
        key: `${post.id}-${file}`,
        post,
        file,
        ...pictureOf(post, file),
        title: file === 0 ? (post.title || '') : '',
        subtitle: file === 0 ? plainText(post.content) : '',
      };
    }).filter((tile) => { return tile.src; });
  });
};

// How many pictures the posts hold: what an album counts.
export const picturesIn = (posts) => {
  return (posts || []).reduce((sum, post) => {
    return sum + Math.max(photoFiles.countOf(post), 1);
  }, 0);
};

// The space between pictures: the layout's own between cards.
const GUTTER = 16;

// An album's photos (roadmap row 66), in its order, as a masonry image list:
// each picture whole, in its own shape, one tile to a picture. A post's
// title and words, where it has them, are over the foot of its first
// (ImageListItemBar). Each opens the light box at that picture, which steps
// through the whole album.
const AlbumPictures = ({
  items, columns = 3, label = '', onView,
}) => {
  return (
    <ImageList
      variant="masonry"
      cols={columns}
      gap={GUTTER}
      aria-label={label || undefined}
      sx={{ m: 0 }}
    >
      {tilesOf(items).map((tile) => {
        const words = [tile.title, tile.subtitle].filter(Boolean);
        return (
          <ImageListItem key={`album-photo-${tile.key}`}>
            <ButtonBase
              onClick={() => { onView(tile.post.id, tile.file); }}
              aria-label={tile.alt || tile.title || i18n.t('albums:items.photo')}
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
                src={tile.src}
                alt=""
                loading="lazy"
                sx={{
                  display: 'block',
                  width: '100%',
                  height: 'auto',
                  aspectRatio: tile.ratio ? `${tile.ratio}` : undefined,
                  objectFit: 'cover',
                }}
              />
              {words.length > 0 &&
                <ImageListItemBar
                  title={words[0]}
                  subtitle={words[1]}
                  sx={{
                    textAlign: 'left',
                    '& .MuiImageListItemBar-title': { typography: 'subtitle2' },
                    '& .MuiImageListItemBar-subtitle': { typography: 'caption' },
                  }}
                />}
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
  // Opens the light box at a post, and at which of its pictures.
  onView: PropTypes.func.isRequired,
};

export default AlbumPictures;
