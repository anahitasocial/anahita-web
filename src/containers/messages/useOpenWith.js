import { useNavigate } from 'react-router-dom';

import api from '../../api';

// The address of a chat not begun yet. Its people are in the router's
// state, so it is never linked to: reloaded, it leads back to Messages.
export const DRAFT_PATH = '/messages/new';

// Opens a chat with people, as an app for messages does: with one person,
// the chat of two there is between them; otherwise, or with several, a
// draft, made when its first message is sent (roadmap row 123). Nothing is
// made by choosing somebody.
const useOpenWith = () => {
  const navigate = useNavigate();

  return (people, { replace = false } = {}) => {
    const draft = () => {
      navigate(DRAFT_PATH, { state: { people }, replace });
    };
    if (people.length !== 1) {
      draft();
      return Promise.resolve();
    }
    return api.messages.browse({ with: people[0].id }).then(({ data }) => {
      const found = (data.data || [])[0];
      if (found) {
        navigate(`/messages/${found.id}`, { replace });
        return;
      }
      draft();
    }).catch(draft);
  };
};

export default useOpenWith;
