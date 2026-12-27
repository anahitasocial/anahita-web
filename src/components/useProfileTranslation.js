import api from '../api';
import useTranslation from './useTranslation';

// A profile's About text translated (useTranslation), in the language the
// server detects: a profile from another server says none, and somebody
// here may write about themselves in another language than they post in.
const useProfileTranslation = (actor) => {
  return useTranslation(actor, {
    hasWords: Boolean(actor && actor.body),
    add: api.translations.addProfile,
  });
};

export default useProfileTranslation;
