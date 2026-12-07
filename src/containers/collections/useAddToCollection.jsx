import React, { useState } from 'react';
import { useSelector } from 'react-redux';

import AddPhotoIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import CollectIcon from '@mui/icons-material/LibraryAddOutlined';

import i18n from '../../languages';
import collectionKinds from '../../utils/collectionKinds';
import offers from '../../utils/offers';
import utils from '../../utils';

import AddToCollectionDialog from './AddToCollectionDialog';

// The icon of each kind's "Add to" in a post's menu.
const ICONS = {
  collections: CollectIcon,
  albums: AddPhotoIcon,
};

// Whether a post may be put in a collection of a kind by this viewer:
// somebody signed in, a post the kind may hold that is not a reply nor a
// collection itself (the server's own rule), on a server that offers the
// kind.
export const canCollect = (viewer, post, metadata, name = 'collection') => {
  const kind = collectionKinds.KINDS.find((each) => { return each.name === name; });
  return Boolean(viewer && viewer.id) &&
    Boolean(post && post.id && post.type) &&
    utils.node.isMedium(post) &&
    collectionKinds.mayHold(kind, post, utils.node.getNamespace(post)) &&
    offers.post(metadata, name);
};

// "Add to collection" or "Add to album", for a post's menu, as useReport
// is: the dialog sits beside the menu, not in it, as choosing the item
// closes the menu.
//
//   const collect = useAddToCollection(viewer, post, 'album');
//   {collect.canAdd && <MenuItem onClick={() => { close(); collect.open(); }}>…}
//   {collect.dialog}
const useAddToCollection = (viewer, post, name = 'collection') => {
  const [isOpen, setIsOpen] = useState(false);
  const metadata = useSelector((state) => {
    return state.app.nodeInfo && state.app.nodeInfo.metadata;
  });

  const kind = collectionKinds.KINDS.find((each) => { return each.name === name; });
  const canAdd = canCollect(viewer, post, metadata, name);
  const Icon = ICONS[kind.namespace];

  return {
    canAdd,
    label: i18n.t(`${kind.namespace}:add.menu`),
    icon: <Icon fontSize="small" />,
    open: () => { setIsOpen(true); },
    dialog: isOpen && canAdd ?
      <AddToCollectionDialog
        post={post}
        ns={kind.namespace}
        onClose={() => { setIsOpen(false); }}
      /> :
      null,
  };
};

export default useAddToCollection;
