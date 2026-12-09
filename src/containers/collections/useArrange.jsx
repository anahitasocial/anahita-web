import React, { useState } from 'react';

import ArrangeIcon from '@mui/icons-material/LowPriority';

import permissions from '../../permissions/medium';
import utils from '../../utils';
import collectionKinds from '../../utils/collectionKinds';
import ArrangeDialog from './ArrangeDialog';

// Whether the viewer may put a collection's posts in a new order: whoever
// may change it, on a collection made here. Never a timeline's, whose
// dates keep its order: each is changed from the ⋮ on its card
// (TimelineItemMenu).
export const canArrange = (viewer, collection) => {
  return Boolean(viewer && viewer.id && collection && collection.id) &&
    collectionKinds.isKind(utils.node.getNamespace(collection)) &&
    !collectionKinds.of(collection)?.dated &&
    !utils.federation.isRemote(collection) &&
    permissions.canEdit(viewer, collection);
};

// "Arrange", for a collection's menu, as useAddToCollection is: the dialog
// sits beside the menu, not in it.
const useArrange = (viewer, collection) => {
  const [isOpen, setIsOpen] = useState(false);
  const canOpen = canArrange(viewer, collection);

  return {
    canArrange: canOpen,
    icon: <ArrangeIcon fontSize="small" />,
    open: () => { setIsOpen(true); },
    dialog: isOpen && canOpen ?
      <ArrangeDialog collection={collection} onClose={() => { setIsOpen(false); }} /> :
      null,
  };
};

export default useArrange;
