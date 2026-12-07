import axios from 'axios';

// What only a collection has (anahita-services docs/collections.md): the
// posts in it, in its order, as the viewer may see them. A collection holds
// at most 100, so one page is all of it.
const browseItems = (id) => {
  return axios.get(`/collections/${id}/items`, { params: { limit: 100 } });
};

export default {
  browseItems,
};
