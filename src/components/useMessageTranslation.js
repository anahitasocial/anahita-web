import api from '../api';
import useTranslation from './useTranslation';

// A message's words translated (useTranslation), by a translator the server
// runs itself alone, for a message is private (anahita-services
// docs/translation.md, "Messages"). Its language is the server's, detected
// and sent with somebody else's message; one's own has none.
const useMessageTranslation = (message) => {
  return useTranslation(message, {
    says: (message && message.language) || '',
    privately: true,
    add: (id, language) => {
      return api.messages.addTranslation(message.chatId, id, language);
    },
  });
};

export default useMessageTranslation;
