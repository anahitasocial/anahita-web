import React from 'react';
import PropTypes from 'prop-types';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

import i18n from '../languages';
import utils from '../utils';

const { getActorName, getURL } = utils.node;

// A line of its own, under the time: a word and whose name, linked.
const Byline = ({
  label, who = null, linked = true, align = undefined,
}) => {
  if (!who || !who.id) {
    return null;
  }

  return (
    <Typography
      component="span"
      variant="caption"
      color="textSecondary"
      // The whole width, so that it is a line of its own in a row that
      // wraps, as a post's line under the name is (MediumCard).
      sx={{ display: 'block', width: '100%', textAlign: align }}
    >
      {label}
      {' '}
      {linked ?
        <Link href={getURL(who)} color="inherit" underline="hover">
          {getActorName(who)}
        </Link> :
        getActorName(who)}
    </Typography>
  );
};

Byline.propTypes = {
  label: PropTypes.string.isRequired,
  who: PropTypes.shape({
    id: PropTypes.number,
  }),
  // Its name a link; not inside something pressed as a whole.
  linked: PropTypes.bool,
  align: PropTypes.oneOf(['left', 'right']),
};

// Who put a post in a collection, when it was somebody other than the
// profile it is on or whoever made the collection (anahita-services
// roadmap row 66, decision 60): sent in a collection's list of posts
// alone, so this shows nothing anywhere else.
export const AddedBy = ({ node, linked = true, align = undefined }) => {
  return (
    <Byline
      label={i18n.t('media:addedBy')}
      who={node && node.addedBy}
      linked={linked}
      align={align}
    />
  );
};

AddedBy.propTypes = {
  linked: PropTypes.bool,
  align: PropTypes.oneOf(['left', 'right']),
  node: PropTypes.shape({
    addedBy: PropTypes.shape({
      id: PropTypes.number,
    }),
  }).isRequired,
};

// Which of a channel's admins wrote a post or a reply made as the channel
// (anahita-services roadmap row 147). The server sends it only to the
// channel's admins and the site's administrators; everybody else sees the
// channel alone, and this shows nothing.
const WrittenBy = ({ node }) => {
  return <Byline label={i18n.t('media:writtenBy')} who={node && node.writtenBy} />;
};

WrittenBy.propTypes = {
  node: PropTypes.shape({
    writtenBy: PropTypes.shape({
      id: PropTypes.number,
    }),
  }).isRequired,
};

export default WrittenBy;
