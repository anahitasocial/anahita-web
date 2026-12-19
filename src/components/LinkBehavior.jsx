import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';

import inAppPath from '../utils/inAppPath';

// Every link and button with an `href` in the app, by the theme
// (styles/index.js, MuiLink and MuiButtonBase): to a page of the app, by its
// own router, so that the app is not loaded again and what plays goes on
// (the user, 2026-12-19); to anything else, as the browser goes there. A
// link that opens a tab of its own, or downloads, is the browser's too.
// Signing in and out go on loading the page (api/session.js).
const LinkBehavior = forwardRef(({
  href, target, download, ...rest
}, ref) => {
  const to = !target && download === undefined ? inAppPath(href) : null;
  if (to) {
    return <RouterLink ref={ref} to={to} {...rest} />;
  }
  // eslint-disable-next-line jsx-a11y/anchor-has-content
  return <a ref={ref} href={href} target={target} download={download} {...rest} />;
});

LinkBehavior.displayName = 'LinkBehavior';

LinkBehavior.propTypes = {
  href: PropTypes.string,
  target: PropTypes.string,
  download: PropTypes.oneOfType([PropTypes.bool, PropTypes.string]),
};

export default LinkBehavior;
