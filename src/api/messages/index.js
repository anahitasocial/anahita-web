import axios from 'axios';

// Messages (roadmap row 123): message-service, at /messages/. The routes
// and what they answer are in anahita-services' API reference and
// docs/messages.md. Keys go out snake_cased and come back camelCased, as
// everywhere (api/index.js).

// Leaves out what is not given: the request interceptor's snake_casing
// cannot read an undefined value.
function given(body) {
  return Object.fromEntries(Object.entries(body).filter(([, value]) => {
    return value !== undefined;
  }));
}

// The viewer's chats, newest message first; `state: 'request'` the requests
// waiting for them.
// Whether the viewer may write to a person, in a chat or as a request:
// `{ may }`, never which choice they made.
function readPerson(id) {
  return axios.get(`/messages/people/${id}`);
}

function browse(params) {
  return axios.get('/messages/chats', { params });
}

function read(id) {
  return axios.get(`/messages/chats/${id}`);
}

// Writes to people: begins a chat, or writes in the chat of two there is.
function add({
  people, name, text, post,
}) {
  return axios.post('/messages/chats', given({
    people, name, text, post,
  }));
}

// Names a chat, or takes its name away with ''.
function edit(id, name) {
  return axios.patch(`/messages/chats/${id}`, { name });
}

function accept(id) {
  return axios.post(`/messages/chats/${id}/accept`);
}

function decline(id) {
  return axios.post(`/messages/chats/${id}/decline`);
}

function leave(id) {
  return axios.post(`/messages/chats/${id}/leave`);
}

// The newest message the viewer has read.
function markRead(id, messageId) {
  return axios.post(`/messages/chats/${id}/read`, { messageId });
}

// Every chat the viewer accepted, read as far as its newest message.
function markAllRead() {
  return axios.post('/messages/chats/read');
}

// { chats, requests, asking }.
function unread() {
  return axios.get('/messages/unread');
}

// A chat's photo.
function addAvatar(id, file) {
  const formData = new FormData();
  formData.append('avatar', file);
  return axios.post(`/messages/chats/${id}/avatar`, formData, {
    headers: { 'content-type': 'multipart/form-data' },
  });
}

function deleteAvatar(id) {
  return axios.delete(`/messages/chats/${id}/avatar`);
}

// Its followers: added, taken out, made admins.
function addFollowers(id, people) {
  return axios.post(`/messages/chats/${id}/followers`, { people });
}

function deleteFollower(id, personId) {
  return axios.delete(`/messages/chats/${id}/followers/${personId}`);
}

function editRole(id, personId, role) {
  return axios.put(`/messages/chats/${id}/followers/${personId}/role`, { role });
}

// Its timer for vanishing messages, in seconds; 0 for off (roadmap row
// 132).
function editVanish(id, after) {
  return axios.put(`/messages/chats/${id}/vanish`, { after });
}

// Its invite link.
function addInvite(id) {
  return axios.post(`/messages/chats/${id}/invite`);
}

function deleteInvite(id) {
  return axios.delete(`/messages/chats/${id}/invite`);
}

function readInvite(code) {
  return axios.get(`/messages/invites/${encodeURIComponent(code)}`);
}

function join(code) {
  return axios.post(`/messages/invites/${encodeURIComponent(code)}/join`);
}

// Becoming a group.
function askGroup(id, keep) {
  return axios.post(`/messages/chats/${id}/group`, { keep });
}

function stopGroup(id) {
  return axios.delete(`/messages/chats/${id}/group`);
}

function keepOut(id, out) {
  return axios.put(`/messages/chats/${id}/group/kept-out`, { out });
}

function moveToGroup(id, groupId) {
  return axios.put(`/messages/chats/${id}/group`, { groupId });
}

// A chat's messages, newest first; `before` a message's id for older ones.
function browseMessages(id, params) {
  return axios.get(`/messages/chats/${id}/messages`, { params });
}

// `replyTo` a message of the chat, quoted above the new one.
// `photos`, up to four, are those added to the chat for it (addPhoto),
// each `{ id, description }`, in order. `voiceNote`, `{ id }`, one added
// for it (addVoiceNote), sent alone.
function addMessage(id, {
  text, post, replyTo, photos, voiceNote,
}) {
  return axios.post(`/messages/chats/${id}/messages`, given({
    text, post, replyTo, photos: photos && photos.length > 0 ? photos : undefined, voiceNote,
  }));
}

// A voice note added to the chat for a message about to be sent (roadmap
// row 256), the browser's recording: { id, duration, peaks, url }. Not sent
// within a day, it is swept.
function addVoiceNote(id, recording) {
  const formData = new FormData();
  const name = (recording.type || '').includes('mp4') ? 'voice.m4a' : 'voice.webm';
  formData.append('voice_note', recording, name);
  return axios.post(`/messages/chats/${id}/voice-notes`, formData);
}

// A photo added to the chat for a message about to be sent (roadmap row
// 250): { id, width, height, urls }. Not sent within a day, it is swept.
function addPhoto(id, file, onProgress = null) {
  const formData = new FormData();
  formData.append('photo', file);
  return axios.post(`/messages/chats/${id}/photos`, formData, onProgress ? {
    onUploadProgress: (event) => {
      if (event.total) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    },
  } : undefined);
}

// One size of a message's photo, or a reported one's copy, as a file: its
// address as the server gave it, made one at the app's own API base.
function readPhoto(address) {
  return axios.get(address, { baseURL: '', responseType: 'blob' });
}

// A message's words in a language, translated on the server alone:
// { text, from, provider }.
const addTranslation = (id, messageId, language) => {
  return axios.post(`/messages/chats/${id}/messages/${messageId}/translation`, { language });
};

// The viewer's one reaction to a message, in place of the one they had.
function addReaction(id, messageId, emoji) {
  return axios.put(`/messages/chats/${id}/messages/${messageId}/reaction`, { emoji });
}

function deleteReaction(id, messageId) {
  return axios.delete(`/messages/chats/${id}/messages/${messageId}/reaction`);
}

function deleteMessage(id, messageId) {
  return axios.delete(`/messages/chats/${id}/messages/${messageId}`);
}

// Somebody else's message, taken out of the viewer's own view.
function removeMessage(id, messageId) {
  return axios.post(`/messages/chats/${id}/messages/${messageId}/remove`);
}

// { allow, inDownloads, choices }.
function settings() {
  return axios.get('/messages/settings');
}

function editSettings(changes) {
  return axios.put('/messages/settings', changes);
}

export default {
  browse,
  read,
  readPerson,
  add,
  edit,
  accept,
  decline,
  leave,
  markRead,
  markAllRead,
  unread,
  addAvatar,
  deleteAvatar,
  addFollowers,
  deleteFollower,
  editRole,
  editVanish,
  addInvite,
  deleteInvite,
  readInvite,
  join,
  askGroup,
  stopGroup,
  keepOut,
  moveToGroup,
  browseMessages,
  addMessage,
  addPhoto,
  addVoiceNote,
  readPhoto,
  deleteMessage,
  removeMessage,
  addReaction,
  deleteReaction,
  addTranslation,
  settings,
  editSettings,
};
