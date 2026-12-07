import axios from 'axios';

// A new picture, cut around its middle until its focal point is set.
const add = (node, file) => {
  const { id } = node;
  const formData = new FormData();

  // Only append the file if it exists
  if (file) {
    formData.append('avatar', file);
  }

  const config = {
    headers: {
      'content-type': 'multipart/form-data',
    },
  };

  return axios.post(`/avatars/${id}/`, formData, config);
};

const deleteItem = (node) => {
  const { id } = node;
  return axios.delete(`/avatars/${id}/`);
};

// Moves where the picture is cut around: [x, y], each from -1 to 1
// (utils/focal). The picture stays as it is; each size comes back.
const editFocalPoint = (node, focalPoint) => {
  const { id } = node;
  return axios.patch(`/avatars/${id}/`, { focalPoint });
};

export default {
  add,
  deleteItem,
  editFocalPoint,
};
