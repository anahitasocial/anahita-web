import React, { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';

import i18n from '../../languages';

// The emojis a message has, each once, the most used first, and how many
// reacted in all.
export const summaryOf = (reactions = []) => {
  const counts = new Map();
  reactions.forEach(({ emoji }) => {
    counts.set(emoji, (counts.get(emoji) || 0) + 1);
  });
  const emojis = [...counts.entries()].sort((a, b) => { return b[1] - a[1]; })
    .map(([emoji]) => { return emoji; });
  return { emojis, count: reactions.length };
};

// The reactions to a message, small, under its bubble on its own side: a
// few of the emojis and how many reacted. Tapped, who reacted with what,
// and the viewer's own to take off (the user, 2026-12-26). Nobody is told
// of a reaction.
const Reactions = ({
  reactions, viewerId, nameOf, mine, onUnreact = null,
}) => {
  const [open, setOpen] = useState(false);
  if (!reactions || reactions.length === 0) {
    return null;
  }
  const { emojis, count } = summaryOf(reactions);
  const label = i18n.t('messages:chat.reactions', { count });

  return (
    <>
      <ButtonBase
        onClick={() => { setOpen(true); }}
        aria-label={label}
        sx={{
          alignSelf: mine ? 'flex-end' : 'flex-start',
          mt: -0.5,
          mx: 1,
          px: 1,
          height: 24,
          gap: 0.5,
          borderRadius: 12,
          border: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          fontSize: 14,
          lineHeight: 1,
          zIndex: 1,
        }}
      >
        <Box component="span" aria-hidden>{emojis.slice(0, 3).join('')}</Box>
        {count > 1 &&
          <Box component="span" aria-hidden sx={{ color: 'text.secondary', fontSize: 12 }}>{count}</Box>}
      </ButtonBase>
      <Dialog open={open} onClose={() => { setOpen(false); }} fullWidth maxWidth="xs">
        <DialogTitle>{label}</DialogTitle>
        <List sx={{ pt: 0 }}>
          {reactions.map((reaction) => {
            const own = reaction.personId === viewerId;
            const text = (
              <ListItemText
                primary={own ? i18n.t('messages:chat.you') : nameOf(reaction.personId)}
                secondary={own && onUnreact ? i18n.t('messages:chat.tapToRemove') : null}
              />
            );
            const emoji = <Box component="span" sx={{ fontSize: 24 }}>{reaction.emoji}</Box>;
            return own && onUnreact ? (
              <ListItemButton
                key={reaction.personId}
                onClick={() => { setOpen(false); onUnreact(); }}
              >
                {text}
                {emoji}
              </ListItemButton>
            ) : (
              <ListItem key={reaction.personId}>
                {text}
                {emoji}
              </ListItem>
            );
          })}
        </List>
      </Dialog>
    </>
  );
};

Reactions.propTypes = {
  reactions: PropTypes.arrayOf(PropTypes.shape({
    personId: PropTypes.number.isRequired,
    emoji: PropTypes.string.isRequired,
  })),
  viewerId: PropTypes.number.isRequired,
  // The name of somebody in the chat, by their id.
  nameOf: PropTypes.func.isRequired,
  // Whether the message is the viewer's: on the right.
  mine: PropTypes.bool.isRequired,
  onUnreact: PropTypes.func,
};

export default Reactions;
