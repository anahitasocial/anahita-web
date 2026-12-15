import React from 'react';
import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import ListItemButton from '@mui/material/ListItemButton';

import LocationIcon from '@mui/icons-material/LocationOn';

import utils from '../../../utils';
import LocationType from '../../../proptypes/Location';

const { getAddress } = utils.node;

const ONE_LINE = {
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

const LocationsListItem = ({
  location,
  actions = null,
  detail = null,
  divider = true,
}) => {
  return (
    <ListItem
      key={`locations-list-item-${location.id}`}
      divider={divider}
      disablePadding
      secondaryAction={actions}
    >
      <ListItemButton
        component={RouterLink}
        to={`/locations/${location.id}-${location.alias}/`}
      >
        <ListItemAvatar>
          <Avatar>
            <LocationIcon />
          </Avatar>
        </ListItemAvatar>
        {/* One line each, cut short, so that every row is as tall as the
            next (the user, 2026-12-07); the whole address is on the location's
            page, not in a tooltip of the browser's, which covered the card
            and reached nobody on a touch screen or with a screen reader
            (the user, 2026-12-14). */}
        <ListItemText
          primary={location.name}
          secondary={detail ?
            <>
              <Box component="span" sx={ONE_LINE}>
                {getAddress(location)}
              </Box>
              <Box component="span" sx={ONE_LINE}>
                {detail}
              </Box>
            </> :
            // An empty line where there is no address, so that a row is as
            // tall without one.
            (getAddress(location) || '\u00a0')}
          slotProps={{
            primary: { noWrap: true },
            secondary: { noWrap: !detail },
          }}
        />
      </ListItemButton>
    </ListItem>
  );
};

LocationsListItem.propTypes = {
  location: LocationType.isRequired,
  // A line under it; not under the last in a card, where the card's own
  // edge, or what follows, is the line.
  divider: PropTypes.bool,
  actions: PropTypes.node,
  // A line under the address, such as how many profiles used it lately.
  // Words go here, not in actions, whose room is an icon's.
  detail: PropTypes.node,
};

export default LocationsListItem;
