// Said on the window when a collection's posts have changed here, such as
// their order: whatever shows them reads them again. { detail: { id } }.
export const ITEMS_CHANGED = 'anahita:collection-items-changed';

export const announceItemsChanged = (id) => {
  window.dispatchEvent(new CustomEvent(ITEMS_CHANGED, { detail: { id } }));
};

// Said when a collection's posts have been read again here: how many the
// viewer may see, for the count beside its date. { detail: { id, count } }.
export const ITEMS_COUNTED = 'anahita:collection-items-counted';

export const announceItemsCounted = (id, count) => {
  window.dispatchEvent(new CustomEvent(ITEMS_COUNTED, { detail: { id, count } }));
};
