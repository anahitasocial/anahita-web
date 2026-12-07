import React, { useContext } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import useMediaQuery from '@mui/material/useMediaQuery';

import MediumType from '../../proptypes/Medium';
import PageColumn from '../../components/PageColumn';
import { useStickyColumn } from '../../components/SideTabs';
import InPostDialog from '../../routes/postDialogContext';
import CitedByTab from '../media/Read/CitedByTab';
import utils from '../../utils';

// A collection on its own page, laid out as a profile is (the user,
// 2026-12-07): the collection across the whole page, and under it, by the
// viewer's choice (useFeedView, COLLECTIONS), either its details beside its
// posts, or its posts alone, an album's pictures in four columns and a
// collection's cards in three (a column fewer on a screen not so wide).
//
// Beside, its details are half the page, in view as the posts scroll: its
// Locations and Cited by, each only when it has something, then its replies,
// last, as they grow the most, with room to be read. Its posts are the other
// half: an album's pictures in two columns, a collection's cards in one
// (the user, 2026-12-07). On a narrow screen everything is one column: the
// collection, its details, its posts, its replies; an album's pictures
// there are a grid of squares (the user, 2026-12-07).
const CollectionLayout = ({
  medium,
  post,
  items,
  view,
  replies = null,
  locations = null,
}) => {
  const inDialog = useContext(InPostDialog);
  const isLarge = useMediaQuery((theme) => { return theme.breakpoints.up('lg'); });
  const isWide = useMediaQuery((theme) => { return theme.breakpoints.up('md'); }) && !inDialog;
  const beside = isWide && view.sideTabs;
  const [detailsRef, detailsTop] = useStickyColumn(beside, 80);
  // The posts alone, across the page: an album's pictures in four
  // columns, a collection's cards in three (the user, 2026-12-07).
  const isAlbum = utils.node.getNamespace(medium) === 'albums';
  const alone = isAlbum ? 4 : 3;
  // Beside its details, half and half, so its replies have room: an
  // album's pictures in two columns, a collection's cards in one.
  const besideColumns = isAlbum ? 2 : 1;

  const details = [
    // Keyed, not boxed: the card draws nothing until it has a location.
    locations && React.cloneElement(locations, { key: 'locations' }),
    <CitedByTab key="cited-by" medium={medium} titled />,
  ];

  if (!isWide) {
    return (
      <PageColumn wide>
        <Stack spacing={{ xs: 0, sm: 2 }} useFlexGap>
          {post}
          {details}
          {React.cloneElement(items, { columns: 1, square: true })}
          {replies}
        </Stack>
      </PageColumn>
    );
  }

  if (!beside) {
    return (
      <PageColumn wide>
        <Stack spacing={2} useFlexGap>
          {post}
          {React.cloneElement(items, {
            columns: isLarge ? alone : alone - 1,
            // An album's pictures in squares, if that is the choice.
            square: isAlbum && view.grid,
          })}
        </Stack>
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
          <Stack
            ref={detailsRef}
            spacing={2}
            useFlexGap
            sx={{ position: 'sticky', top: detailsTop, minWidth: 0 }}
          >
            {details}
            {replies}
          </Stack>
          <Box sx={{ minWidth: 0 }}>
            {React.cloneElement(items, { columns: besideColumns })}
          </Box>
        </Box>
      </Stack>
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
    grid: PropTypes.bool,
  }).isRequired,
  replies: PropTypes.node,
  locations: PropTypes.element,
};

export default CollectionLayout;
