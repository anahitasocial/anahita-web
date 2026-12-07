import React, { useState } from 'react';
import { useSelector } from 'react-redux';

import offers from '../../utils/offers';
import utils from '../../utils';

import AddToCollectionDialog from './AddToCollectionDialog';

const COLLECTION_TYPE = 'node.medium.anthology-service.collection.v1';

// Whether a post may be put in a collection by this viewer: somebody signed
// in, a post that is not a reply nor a collection itself (the server's own
// rule), on a server that has collections.
export const canCollect = (viewer, post, metadata) => {
  return Boolean(viewer && viewer.id) &&
    Boolean(post && post.id && post.type) &&
    utils.node.isMedium(post) &&
    post.type !== COLLECTION_TYPE &&
    !post.rootId &&
    offers.post(metadata, 'collection');
};

// "Add to collection", for a post's menu, as useReport is: the dialog sits
// beside the menu, not in it, as choosing the item closes the menu.
//
//   const collect = useAddToCollection(viewer, post);
//   {collect.canAdd && <MenuItem onClick={() => { close(); collect.open(); }}>…}
//   {collect.dialog}
const useAddToCollection = (viewer, post) => {
  const [isOpen, setIsOpen] = useState(false);
  const metadata = useSelector((state) => {
    return state.app.nodeInfo && state.app.nodeInfo.metadata;
  });

  const canAdd = canCollect(viewer, post, metadata);

  return {
    canAdd,
    open: () => { setIsOpen(true); },
    dialog: isOpen && canAdd ?
      <AddToCollectionDialog post={post} onClose={() => { setIsOpen(false); }} /> :
      null,
  };
};

export default useAddToCollection;
