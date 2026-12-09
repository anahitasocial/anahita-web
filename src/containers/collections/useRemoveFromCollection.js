import { useContext, useState } from 'react';
import { useDispatch } from 'react-redux';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import permissions from '../../permissions/medium';
import utils from '../../utils';
import InCollection from './inCollection';
import { announceItemsChanged } from './itemsChanged';

// Whether the viewer put a post in a collection, as the server says
// (added_by, decision 60): sent only when it was somebody other than the
// profile or whoever made the collection, who may change it anyway.
export const putIn = (viewer, post) => {
  return Boolean(viewer && viewer.id && post && post.addedBy && post.addedBy.id === viewer.id);
};

// Whether the viewer may take a post out of a collection: whoever may
// change the collection, whoever put it in, or whoever wrote the post (the
// server's own rule).
export const canRemove = (viewer, collection, post) => {
  if (!viewer || !viewer.id || !collection || !post || !post.id) {
    return false;
  }
  const author = post.author && post.author.id;
  return permissions.canEdit(viewer, collection) || putIn(viewer, post) || author === viewer.id;
};

// "Remove", for a post's menu on its collection's page
// (InCollection): asked first, saying that the post is not deleted (the
// user, 2026-12-07); then out, and the page reads its posts again.
const useRemoveFromCollection = (viewer, post) => {
  const collection = useContext(InCollection);
  const dispatch = useDispatch();
  const [waiting, setWaiting] = useState(false);
  const ns = collection ? utils.node.getNamespace(collection) : 'collections';

  const remove = () => {
    setWaiting(true);
    apis[ns].deleteItemFrom(collection.id, post.id).then(() => {
      announceItemsChanged(collection.id);
      dispatch(actions.app.alert.success(i18n.t(`${ns}:remove.removed`)));
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${ns}:remove.failed`)));
    }).finally(() => {
      setWaiting(false);
    });
  };

  return {
    canRemove: canRemove(viewer, collection, post),
    waiting,
    remove,
    label: i18n.t(`${ns}:remove.menu`),
    confirmTitle: i18n.t(`${ns}:remove.title`),
    confirmMessage: i18n.t(`${ns}:remove.message`),
    confirmLabel: i18n.t(`${ns}:remove.confirm`),
  };
};

export default useRemoveFromCollection;
