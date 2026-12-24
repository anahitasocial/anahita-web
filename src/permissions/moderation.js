import utils from '../utils';

// Whether the viewer, an administrator of the server, acts on what is not
// theirs: a profile that is not theirs and that they are not an admin of,
// or a post they did not write, nor one in a profile they look after.
// Then what they do is moderation, recorded in the log and told to whoever
// it is about, and they are asked why (roadmap row 158). Mirrors
// graph-grpc-service moderated.Moderating.
export const isModerating = (viewer, node) => {
  if (!utils.node.isAdmin(viewer) || !node) {
    return false;
  }
  if (utils.node.isActor(node)) {
    return node.id !== viewer.id && !node.isAdministrated;
  }
  const authorId = node.author ? node.author.id : 0;
  if (authorId === viewer.id) {
    return false;
  }
  const { owner } = node;
  return !(owner && (owner.id === viewer.id || owner.isAdministrated));
};

export default {
  isModerating,
};
