/* eslint-disable jsx-a11y/anchor-is-valid */
// The links are drawn as <button>s (component="button"), which the rule
// cannot see.

import React from 'react';
import PropTypes from 'prop-types';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

import i18n from '../languages';
import { languageName } from '../utils/translations';

// The line under a post's words: Translate, or, under a translation, what
// it was translated from, and Show original (anahita-services
// docs/translation.md). Nothing where Translate is not offered.
const TranslateLine = ({ state, from = '' }) => {
  const {
    offered, translation, busy, failed, translate, showOriginal,
  } = state;
  if (!offered) {
    return null;
  }

  const action = (label, onClick) => {
    return (
      <Link
        component="button"
        type="button"
        variant="caption"
        underline="hover"
        onClick={onClick}
        sx={{ verticalAlign: 'baseline' }}
      >
        {label}
      </Link>
    );
  };

  if (translation) {
    const language = languageName(translation.from || from || state.language, i18n.language);
    const said = translation.provider === 'deepl' ?
      i18n.t('translations:byDeepL', { language }) :
      i18n.t('translations:from', { language });
    return (
      <Typography variant="caption" color="textSecondary" component="p" sx={{ mt: 1 }}>
        {said}
        {' · '}
        {action(i18n.t('translations:original'), showOriginal)}
      </Typography>
    );
  }

  return (
    <Typography variant="caption" color="textSecondary" component="p" sx={{ mt: 1 }}>
      {busy ?
        i18n.t('translations:translating') :
        action(i18n.t('translations:translate'), translate)}
      {failed && ` · ${i18n.t('translations:failed')}`}
    </Typography>
  );
};

TranslateLine.propTypes = {
  // As usePostTranslation gives it.
  state: PropTypes.shape({
    offered: PropTypes.bool.isRequired,
    translation: PropTypes.object,
    busy: PropTypes.bool.isRequired,
    failed: PropTypes.bool.isRequired,
    translate: PropTypes.func.isRequired,
    showOriginal: PropTypes.func.isRequired,
    // The language it is in, said or detected.
    language: PropTypes.string,
  }).isRequired,
  // The post's language, where neither the translation nor the state says.
  from: PropTypes.string,
};

export default TranslateLine;
