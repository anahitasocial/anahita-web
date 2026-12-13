// Said on the window when a node has been deleted here, for what keeps its
// own copy of it outside the store, such as a profile's drafts and pinned
// collections: they drop it, so its card goes at once.
// { detail: { namespace, id } }.
export const NODE_DELETED = 'anahita:node-deleted';

export const announceNodeDeleted = (namespace, id) => {
  window.dispatchEvent(new CustomEvent(NODE_DELETED, { detail: { namespace, id } }));
};
