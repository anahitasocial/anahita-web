import axios from 'axios';

// Video posts. A video is too big to be sent to the API: the file goes
// straight to storage, in parts, at addresses asked for here, and the post
// is made by the server once the video has been prepared. See the
// services' docs/videos.md.

// A client for storage: no cookies and none of the API's own handling of
// what is sent and received, which a signed address would refuse.
const storage = axios.create({ withCredentials: false });

// Begins an upload on a profile. `post` is what the post will say (title,
// content, access, language, replyAccess, quotePolicy); the file is only
// described.
const start = (owner, post, file) => {
  return axios.post(`/videos/${owner.id}/uploads`, {
    ...post,
    size: file.size,
    contentType: file.type,
  });
};

// The addresses some of its parts are sent to.
const parts = (upload, numbers) => {
  return axios.post(`/videos/uploads/${upload.id}/parts`, { numbers });
};

// Sends one part to its address. `onProgress` is told how many of its
// bytes have gone.
const sendPart = (url, blob, { onProgress, signal } = {}) => {
  return storage.put(url, blob, {
    signal,
    // Bytes, and nothing said of what they are: the server decides that.
    headers: { 'Content-Type': 'application/octet-stream' },
    onUploadProgress: (event) => {
      if (onProgress) {
        onProgress(event.loaded || 0);
      }
    },
  });
};

// A sound's cover, chosen in the composer, sent while the sound is
// (roadmap row 184): the worker makes it the post's cover, so that it is
// there when the post first goes out.
const cover = (upload, file) => {
  const form = new FormData();
  form.append('cover', file);
  return axios.post(`/videos/uploads/${upload.id}/cover`, form, {
    headers: { 'content-type': 'multipart/form-data' },
  });
};

// A caption file added to a video in the composer, with its language
// (roadmap row 231), sent while the video is: the server checks it, makes
// SRT into WebVTT and keeps it with the video.
const addCaptions = (upload, file, lang) => {
  const form = new FormData();
  form.append('file', file);
  form.append('lang', lang);
  return axios.post(`/videos/uploads/${upload.id}/captions`, form, {
    headers: { 'content-type': 'multipart/form-data' },
  });
};

// A posted video's caption files changed (roadmap row 231): `keep`, the
// numbers of its tracks to keep, from 1, in the order `captions` lists
// them; `added`, new files, each { file, lang }. Answers the post.
const editCaptions = (id, keep, added) => {
  const form = new FormData();
  keep.forEach((n) => { form.append('keep', n); });
  added.forEach((each) => {
    form.append('file', each.file);
    form.append('lang', each.lang);
  });
  return axios.put(`/videos/${id}/captions`, form, {
    headers: { 'content-type': 'multipart/form-data' },
  });
};

// Everything sent: the server makes one file of it and prepares the video.
const complete = (upload) => {
  return axios.post(`/videos/uploads/${upload.id}/complete`);
};

// How an upload is getting on.
const read = (id) => {
  return axios.get(`/videos/uploads/${id}`);
};

// What the viewer has in hand: being sent, being prepared, or failed in
// the last day.
const browse = () => {
  return axios.get('/videos/uploads');
};

// Gives an upload up, or puts a failed one out of sight.
const cancel = (upload) => {
  return axios.delete(`/videos/uploads/${upload.id}`);
};

// A video from another network, copied here the first time somebody plays
// it (roadmap row 120): asked for when play is pressed, then asked after
// until it is ready. `{ status, reason, video }`, status waiting, working,
// ready, failed or removed.
const askElsewhere = (postId) => {
  return axios.post(`/videos/elsewhere/${postId}`);
};

const readElsewhere = (postId) => {
  return axios.get(`/videos/elsewhere/${postId}`);
};

// A track of a video's words, as WebVTT (roadmap row 231): read as a file,
// for the player to show from an address of the page's own. The API
// answers with the file itself, for whoever may see the post.
const captions = (path) => {
  return axios.get(path, { responseType: 'blob' });
};

export default {
  addCaptions,
  editCaptions,
  captions,
  cover,
  askElsewhere,
  readElsewhere,
  start,
  parts,
  sendPart,
  complete,
  read,
  browse,
  cancel,
};
