import axios from 'axios';

function browse(params) {
  const {
    filter,
    actor,
    start,
    limit,
    q,
    // 'asc' for whoever followed longest ago first. Latest first without.
    dir,
  } = params;

  return axios.get(`/socialgraph/${actor.id}/${filter}/`, {
    params: {
      start,
      limit,
      q,
      dir,
    },
  });
}

function follow({ actor, viewer }) {
  return axios.post(`/socialgraph/${actor.id}/followers/${viewer.id}`);
}

function unfollow({ actor, viewer }) {
  return axios.delete(`/socialgraph/${actor.id}/followers/${viewer.id}`);
}

// Asking to follow a profile the viewer may not see, and taking it back.
function requestFollow({ actor, viewer }) {
  return axios.post(`/socialgraph/${actor.id}/follow-requests/${viewer.id}`);
}

function withdrawFollowRequest({ actor, viewer }) {
  return axios.delete(`/socialgraph/${actor.id}/follow-requests/${viewer.id}`);
}

// Inviting the viewer's followers to follow a group, and what waits.
function invite({ actor, personIds }) {
  return axios.post(`/socialgraph/${actor.id}/invites`, { personIds });
}

// The viewer's followers who could be invited to an actor: the ones who do
// not follow it yet, each with why not yet when they cannot be asked again
// (an invitation waits, or they declined lately).
function inviteCandidates({
  actor, start = 0, limit = 20, q,
}) {
  return axios.get(`/socialgraph/${actor.id}/invites/candidates/`, {
    params: { start, limit, q },
  });
}

function invites({ actor, start = 0, limit = 20 }) {
  return axios.get(`/socialgraph/${actor.id}/invites/`, {
    params: { start, limit },
  });
}

function withdrawInvite({ actor, person }) {
  return axios.delete(`/socialgraph/${actor.id}/invites/${person.id}`);
}

// The viewer answering their own invitation to an actor.
function acceptInvite({ actor }) {
  return axios.post(`/socialgraph/${actor.id}/invites/accept`);
}

function declineInvite({ actor }) {
  return axios.post(`/socialgraph/${actor.id}/invites/decline`);
}

function block({ actor, viewer }) {
  return axios.post(`/socialgraph/${actor.id}/blocks/${viewer.id}`);
}

function unblock({ actor, viewer }) {
  return axios.delete(`socialgraph/${actor.id}/blocks/${viewer.id}`);
}

// A mute (roadmap row 133): the viewer's alone, told to nobody. `length` is
// day, week or month, or empty for until unmuted. Muting again changes it.
function mute({
  actor,
  viewer,
  hideNotifications = true,
  length = '',
}) {
  return axios.post(`/socialgraph/${actor.id}/mutes/${viewer.id}`, {
    hide_notifications: hideNotifications,
    for: length,
  });
}

function unmute({ actor, viewer }) {
  return axios.delete(`/socialgraph/${actor.id}/mutes/${viewer.id}`);
}

export default {
  browse,
  follow,
  unfollow,
  requestFollow,
  withdrawFollowRequest,
  invite,
  invites,
  inviteCandidates,
  withdrawInvite,
  acceptInvite,
  declineInvite,
  block,
  unblock,
  mute,
  unmute,
};
