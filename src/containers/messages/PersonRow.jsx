import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

import ChatAvatar from './ChatAvatar';
import messages from '../../utils/messages';
import federation from '../../utils/federation';
import i18n from '../../languages';

// One person to write to, in New message and under the chats: their
// picture, name and handle. One who can't be messaged is drawn quieter,
// and says so after the handle, as an app for messages has it, so that a
// search does not seem to have missed them. Ticked, when people are
// chosen for a chat of several (`checked`).
const PersonRow = ({
  person, onChoose, checked = null, selected = false, cannot = false, inset = 2,
}) => {
  const label = person.name || person.alias;
  return (
    <ListItem disablePadding>
      <ListItemButton
        selected={selected}
        disabled={cannot}
        onClick={() => { onChoose(person); }}
        sx={{ px: inset }}
      >
        <ListItemAvatar>
          <ChatAvatar chat={messages.draftOf([person])} />
        </ListItemAvatar>
        <ListItemText
          primary={label}
          secondary={
            <Box component="span" sx={{ display: 'flex', gap: 0.5, minWidth: 0 }}>
              <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {federation.displayHandle(person)}
              </Box>
              {cannot &&
                <Typography component="span" variant="body2" sx={{ flexShrink: 0 }}>
                  {i18n.t('messages:write.cannot')}
                </Typography>}
            </Box>
          }
          slotProps={{ primary: { noWrap: true }, secondary: { component: 'span' } }}
          sx={{ minWidth: 0 }}
        />
        {checked !== null &&
          <Checkbox
            edge="end"
            tabIndex={-1}
            disableRipple
            checked={checked}
            slotProps={{ input: { 'aria-label': label } }}
          />}
      </ListItemButton>
    </ListItem>
  );
};

PersonRow.propTypes = {
  person: PropTypes.object.isRequired,
  onChoose: PropTypes.func.isRequired,
  // Whether they are ticked; left out, a tap opens a chat.
  checked: PropTypes.bool,
  // Their chat, not begun yet, is open beside the list.
  selected: PropTypes.bool,
  // They take no messages from the viewer, or are where messages do not
  // reach yet.
  cannot: PropTypes.bool,
  // The row's padding, in 8 pixels: its container's.
  inset: PropTypes.number,
};

export default PersonRow;
