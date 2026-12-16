import React from 'react';
import PropTypes from 'prop-types';
import { Link as RouterLink, useLocation } from 'react-router-dom';

import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
// A chain link, the way to the post's own address, for content of any
// kind (the user, 2026-12-16; a page before, from 2026-12-14).
import PostIcon from '@mui/icons-material/Link';

import i18n from '../languages';
import utils from '../utils';

// Whether a page is the post's own, by its slug or not.
const samePage = (pathname, url) => {
  const [, kind, slug] = url.split('/');
  const [, hereKind, hereSlug = ''] = pathname.split('/');
  return kind === hereKind && parseInt(slug, 10) === parseInt(hereSlug, 10);
};

// The way from a light box to the post's own page, in the top corner of
// the post, for everybody, guests too, who have no menu (the user,
// 2026-12-14): its icon alone, in the text's colour, View in its tooltip and
// its name. Its date is the other way, and in a card the only one. Not on
// the post's own page, where it is already.
const ViewPostButton = ({ post, sx = {}, ...buttonProps }) => {
  const { pathname } = useLocation();
  const url = utils.node.getURL(post);
  if (!url || url === '/' || samePage(pathname, url)) {
    return null;
  }
  return (
    <Tooltip title={i18n.t('actions:view')}>
      <IconButton
        component={RouterLink}
        to={url}
        aria-label={i18n.t('actions:view')}
        size="small"
        color="inherit"
        sx={sx}
        {...buttonProps}
      >
        <PostIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
};

ViewPostButton.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  }).isRequired,
  sx: PropTypes.objectOf(PropTypes.any),
};

export default ViewPostButton;
