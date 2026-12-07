import axios from 'axios';

// What only a collection has (anahita-services docs/collections.md): the
// posts in it, in its order, as the viewer may see them. A collection holds
// at most 100, so one page is all of it.
const browseItems = (id) => {
  return axios.get(`/collections/${id}/items`, { params: { limit: 100 } });
};

// A post put at the end of a collection, or taken out of it.
const putItem = (id, postId) => {
  return axios.put(`/collections/${id}/items/${postId}`);
};

const deleteItemFrom = (id, postId) => {
  return axios.delete(`/collections/${id}/items/${postId}`);
};

// Every post it holds, each once, in a new order; order_mismatch when the
// ids are not exactly the posts it holds.
const editOrder = (id, order) => {
  return axios.patch(`/collections/${id}/items`, { order });
};

// Which of a profile's collections hold a post, of those the viewer may
// see: the viewer's own unless ownerId names another. { data: [ids] }.
const holders = (postId, ownerId = null) => {
  return axios.get(`/collections/for/${postId}`, { params: ownerId ? { owner_id: ownerId } : {} });
};

export default {
  browseItems,
  putItem,
  deleteItemFrom,
  editOrder,
  holders,
};
