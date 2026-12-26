import axios from 'axios';
import utils from '../utils';
import { toRequest } from '../utils/moderation';

// Replies. A reply answers a post or another reply, and can itself be any
// kind of post: a note, a photo post (a reply with pictures), or a video
// post (a reply with a GIF or a video, sent as a video is: see
// media/Composer/Video/useVideoUpload, with a `parentId`). Its words are
// changed at /notes/:id whatever its kind, and its thread is read there; it
// is removed under its own kind's address, which takes its files with it.

// Everything said under a post, oldest first, with whether the viewer may
// add to it.
const thread = (root) => {
  return axios.get(`/notes/${root.id}/thread`);
};

// Answers a post or a reply.
//
// `card` says which link in it to show a card for (`linkPreviewUrl`), or,
// for an edit, that its card was taken off (`linkPreviewRemove`). What the
// card says is the server's.
// `warning` is its content warning as utils/warnings#toRequest makes it.
const add = (parent, {
  content, language, card = {}, warning = {},
}) => {
  return axios.post(`/notes/${parent.id}/replies`, {
    content, language, ...card, ...warning,
  });
};

// Answers a post or a reply with pictures, uploaded first for the person
// replying (api/photos#upload with their own profile): `uploads` as
// utils/photoFiles#toRequest makes them.
const addWithPictures = (parent, {
  content, language, uploads, warning = {},
}) => {
  return axios.post(`/photos/${parent.id}/replies`, {
    content, language, uploads, ...warning,
  });
};

const edit = (reply, { content, card = {} }) => {
  return axios.patch(`/notes/${reply.id}`, { content, ...card });
};

// `why` is an administrator's reason, when it is not theirs (row 158).
const deleteItem = (reply, why = null) => {
  const namespace = utils.node.getNamespace(reply) || 'notes';
  const body = toRequest(why);
  if (Object.keys(body).length === 0) {
    return axios.delete(`/${namespace}/${reply.id}`);
  }
  return axios.delete(`/${namespace}/${reply.id}`, { data: body });
};

// Hides a reply from its thread for everybody, or shows it again.
// A thread written in one go (roadmap row 101): up to ten notes made
// together, in order, all or none, each after the first a reply to the one
// before. `parts` is a list of { content, language, linkPreviewUrl }.
//
// One that begins a post on `owner`, with what a post takes (`post`: its
// audience, who may reply and quote, its locations).
const addThread = (owner, post, parts) => {
  return axios.post(`/notes/${owner.id}/thread`, { ...post, parts });
};

// One that answers a post or a reply.
const addReplyThread = (parent, parts, warning = {}) => {
  return axios.post(`/notes/${parent.id}/replies/thread`, { parts, ...warning });
};

const editHidden = (reply, hidden) => {
  return axios.patch(`/notes/${reply.id}/hidden`, { hidden });
};

// Who may reply to a post: "anyone", "nobody", or groups joined by commas.
// Set on the post itself, so under its own kind's address.
const editAccess = (medium, replyAccess) => {
  const namespace = utils.node.getNamespace(medium);
  return axios.patch(`/${namespace}/${medium.id}/reply-access`, { replyAccess });
};

// One reply, by its id: the one a reply answers, for the line above it on
// its own page (roadmap row 129).
const read = (id) => {
  return axios.get(`/notes/${id}`);
};

export default {
  read,
  add,
  addReplyThread,
  addThread,
  addWithPictures,
  edit,
  deleteItem,
  editAccess,
  editHidden,
  thread,
};
