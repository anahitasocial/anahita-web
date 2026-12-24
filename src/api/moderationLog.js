import axios from 'axios';

// The moderation log (roadmap row 232; anahita-services'
// docs/moderation-log.md): what administrators have done, newest first.

// A page of it, narrowed by who did it (`actorId`) and a kind of action
// (`kind`: profiles, posts, reports, signups, servers, server).
const browse = ({
  actorId = 0,
  kind = '',
  subjectId = 0,
  limit = 20,
  offset = 0,
} = {}) => {
  return axios.get('/moderation-log', {
    params: {
      // Left out altogether when there is no filter.
      actor_id: actorId || undefined,
      kind: kind || undefined,
      subject_id: subjectId || undefined,
      limit,
      start: offset,
    },
  });
};

// Who appears in it as having done something, the most recent first.
const actors = () => {
  return axios.get('/moderation-log/actors');
};

export default {
  browse,
  actors,
};
