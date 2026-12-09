import React from 'react';
import PropTypes from 'prop-types';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

// The title of an article, a topic or a photo on a card in a list: one size
// everywhere, 18 pixels, semibold and drawn a little tighter, as a
// heading's size wants, over text of 16, Material UI's body1 (NodeBody),
// so that it stands apart from it (the user, 2026-12-08: at 17 over 16 it
// looked like the text), and not so large as to look heavy in narrow
// columns (2026-12-07), in the text's own colour, and a link to the post,
// not underlined: the card's title and text open the post when clicked
// (utils/openOnClick.js).
// It is a heading for screen readers, but drawn to sit with the card, not
// above it.
// Given `onOpen`, a plain click opens the post there instead (a
// collection's light box); a Ctrl-, ⌘- or middle click still opens its
// page in a new tab, as a link does.
const PostTitle = ({
  children, href = '', lang = '', onOpen = null,
}) => {
  return (
    <Typography
      variant="h2"
      dir="auto"
      lang={lang && lang !== 'und' ? lang : undefined}
      sx={{
        fontSize: 18,
        fontWeight: 600,
        letterSpacing: '-0.01em',
        lineHeight: 1.3,
        mb: 1,
        overflowWrap: 'anywhere',
      }}
    >
      {href ?
        <Link
          href={href}
          color="inherit"
          underline="none"
          onClick={onOpen ? (event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
              return;
            }
            event.preventDefault();
            onOpen();
          } : undefined}
        >
          {children}
        </Link> :
        children}
    </Typography>
  );
};

PostTitle.propTypes = {
  children: PropTypes.node.isRequired,
  // Where the post is read, when the title is to lead there.
  href: PropTypes.string,
  // The post's language.
  lang: PropTypes.string,
  // Opens the post somewhere other than its page.
  onOpen: PropTypes.func,
};

export default PostTitle;
