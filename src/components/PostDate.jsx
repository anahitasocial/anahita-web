import React from 'react';
import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
import moment from 'moment';

import Link from '@mui/material/Link';
import Tooltip from '@mui/material/Tooltip';

import i18n from '../languages';
import timeAgo from '../utils/timeAgo';

// A post's date, the way to its own page, wherever the post is shown: a
// card in a feed, a light box, a quote (the user, 2026-12-14). It reads as
// a link without a hover, which a touch screen has not: a thin line under
// it, quieter than the words, full on a hover or focus. Its name says where
// it goes, after the words seen ("3 hours ago. View post"), its own name
// and not the tooltip's; the whole date is in a tooltip that a focus or a
// long press shows too, not in a title, which a touch screen never shows.
const PostDate = ({
  to,
  date = null,
  dateTime = null,
  words = null,
  icon = null,
  what = 'post',
  sx = {},
  ...linkProps
}) => {
  const when = date ? moment.utc(date) : null;
  const shown = words || (date ? timeAgo(date) : '');
  const link = (
    <Link
      component={RouterLink}
      to={to}
      underline="always"
      color="text.secondary"
      aria-label={i18n.t(`commons:dateLink.${what}`, { when: shown })}
      sx={{
        textDecorationColor: 'color-mix(in srgb, currentColor 40%, transparent)',
        textUnderlineOffset: '0.2em',
        '&:hover, &:focus-visible': { textDecorationColor: 'currentColor' },
        ...(icon ? { display: 'inline-flex', alignItems: 'center', gap: 0.5 } : {}),
        ...sx,
      }}
      {...linkProps}
    >
      {icon}
      <time dateTime={dateTime || (when ? when.toISOString() : undefined)}>
        {shown}
      </time>
    </Link>
  );
  if (!when) {
    return link;
  }
  return (
    <Tooltip title={when.local().format('LLL')}>
      {link}
    </Tooltip>
  );
};

PostDate.propTypes = {
  // The post's own page.
  to: PropTypes.string.isRequired,
  // When it was made, as the API gives it: "3 hours ago", the whole date in
  // the tooltip.
  date: PropTypes.string,
  // Or a date of its own, already in words (a timeline's "June 2345"), with
  // its machine form.
  dateTime: PropTypes.string,
  words: PropTypes.string,
  // Before the words, as a repost's arrows.
  icon: PropTypes.node,
  // What it opens, in its name.
  what: PropTypes.oneOf(['post', 'reply']),
  sx: PropTypes.objectOf(PropTypes.any),
};

export default PostDate;
