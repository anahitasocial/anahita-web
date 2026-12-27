import React, { useState } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import FlagIcon from '@mui/icons-material/FlagOutlined';
import RemoveIcon from '@mui/icons-material/VisibilityOffOutlined';
import ReplyIcon from '@mui/icons-material/Reply';

import EmojiPicker from '../../components/EmojiPicker';
import MenuItemLabel from '../../components/MenuItemLabel';
import i18n from '../../languages';

// The reactions a tap away, as messaging apps have them: love, yes, no,
// funny, surprised, sad (2026-12-27); any other from the picker behind +.
export const QUICK = ['❤️', '👍', '👎', '😂', '😮', '😢'];

// What can be done with a message, opened by the ⋮ beside it: when it was sent,
// a row of reactions with the viewer's own marked, then Reply, Copy text,
// and Remove and Report for somebody else's, or Delete, last and in red,
// for one's own.
const MessageMenu = ({
  anchorEl,
  open,
  onClose,
  createdAt,
  side = 'left',
  mine = '',
  onReact = null,
  onReply = null,
  onCopy = null,
  onRemove = null,
  onReport = null,
  onDelete = null,
}) => {
  const [picking, setPicking] = useState(false);
  const when = moment(createdAt);
  const close = (then) => {
    return () => {
      onClose();
      then();
    };
  };
  const react = (emoji) => {
    setPicking(false);
    onClose();
    // The same again takes it off.
    onReact(emoji === mine ? null : emoji);
  };

  return (
    <>
      <Menu
        anchorEl={anchorEl}
        open={open && !picking}
        onClose={onClose}
        // Under the ⋮, reaching over its bubble, so that it stays in view.
        anchorOrigin={{ vertical: 'bottom', horizontal: side }}
        transformOrigin={{ vertical: 'top', horizontal: side }}
      >
        <Typography
          variant="caption"
          color="textSecondary"
          component="time"
          dateTime={when.toISOString()}
          sx={{ display: 'block', px: 2, pb: 1 }}
        >
          {i18n.t('messages:chat.sentAt', { when: when.format('llll') })}
        </Typography>
        {onReact &&
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 0.5, px: 1, pb: 1,
          }}
          >
            {QUICK.map((emoji) => {
              return (
                <ButtonBase
                  key={emoji}
                  aria-label={emoji}
                  aria-pressed={emoji === mine}
                  onClick={() => { react(emoji); }}
                  sx={{
                    width: 40,
                    height: 40,
                    fontSize: 24,
                    borderRadius: '50%',
                    bgcolor: emoji === mine ? 'action.selected' : 'transparent',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  {emoji}
                </ButtonBase>
              );
            })}
            <IconButton
              aria-label={i18n.t('messages:chat.moreReactions')}
              title={i18n.t('messages:chat.moreReactions')}
              onClick={() => { setPicking(true); }}
              sx={{ width: 40, height: 40, bgcolor: mine && !QUICK.includes(mine) ? 'action.selected' : 'action.hover' }}
            >
              {mine && !QUICK.includes(mine) ?
                <Box component="span" sx={{ fontSize: 24, lineHeight: 1 }}>{mine}</Box> :
                <AddIcon />}
            </IconButton>
          </Box>}
        {onReact && <Divider />}
        {onReply &&
          <MenuItem onClick={close(onReply)}>
            <MenuItemLabel icon={<ReplyIcon fontSize="small" />}>{i18n.t('messages:chat.reply')}</MenuItemLabel>
          </MenuItem>}
        {onCopy &&
          <MenuItem onClick={close(onCopy)}>
            <MenuItemLabel icon={<ContentCopyIcon fontSize="small" />}>{i18n.t('messages:chat.copy')}</MenuItemLabel>
          </MenuItem>}
        {onRemove &&
          <MenuItem onClick={close(onRemove)}>
            <MenuItemLabel icon={<RemoveIcon fontSize="small" />}>{i18n.t('messages:chat.remove')}</MenuItemLabel>
          </MenuItem>}
        {onReport &&
          <MenuItem onClick={close(onReport)}>
            <MenuItemLabel icon={<FlagIcon fontSize="small" />}>{i18n.t('messages:chat.report')}</MenuItemLabel>
          </MenuItem>}
        {onDelete &&
          <MenuItem onClick={close(onDelete)}>
            <MenuItemLabel danger icon={<DeleteIcon fontSize="small" />}>{i18n.t('messages:chat.delete')}</MenuItemLabel>
          </MenuItem>}
      </Menu>
      {onReact &&
        <EmojiPicker
          anchorEl={anchorEl}
          open={open && picking}
          onClose={() => { setPicking(false); onClose(); }}
          onPick={react}
        />}
    </>
  );
};

MessageMenu.propTypes = {
  anchorEl: PropTypes.object,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  createdAt: PropTypes.string,
  // The edge of the ⋮ it lines up with: 'left' for the viewer's
  // messages, whose ⋮ is at the bubble's left.
  side: PropTypes.oneOf(['left', 'right']),
  // The viewer's own reaction, or ''.
  mine: PropTypes.string,
  // Given the emoji, or null to take the viewer's off.
  onReact: PropTypes.func,
  onReply: PropTypes.func,
  onCopy: PropTypes.func,
  onRemove: PropTypes.func,
  onReport: PropTypes.func,
  onDelete: PropTypes.func,
};

export default MessageMenu;
