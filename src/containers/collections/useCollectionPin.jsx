import React, { useState } from 'react';
import { useDispatch } from 'react-redux';

import PinIcon from '@mui/icons-material/PushPinOutlined';
import UnpinIcon from '@mui/icons-material/PushPin';

import actions from '../../actions';
import i18n from '../../languages';
import utils from '../../utils';
import collectionKinds from '../../utils/collectionKinds';
import usePins, { setPins } from './usePins';

// Whether the viewer may pin a collection, of any kind, in its profile's
// tab of that kind (Collections, Albums):
// whoever runs the profile, as the server says with the profile's one
// pinned post (authorized.pin).
export const canPinCollection = (collection) => {
  return Boolean(collection && collection.owner && collection.owner.id) &&
    collectionKinds.isKind(utils.node.getNamespace(collection)) &&
    Boolean(collection.authorized && collection.authorized.pin);
};

// The ids once a collection is pinned, at the end, or unpinned.
export const toggled = (ids, id) => {
  return ids.includes(id) ?
    ids.filter((each) => { return each !== id; }) :
    [...ids, id];
};

// Why the server refused, in words.
export const failureOf = (error, ns = 'collections') => {
  const data = error && error.response && error.response.data;
  return data && data.error === 'too_many_pins' ?
    `${ns}:pin.tooMany` :
    `${ns}:pin.failed`;
};

// "Pin to Collections" and "Unpin from Collections", for a collection's
// menu: first in its profile's Collections tab, up to six, in the order
// pinned. Apart from "Pin to profile", the profile's one pinned post.
const useCollectionPin = (viewer, collection) => {
  const dispatch = useDispatch();
  const [waiting, setWaiting] = useState(false);
  const may = Boolean(viewer && viewer.id) && canPinCollection(collection);
  const ns = utils.node.getNamespace(collection);
  const ownerId = may ? collection.owner.id : null;
  const list = usePins(ns, ownerId, may);
  const ids = (list || []).map((each) => { return each.id; });
  const pinned = ids.includes(collection.id);

  const toggle = () => {
    setWaiting(true);
    setPins(ns, ownerId, toggled(ids, collection.id)).then(() => {
      dispatch(actions.app.alert.success(i18n.t(pinned ?
        `${ns}:pin.unpinned` :
        `${ns}:pin.pinned`)));
    }).catch((error) => {
      dispatch(actions.app.alert.error(i18n.t(failureOf(error, ns))));
    }).finally(() => {
      setWaiting(false);
    });
  };

  return {
    // Offered once it is known whether it is pinned.
    canPin: may && list !== null,
    pinned,
    waiting,
    toggle,
    label: i18n.t(pinned ? `${ns}:pin.unpin` : `${ns}:pin.pin`),
    icon: pinned ? <UnpinIcon fontSize="small" /> : <PinIcon fontSize="small" />,
  };
};

export default useCollectionPin;
