import React from 'react';
import PropTypes from 'prop-types';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

import i18n from '../../../languages';
import useScopeCounts from './useScopeCounts';
import { Search as SEARCH } from '../../../constants';

const { SCOPE } = SEARCH;

// The scopes below All, each of which may find what the chosen one did not.
const NARROW = [SCOPE.POSTS, SCOPE.MEDIA, SCOPE.ACTORS, SCOPE.FEEDS];

// A search that found nothing among what was chosen says so, and offers the
// others that would have something, with how much. The counts are asked
// for here, once, and only then (useScopeCounts): a search that finds
// something needs none. Under All there is nothing to offer: All is the
// others together.
const NothingFound = ({
  term,
  scope,
  geo = {},
  onScope,
}) => {
  const counts = useScopeCounts(scope === SCOPE.ALL ? '' : term, geo);
  const offers = scope === SCOPE.ALL ? [] : NARROW.filter((other) => {
    return other !== scope && counts[other] > 0;
  });

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="body1" sx={{ overflowWrap: 'anywhere' }}>
          {i18n.t('search:nothingFound', { term })}
        </Typography>
      </CardContent>
      {offers.length > 0 &&
        <CardActions sx={{ flexWrap: 'wrap', gap: 1 }}>
          {offers.map((other) => {
            return (
              <Button
                fullWidth
                key={other}
                variant="outlined"
                onClick={() => {
                  onScope(other);
                }}
                sx={{ flex: '1 1 0' }}
              >
                {i18n.t('search:foundUnder', {
                  count: counts[other],
                  tab: i18n.t(`search:filterNodeTypes.${other}`),
                })}
              </Button>
            );
          })}
        </CardActions>}
    </Card>
  );
};

NothingFound.propTypes = {
  term: PropTypes.string.isRequired,
  scope: PropTypes.string.isRequired,
  // The distance, as GET /search/counts takes it.
  geo: PropTypes.objectOf(PropTypes.number),
  onScope: PropTypes.func.isRequired,
};

export default NothingFound;
