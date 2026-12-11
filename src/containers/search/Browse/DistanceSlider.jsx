import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';
import Typography from '@mui/material/Typography';

import AllInclusiveIcon from '@mui/icons-material/AllInclusive';

import i18n from '../../../languages';
import searchAddress from '../../../utils/searchAddress';

const marks = [25, 50, 75, 100].map((radius) => {
  return { value: radius, label: i18n.t('search:km', { radius }) };
}).concat([{ value: searchAddress.ANYWHERE, label: <AllInclusiveIcon fontSize="small" /> }]);

const said = (value) => {
  return value === searchAddress.ANYWHERE ?
    i18n.t('search:anywhere') :
    i18n.t('search:within', { radius: value });
};

// How far from the searcher a search looks: 25 to 100 km, or anywhere. In
// the search options dialog, its marks named under it; in the bar on a
// desktop, compact, the distance chosen said beside its label instead.
const DistanceSlider = ({
  id,
  value,
  onChange,
  onChangeCommitted = undefined,
  compact = false,
}) => {
  const labelId = `${id}-label`;
  return (
    <Box sx={compact ? { width: 200, flexShrink: 0, px: 1 } : { mt: 2 }}>
      <Typography
        id={labelId}
        variant="caption"
        color="textSecondary"
        component="div"
        sx={compact ? { lineHeight: 1 } : undefined}
      >
        {compact ?
          `${i18n.t('search:distanceLabel')} · ${value === searchAddress.ANYWHERE ? i18n.t('search:anywhere') : i18n.t('search:km', { radius: value })}` :
          i18n.t('search:distanceLabel')}
      </Typography>
      {/* Padded so that the marks at the slider's ends are not cut off. */}
      <Box sx={compact ? undefined : { px: 2 }}>
        <Slider
          value={value}
          getAriaValueText={said}
          onChange={(event, next) => {
            onChange(next);
          }}
          onChangeCommitted={onChangeCommitted && ((event, next) => {
            onChangeCommitted(next);
          })}
          aria-labelledby={labelId}
          min={25}
          max={searchAddress.ANYWHERE}
          step={25}
          marks={compact ? true : marks}
          size="small"
          sx={compact ? { py: 1 } : undefined}
        />
      </Box>
    </Box>
  );
};

DistanceSlider.propTypes = {
  id: PropTypes.string.isRequired,
  // In km, or searchAddress.ANYWHERE.
  value: PropTypes.number.isRequired,
  // As it moves.
  onChange: PropTypes.func.isRequired,
  // When it is let go: the bar searches then, not at every step.
  onChangeCommitted: PropTypes.func,
  // In the bar.
  compact: PropTypes.bool,
};

export default DistanceSlider;
