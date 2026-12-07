// Said on the window when a collection's posts have changed here, such as
// their order: whatever shows them reads them again. { detail: { id } }.
export const ITEMS_CHANGED = 'anahita:collection-items-changed';

export const announceItemsChanged = (id) => {
  window.dispatchEvent(new CustomEvent(ITEMS_CHANGED, { detail: { id } }));
};
