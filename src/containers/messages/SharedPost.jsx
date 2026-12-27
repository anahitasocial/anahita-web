import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';

import QuoteEmbed from '../../components/QuoteEmbed';
import api from '../../api';
import utils from '../../utils';

const { getNamespace } = utils.node;

// A post shared in a message, read by the reader with their own
// permissions through the post's own route, never a copy (anahita-services
// docs/plans/done/direct-messages.md, Part 3, item 15). Drawn as a quoted post
// is; one the reader may not see, or that is gone, is a line saying so.
const SharedPost = ({ post }) => {
  const [quote, setQuote] = useState(null);

  useEffect(() => {
    let alive = true;
    const namespace = post && post.type ? getNamespace(post) : '';
    const reader = namespace && api[namespace] && api[namespace].read;
    if (!reader) {
      setQuote({ state: 'unavailable' });
      return undefined;
    }
    reader(post.id).then(({ data }) => {
      if (alive) {
        setQuote(data && data.id ? { post: data } : { state: 'unavailable' });
      }
    }).catch(() => {
      if (alive) {
        setQuote({ state: 'unavailable' });
      }
    });
    return () => {
      alive = false;
    };
  }, [post && post.id]);

  return (
    <Box sx={{ width: 320, maxWidth: '100%', '& > *': { mt: 0 } }}>
      {quote ?
        <QuoteEmbed quote={quote} /> :
        <Skeleton variant="rounded" height={96} />}
    </Box>
  );
};

SharedPost.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.string,
  }).isRequired,
};

export default SharedPost;
