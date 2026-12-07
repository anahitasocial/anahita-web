import React, { useState } from 'react';

import AddLocationIcon from '@mui/icons-material/AddLocationAltOutlined';

import permissions from '../../permissions/node';
import LocationsAdd from './Add';
import useLocations, { announceChanged } from './useLocations';

// "Add location" in a profile's or a post's menu, for whoever may tie it to a
// place: the dialog that searches for one, and adds one where the server
// lets the viewer. The Locations card shows only once there is one.
const useAddLocation = (viewer, node) => {
  const [isOpen, setIsOpen] = useState(false);
  // Mounted once first opened, not for every card in a list.
  const [wasOpened, setWasOpened] = useState(false);
  const canAdd = Boolean(node && node.id) && permissions.canAdd(viewer, node);
  // Those it has already, ticked in the dialog: read when it opens.
  const locations = useLocations(node, canAdd && isOpen);

  return {
    canAdd,
    icon: <AddLocationIcon fontSize="small" />,
    open: () => {
      setWasOpened(true);
      setIsOpen(true);
    },
    dialog: canAdd && wasOpened ? (
      <LocationsAdd
        node={node}
        isOpen={isOpen}
        handleClose={() => {
          setIsOpen(false);
        }}
        selectedLocations={locations || []}
        onChange={() => {
          announceChanged(node.id);
        }}
      />
    ) : null,
  };
};

export default useAddLocation;
