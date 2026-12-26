import axios from 'axios';

import { toRequest } from '../../utils/moderation';

// Archive: permanent, and destroys nothing.
//
// The content keeps its URLs forever; what stops is the actor being live. A
// person can no longer sign in, and a group leaves search along with its posts.
//
// There is no unarchive, and that is the design rather than a gap — see the
// services. So the caller must treat a success here as final.
//
// `why`, here and below, is an administrator's reason when the profile is
// not theirs (roadmap row 158).
const archive = (namespace) => {
  return (actor, why = null) => {
    return axios.post(`/${namespace}/${actor.id}/archive`, toRequest(why));
  };
};

// Enable or disable: the reversible one.
//
// PATCH rather than POST because it sets a value that can be set back, which is
// the whole distinction between this and the two beside it.
const editEnabled = (namespace) => {
  return (actor, enabled, why = null) => {
    return axios.patch(`/${namespace}/${actor.id}/enabled`, { enabled, ...toRequest(why) });
  };
};

export default (namespace) => {
  return {
    archive: archive(namespace),
    editEnabled: editEnabled(namespace),
  };
};
