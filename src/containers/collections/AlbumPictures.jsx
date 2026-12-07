import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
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
const GUTTER = 2;

// The tiles dealt into columns in turn, the first to the first column, the
// second to the second, so that the album reads across each row, left to
// right, in its order (the user, 2026-12-07), as a collection's cards do.
export const columnsOf = (tiles, count) => {
  const columns = Array.from({ length: Math.max(count, 1) }, () => { return []; });
  tiles.forEach((tile, at) => {
    columns[at % columns.length].push({ ...tile, at });
  });
  return columns;
};

// A grid of squares of one size, by the viewer's choice, Grid (the user,
// 2026-12-07): as many across as a masonry, 16 pixels apart. On a narrow
// screen, where it is the only way (`columns` 1), three across on a mobile
// and four on a tablet, 8 pixels apart and 16 from the edges, so they do
// not meet the cards above them. Squares carry no words; the light box
// shows them.
const SquareGrid = ({
  tiles, columns = 1, label = '', onView,
}) => {
  const narrow = columns <= 1;
  const across = (count) => { return `repeat(${count}, minmax(0, 1fr))`; };
  return (
    <Box
      role="list"
      aria-label={label || undefined}
      sx={narrow ? {
        display: 'grid',
        gridTemplateColumns: { xs: across(3), sm: across(4) },
        gap: 1,
        p: { xs: 2, sm: 0 },
      } : {
        display: 'grid',
        gridTemplateColumns: across(columns),
        gap: GUTTER,
      }}
    >
      {tiles.map((tile) => {
        return (
          <ButtonBase
            key={`album-photo-${tile.key}`}
            role="listitem"
            onClick={() => { onView(tile.post.id, tile.file); }}
            aria-label={tile.alt || tile.title || i18n.t('albums:items.photo')}
            sx={{
              display: 'block',
              aspectRatio: '1',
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
                display: 'block', width: '100%', height: '100%', objectFit: 'cover',
              }}
            />
          </ButtonBase>
        );
      })}
    </Box>
  );
};

SquareGrid.propTypes = {
  tiles: PropTypes.arrayOf(PropTypes.shape({ key: PropTypes.string })).isRequired,
  columns: PropTypes.number,
  label: PropTypes.string,
  onView: PropTypes.func.isRequired,
};

// An album's photos (roadmap row 66), in its order, as a masonry: each
// picture whole, in its own shape, one tile to a picture, read across each
// row. A post's title and words, where it has them, are over the foot of
// its first (MUI's ImageListItemBar). Each opens the light box at that
// picture, which steps through the whole album. A screen reader is told
// each tile's place in the whole order, whatever column it is in.
const AlbumPictures = ({
  items, columns = 3, label = '', square = false, onView,
}) => {
  const tiles = tilesOf(items);
  if (square) {
    return <SquareGrid tiles={tiles} columns={columns} label={label} onView={onView} />;
  }
  return (
    <Box
      role="list"
      aria-label={label || undefined}
      sx={{ display: 'flex', alignItems: 'flex-start', gap: GUTTER }}
    >
      {columnsOf(tiles, columns).map((column, index) => {
        return (
          <Box
            // eslint-disable-next-line react/no-array-index-key
            key={`album-column-${index}`}
            role="presentation"
            sx={{
              flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: GUTTER,
            }}
          >
            {column.map((tile) => {
              const words = [tile.title, tile.subtitle].filter(Boolean);
              return (
                <Box
                  key={`album-photo-${tile.key}`}
                  role="listitem"
                  aria-posinset={tile.at + 1}
                  aria-setsize={tiles.length}
                  sx={{ position: 'relative' }}
                >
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
                </Box>
              );
            })}
          </Box>
        );
      })}
    </Box>
  );
};

AlbumPictures.propTypes = {
  items: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.number.isRequired,
  })).isRequired,
  columns: PropTypes.number,
  // A grid of squares in place of the masonry: Grid, or a narrow screen.
  square: PropTypes.bool,
  // What the list is called to somebody who cannot see it: the album's title.
  label: PropTypes.string,
  // Opens the light box at a post, and at which of its pictures.
  onView: PropTypes.func.isRequired,
};

export default AlbumPictures;
