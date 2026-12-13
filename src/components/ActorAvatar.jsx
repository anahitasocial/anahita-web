import React from 'react';
import clsx from 'clsx';
import PropTypes from 'prop-types';
import { withStyles } from 'tss-react/mui';
import Avatar from '@mui/material/Avatar';
import Link from '@mui/material/Link';
import ActorType from '../proptypes/Actor';
import EventDateTile from './EventDateTile';
import events from '../utils/events';
import utils from '../utils';

const {
  getActorName,
  getURL,
  getAvatarURL,
  getAvatarPosition,
  getActorInitials,
} = utils.node;

const styles = (theme) => {
  return {
    largeAvatar: {
      width: theme.spacing(20),
      height: theme.spacing(20),
      fontSize: 48,
    },
    smallAvatar: {
      width: theme.spacing(3),
      height: theme.spacing(3),
      fontSize: 12,
    },
    defaultAvatar: {
      width: theme.spacing(6),
      height: theme.spacing(6),
      fontSize: 20,
    },
    avatar: {
      // color: theme.palette.text.primary,
    },
    link: {
      textDecoration: 'none',
      '&:hover': {
        textDecoration: 'none',
      },
      // The focus ring round, as the photo it is drawn about (row 148).
      display: 'inline-block',
      borderRadius: '50%',
    },
  };
};

const ActorAvatar = ({
  classes,
  actor,
  linked = false,
  size = 'default',
}) => {
  const url = getURL(actor);

  // An event has no avatar. Where one would be is the day it is on.
  if (events.isEvent(actor)) {
    const tile = <EventDateTile actor={actor} size={size} />;

    return linked ?
      <Link href={url} className={classes.link}>{tile}</Link> :
      tile;
  }

  const avatar = getAvatarURL(actor);
  const initials = getActorInitials(actor);
  // Cut to its circle around where its subject is (roadmap row 136).
  const img = { img: { style: { objectPosition: getAvatarPosition(actor) } } };

  return (
    <>
      {linked &&
        // Named for a screen reader on the link itself: initials in a
        // circle are a picture of a name, not a name (roadmap row 148).
        <Link
          href={url}
          className={classes.link}
          aria-label={getActorName(actor)}
        >
          <Avatar
            role="img"
            aria-label={getActorName(actor)}
            alt={getActorName(actor)}
            src={avatar || undefined}
            slotProps={img}
            className={clsx(classes[`${size}Avatar`], classes.avatar)}
          >
            {initials}
          </Avatar>
        </Link>}
      {/* Unlinked, MUI's own 40 px unless a size is asked for. */}
      {!linked &&
        <Avatar
          role="img"
          aria-label={getActorName(actor)}
          alt={getActorName(actor)}
          src={avatar || undefined}
          slotProps={img}
          className={size === 'default' ? undefined : classes[`${size}Avatar`]}
        >
          {initials}
        </Avatar>}
    </>
  );
};

ActorAvatar.propTypes = {
  classes: PropTypes.object.isRequired,
  actor: ActorType.isRequired,
  linked: PropTypes.bool,
  size: PropTypes.oneOf(['small', 'large', 'default']),
};

export default withStyles(ActorAvatar, styles);
