import React from 'react';
import PropTypes from 'prop-types';
import { Link as RouterLink, useLocation } from 'react-router-dom';

import MenuItem from '@mui/material/MenuItem';
// View, everywhere: the eye, which reads at a glance where the page with an
// eye was hard to make out (the user, 2026-12-13).
import ViewIcon from '@mui/icons-material/VisibilityOutlined';

import MenuItemLabel from '../../../components/MenuItemLabel';
import i18n from '../../../languages';
import utils from '../../../utils';

// View, first in a post's menu: to the post's own page. A post's card and
// a collection's or a timeline's open it in the light box, and its date,
// the one other way there, is not seen as a link (the user, 2026-12-13).
// Not on the post's own page, where it is already, by its slug or not.
const samePage = (pathname, url) => {
  const [, kind, slug] = url.split('/');
  const [, hereKind, hereSlug = ''] = pathname.split('/');
  return kind === hereKind && parseInt(slug, 10) === parseInt(hereSlug, 10);
};

const ViewPostMenuItem = React.forwardRef(({ post, onDone = () => {} }, ref) => {
  const { pathname } = useLocation();
  const url = utils.node.getURL(post);
  if (!url || url === '/' || samePage(pathname, url)) {
    return null;
  }
  return (
    <MenuItem component={RouterLink} to={url} onClick={onDone} ref={ref}>
      <MenuItemLabel icon={<ViewIcon fontSize="small" />}>
        {i18n.t('actions:view')}
      </MenuItemLabel>
    </MenuItem>
  );
});

ViewPostMenuItem.displayName = 'ViewPostMenuItem';

ViewPostMenuItem.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  }).isRequired,
  onDone: PropTypes.func,
};

export default ViewPostMenuItem;
