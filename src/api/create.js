import axios from 'axios';
import utils from '../utils';
import { toRequest } from '../utils/moderation';

const { constructFormData } = utils.api;

const browse = (namespace) => {
  return (params) => {
    return axios.get(`/${namespace}/`, {
      params: {
        q: params.keywordFilter,
        ...params,
      },
    });
  };
};

// A media list is always one profile's: GET /notes/<owner id>/. The owner is
// part of the path, not a filter, because the server has no list of every
// post of a type and refuses a request without one.
const browseOwned = (namespace) => {
  return ({ oid, ...params }) => {
    return axios.get(`/${namespace}/${oid}/`, { params });
  };
};

const read = (namespace) => {
  return (id) => {
    return axios.get(`/${namespace}/${id}`);
  };
};

// A post's words, as a form. A photo post's pictures, when what they show
// or their focal points changed, go with them as `files`, which only JSON
// carries (photo-service's PATCH /photos/{id}).
const edit = (namespace) => {
  return (node) => {
    const { pictures, recordings, ...rest } = node;
    if (Array.isArray(pictures)) {
      return axios.patch(`/${namespace}/${node.id}`, { ...rest, files: pictures });
    }
    // An audio album's recordings' names, in order (roadmap row 205).
    if (Array.isArray(recordings)) {
      return axios.patch(`/${namespace}/${node.id}`, { ...rest, recordings });
    }
    return axios.patch(`/${namespace}/${node.id}`, constructFormData(rest));
  };
};

const editAccess = (namespace) => {
  return (node, owner = null) => {
    const path = (owner) ?
      `/${namespace}/${owner.id}/${node.id}/access` :
      `/${namespace}/${node.id}/access`;
    return axios.patch(path, constructFormData({
      access: node.access,
    }));
  };
};

const add = (namespace) => {
  return (node, owner = null) => {
    const path = (owner) ?
      `/${namespace}/${owner.id}/` :
      `/${namespace}/`;
    return axios.post(path, constructFormData(node));
  };
};

// `why` is an administrator's reason, when they delete what is not theirs
// (roadmap row 158): sent only when something was said.
const deleteItem = (namespace) => {
  return (node, why = null) => {
    const body = toRequest(why);
    if (Object.keys(body).length === 0) {
      return axios.delete(`/${namespace}/${node.id}`);
    }
    return axios.delete(`/${namespace}/${node.id}`, { data: body });
  };
};

// Undo a deletion, within the 30-day grace period.
//
// Groups only in practice. A deleted person cannot sign in, so they never reach
// their own settings — they are offered restore at the login screen instead,
// which is the only place they can be. A group has no login, so its
// administrators restore it from the group's settings page, which stays
// reachable while the group is merely marked deleted.
const restore = (namespace) => {
  return (node) => {
    return axios.post(`/${namespace}/${node.id}/restore`);
  };
};

const download = (namespace) => {
  return (id) => {
    return axios.get(`/${namespace}/${id}/download`, { responseType: 'blob' });
  };
};

// A draft, an article or a topic, published: a post from now, seen by
// `access` when it is given.
const publish = (namespace) => {
  return (node, access = '') => {
    return axios.post(`/${namespace}/${node.id}/publish`, access ? { access } : {});
  };
};

export { browseOwned };

export default (namespace) => {
  return {
    browse: browse(namespace),
    read: read(namespace),
    edit: edit(namespace),
    editAccess: editAccess(namespace),
    add: add(namespace),
    deleteItem: deleteItem(namespace),
    restore: restore(namespace),
    download: download(namespace),
    publish: publish(namespace),
  };
};
