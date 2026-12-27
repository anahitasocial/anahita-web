import api from '../api';
import useTranslation from './useTranslation';

// A post's translation (useTranslation): in the language its author gave
// it, or, where they gave none, as many from other servers do not, the one
// the server detects.
const usePostTranslation = (post) => {
  const said = post && post.language !== 'und' ? (post.language || '') : '';
  return useTranslation(post, {
    says: said,
    hasWords: Boolean(post && (post.body || post.name)),
    add: api.translations.add,
  });
};

export default usePostTranslation;
