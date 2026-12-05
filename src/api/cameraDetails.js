import axios from 'axios';

// Whether a person shares how their photos were taken (roadmap row 192):
// shown with their photos here and sent with them to other servers. Off
// until they turn it on.
const edit = (actor, cameraDetails) => {
  return axios.patch(`/people/${actor.id}/camera-details`, {
    cameraDetails: Boolean(cameraDetails),
  });
};

export default {
  edit,
};
