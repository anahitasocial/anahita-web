import axios from 'axios';

// What only a collection has (anahita-services docs/collections.md), for
// each of its kinds at its own address (/collections): the posts
// in it, in its order, as the viewer may see them. A collection holds at
// most 100, so one page is all of it.
const collections = (ns) => {
  // All its posts, up to 100, in one page; with each one's hashtags,
  // locations and mentions when `include` is 'tags', to narrow it by
  // (roadmap row 204).
  const browseItems = (id, { include } = {}) => {
    const params = { limit: 100 };
    if (include) {
      params.include = include;
    }
    return axios.get(`/${ns}/${id}/items`, { params });
  };

  // A post put at the end of a collection, or taken out of it. In a
  // timeline, `dated` gives its date and precision, its caption, or both;
  // what is left out stays as it is, and a post goes in at its own date.
  // An empty caption takes it away.
  const putItem = (id, postId, dated = null) => {
    if (!dated) {
      return axios.put(`/${ns}/${id}/items/${postId}`);
    }
    const body = {};
    if (dated.date) {
      body.date = dated.date;
      body.precision = dated.precision;
    }
    if (dated.caption !== undefined) {
      body.caption = dated.caption;
    }
    return axios.put(`/${ns}/${id}/items/${postId}`, body);
  };

  const deleteItemFrom = (id, postId) => {
    return axios.delete(`/${ns}/${id}/items/${postId}`);
  };

  // Every post it holds, each once, in a new order; order_mismatch when the
  // ids are not exactly the posts it holds.
  const editOrder = (id, order) => {
    return axios.patch(`/${ns}/${id}/items`, { order });
  };

  // The posts waiting to go in a collection (anahita-services decision
  // 60), the newest asked first, each with who asked (addedBy): every one,
  // to whoever may change it; their own, to anybody else.
  const browseRequests = (id) => {
    return axios.get(`/${ns}/${id}/requests`);
  };

  // A waiting post put in, as put in by whoever asked; or declined, or
  // withdrawn by whoever asked.
  const approveRequest = (id, postId) => {
    return axios.post(`/${ns}/${id}/requests/${postId}/approve`);
  };

  const deleteRequest = (id, postId) => {
    return axios.delete(`/${ns}/${id}/requests/${postId}`);
  };

  // Which of a profile's collections hold a post, of those the viewer may
  // see: the viewer's own unless ownerId names another. { data: [ids],
  // waiting: [ids] }, waiting where the viewer asked for it to go in.
  const holders = (postId, ownerId = null) => {
    return axios.get(`/${ns}/for/${postId}`, { params: ownerId ? { owner_id: ownerId } : {} });
  };

  // At most three of a profile's collections that suit a post, the best
  // first, none holding it already: the viewer's own unless ownerId names
  // another. { data: [ids] }, the best first.
  const suggested = (postId, ownerId = null) => {
    return axios.get(`/${ns}/suggested/${postId}`, { params: ownerId ? { owner_id: ownerId } : {} });
  };

  // A profile's pinned collections, first in its Collections tab, in its
  // order, as the viewer may see them; and the whole list set at once, which
  // pins, unpins and orders alike: too_many_pins past six.
  const pins = (ownerId) => {
    return axios.get(`/${ns}/${ownerId}/pins`);
  };

  const editPins = (ownerId, ids) => {
    return axios.put(`/${ns}/${ownerId}/pins`, { ids });
  };

  // How many posts an auto-generated timeline would gather (roadmap row
  // 203): `generate` is a custom feed's definition, a start and an end.
  // { count, tooMany }, counted up to 100.
  // On the profile ownerId: its own posts counted whoever may see them.
  const previewGenerate = (generate, ownerId = 0) => {
    return axios.post(`/${ns}/generate/preview`, ownerId ? { generate, ownerId } : { generate });
  };

  // A new timeline on a profile, auto-generated: as `add` makes one, but
  // sent as JSON, which the terms need. A draft, with its posts in it.
  const addGenerated = (fields, owner) => {
    return axios.post(`/${ns}/${owner.id}/`, fields);
  };

  // A recorded timeline (roadmap rows 206 and 220): what the server
  // allows, { every, days }; one timeline's recording, for
  // whoever may change it; Record, which answers it as it is then; and
  // Stop.
  const recordingLimits = () => {
    return axios.get(`/${ns}/recording`);
  };

  const readRecording = (id) => {
    return axios.get(`/${ns}/${id}/recording`);
  };

  // With `generate`, those terms instead, on any timeline (roadmap row
  // 220): one made by hand, or a recorded one changed.
  const startRecording = (id, generate = null) => {
    return axios.post(`/${ns}/${id}/recording`, generate ? { generate } : undefined);
  };

  const stopRecording = (id) => {
    return axios.delete(`/${ns}/${id}/recording`);
  };

  // Which of a list's timelines record now, at most 50 at a time, with
  // their runs: { recordings: [{ id, runFrom, runUntil }] }.
  const runningRecordings = (ids) => {
    return axios.get(`/${ns}/recordings`, { params: { ids: ids.join(',') } });
  };

  return {
    browseItems,
    previewGenerate,
    addGenerated,
    recordingLimits,
    readRecording,
    startRecording,
    stopRecording,
    runningRecordings,
    putItem,
    deleteItemFrom,
    editOrder,
    browseRequests,
    approveRequest,
    deleteRequest,
    holders,
    suggested,
    pins,
    editPins,
  };
};

export default collections;
