import axios from 'axios';
import utils from '../utils';

const { constructFormData } = utils.api;
const { getNamespace } = utils.node;

// By the tag's id, or, for a hashtag, by its name (`by=alias`, in Anahita
// Services after v1.17.2): its page asks for the hashtag and its posts at
// once (containers/hashtags/Read).
const browse = (node) => {
  return (params) => {
    const namespace = getNamespace(node);
    const { start, limit, sort } = params;
    const byName = !(node.id > 0) && Boolean(node.alias);

    return axios.get(`/${namespace}/${byName ? encodeURIComponent(node.alias) : node.id}/inbounds?`, {
      params: {
        start,
        limit,
        sort,
        by: byName ? 'alias' : undefined,
      },
    });
  };
};

const add = (nodeB) => {
  return (nodeA) => {
    const namespace = getNamespace(nodeA);
    return axios.post(`/${namespace}/${nodeA.id}/inbounds`, constructFormData({
      source_id: nodeB.id,
    }));
  };
};

const deleteItem = (nodeB) => {
  return (nodeA) => {
    const namespace = getNamespace(nodeA);
    return axios.delete(`/${namespace}/${nodeA.id}/inbounds/${nodeB.id}`);
  };
};

export default (node) => {
  return {
    browse: browse(node),
    add: add(node),
    deleteItem: deleteItem(node),
  };
};
