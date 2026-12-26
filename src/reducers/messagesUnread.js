// What waits for the viewer in Messages (roadmap row 123), as the icon in
// the top bar counts it: chats with a message they have not read, requests
// to answer, and people asking to join a chat they are an admin of.
//
// Kept here so that the icon and the page agree: reading a chat lowers the
// count at once, instead of at the next check.
export const DEFAULT = {
  chats: 0,
  requests: 0,
  asking: 0,
};

const counted = (value) => {
  return Math.max(0, Number(value) || 0);
};

export default (state = DEFAULT, action) => {
  switch (action.type) {
    case 'MESSAGES_UNREAD_SET':
      return {
        chats: counted(action.chats),
        requests: counted(action.requests),
        asking: counted(action.asking),
      };
    case 'MESSAGES_UNREAD_RESET':
      return DEFAULT;
    default:
      return state;
  }
};

// The one number the icon shows.
export const total = (state = DEFAULT) => {
  return state.chats + state.requests + state.asking;
};
