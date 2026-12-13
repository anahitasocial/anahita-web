import axios from 'axios';

// A person's word filters (anahita-services row 211, docs/word-filters.md),
// theirs alone: read, added, changed and taken away, and posts put in one
// or taken out of it.
const browse = (personId) => {
  return axios.get(`/people/${personId}/word-filters`);
};

const add = (personId, filter) => {
  return axios.post(`/people/${personId}/word-filters`, filter);
};

// Only what is given changes.
const edit = (personId, filterId, filter) => {
  return axios.patch(`/people/${personId}/word-filters/${filterId}`, filter);
};

const deleteItem = (personId, filterId) => {
  return axios.delete(`/people/${personId}/word-filters/${filterId}`);
};

const addPost = (personId, filterId, postId) => {
  return axios.post(`/people/${personId}/word-filters/${filterId}/posts`, { postId });
};

const deletePost = (personId, filterId, postId) => {
  return axios.delete(`/people/${personId}/word-filters/${filterId}/posts/${postId}`);
};

export default {
  browse,
  add,
  edit,
  deleteItem,
  addPost,
  deletePost,
};
