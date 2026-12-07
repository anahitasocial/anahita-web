import { useEffect, useState } from 'react';

import { ITEMS_COUNTED } from './itemsChanged';

// How many posts a collection holds that the viewer may see, or pictures
// an album does: what the server said with it (item_count, photo_count),
// then what its page last read, so the count beside its date follows a
// post put in or taken out here.
const useItemCount = (collection) => {
  const id = collection && collection.id;
  // An album counts its pictures (photo_count), a post of four photos
  // four; a collection its posts.
  const given = collection ? (collection.photoCount ?? collection.itemCount) : null;
  const [counted, setCounted] = useState({ id: null, count: null });

  useEffect(() => {
    const onCounted = (event) => {
      if (event.detail && event.detail.id === id) {
        setCounted({ id, count: event.detail.count });
      }
    };
    window.addEventListener(ITEMS_COUNTED, onCounted);
    return () => { window.removeEventListener(ITEMS_COUNTED, onCounted); };
  }, [id]);

  return counted.id === id && counted.count !== null ? counted.count : given;
};

export default useItemCount;
