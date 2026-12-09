import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import List from '@mui/material/List';

import LocationsIcon from '@mui/icons-material/LocationOnOutlined';
import utils from '../../../utils';
import i18n from '../../../languages';
import permissions from '../../../permissions/node';
import NodeType from '../../../proptypes/Node';
import PersonType from '../../../proptypes/Person';

import { AnahitaMap } from '../../../components/Maps';
import ListItem from '../Browse/ListItem';
import ControlDelete from '../../controls/tags/location/Delete';
import useLocations, { announceChanged } from '../useLocations';
import GadgetHeader from '../../../components/GadgetHeader';

// The map's shape: wider than tall, by the golden ratio, whatever the
// width of the column it is in (the user, 2026-12-07: square was too tall).
const MAP_RATIO = '1.618 / 1';

// The locations a profile or a post is tied to, on a map and in a list. It
// is drawn only when there is one: adding one is "Add location" in the
// profile's or the post's menu (useAddLocation), which tells this card to
// read its list again (the user, 2026-12-06).
const LocationsGadget = ({
  node,
  viewer,
  cardProps = {},
  locations: given = undefined,
  titled = true,
}) => {
  // Read here, unless the page has read them already to know whether to
  // keep room for the card.
  const read = useLocations(node, given === undefined);
  const locations = given === undefined ? read : given;

  if (!locations || locations.length === 0) {
    return null;
  }

  const canAdd = permissions.canAdd(viewer, node);
  // Nobody here edits a profile from another server, but whoever may tie it
  // to a place may untie it again.
  const canDelete = permissions.canEdit(viewer, node) ||
    (utils.federation.isRemote(node) && canAdd);

  return (
    <Card {...cardProps}>
      {/* Its title, unless it is a tab's, named already (a collection's
          on a mobile). */}
      {titled &&
      <GadgetHeader icon={LocationsIcon} title={i18n.t('locations:cTitle')} />}
      <Box sx={{ aspectRatio: MAP_RATIO }}>
        <AnahitaMap
          locations={locations}
          height="100%"
        />
      </Box>
      <List disablePadding>
        {locations.map((location, index) => {
          return (
            <ListItem
              key={`location-graph-list-item-${location.id}`}
              location={location}
              divider={index < locations.length - 1}
              actions={canDelete &&
                <ControlDelete
                  tag={location}
                  node={node}
                  callback={() => {
                    announceChanged(node.id);
                  }}
                />}
            />
          );
        })}
      </List>
    </Card>
  );
};

LocationsGadget.propTypes = {
  node: NodeType.isRequired,
  viewer: PersonType.isRequired,
  cardProps: PropTypes.objectOf(PropTypes.any),
  // The locations, when the page has read them (useLocations).
  locations: PropTypes.arrayOf(PropTypes.object),
  titled: PropTypes.bool,
};

export default LocationsGadget;
