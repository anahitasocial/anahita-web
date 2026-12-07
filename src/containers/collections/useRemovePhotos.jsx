import React, { useState } from 'react';

import RemoveIcon from '@mui/icons-material/HideImageOutlined';

import utils from '../../utils';
import { canArrange } from './useArrange';
import RemovePhotosDialog from './RemovePhotosDialog';

// "Remove photos", for an album's menu, after Arrange: many taken out at
// once, by whoever may arrange it. The dialog sits beside the menu, not in
// it.
const useRemovePhotos = (viewer, album) => {
  const [isOpen, setIsOpen] = useState(false);
  const canOpen = canArrange(viewer, album) && utils.node.getNamespace(album) === 'albums';

  return {
    canRemovePhotos: canOpen,
    icon: <RemoveIcon fontSize="small" />,
    open: () => { setIsOpen(true); },
    dialog: isOpen && canOpen ?
      <RemovePhotosDialog album={album} onClose={() => { setIsOpen(false); }} /> :
      null,
  };
};

export default useRemovePhotos;
