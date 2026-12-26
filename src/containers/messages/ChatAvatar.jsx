import React from 'react';
import PropTypes from 'prop-types';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';

import messages from '../../utils/messages';
import utils from '../../utils';

const { getAvatarURL, getActorInitials } = utils.node;

const SIZES = { small: 40, default: 48 };

// The picture a chat is known by: the other person's in a chat of two, the
// chat's own photo when it has one, or two of the people in it, one over
// the other, as a chat of several has no face of its own.
const ChatAvatar = ({ chat, size = 'default' }) => {
  const side = SIZES[size] || SIZES.default;
  const other = messages.otherOf(chat);

  if (other) {
    return (
      <Avatar
        alt=""
        src={getAvatarURL(other, 'small') || undefined}
        sx={{ width: side, height: side }}
      >
        {getActorInitials(other)}
      </Avatar>
    );
  }

  const photo = chat.avatarUrls ? getAvatarURL(chat, 'small') : '';
  if (photo) {
    return <Avatar alt="" src={photo} sx={{ width: side, height: side }} />;
  }

  const people = messages.peopleOf(chat).slice(0, 2);
  if (people.length < 2) {
    const person = people[0];
    return (
      <Avatar
        alt=""
        src={(person && getAvatarURL(person, 'small')) || undefined}
        sx={{ width: side, height: side }}
      >
        {person ? getActorInitials(person) : null}
      </Avatar>
    );
  }

  // Two, each two-thirds the size, the second over the first's corner,
  // ringed in the paper's colour so that the two read apart.
  const inner = Math.round(side * 0.68);
  const ring = (theme) => {
    return {
      width: inner, height: inner, fontSize: inner * 0.4, border: `2px solid ${theme.palette.background.paper}`,
    };
  };
  return (
    <Box
      sx={{
        position: 'relative', width: side, height: side, flexShrink: 0,
      }}
      aria-hidden
    >
      {people.map((person, index) => {
        return (
          <Avatar
            key={person.id}
            alt=""
            src={getAvatarURL(person, 'small') || undefined}
            sx={(theme) => {
              return {
                ...ring(theme),
                position: 'absolute',
                ...(index === 0 ? { top: 0, left: 0 } : { bottom: 0, right: 0 }),
              };
            }}
          >
            {getActorInitials(person)}
          </Avatar>
        );
      })}
    </Box>
  );
};

ChatAvatar.propTypes = {
  chat: PropTypes.object.isRequired,
  size: PropTypes.oneOf(['small', 'default']),
};

export default ChatAvatar;
