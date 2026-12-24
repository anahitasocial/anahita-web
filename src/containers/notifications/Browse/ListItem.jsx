import React, { useState } from 'react';
import PropTypes from 'prop-types';

import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import useMediaQuery from '@mui/material/useMediaQuery';

import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import MarkReadIcon from '@mui/icons-material/DoneAll';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import NotifyOffIcon from '@mui/icons-material/NotificationsOffOutlined';
import i18n from '../../../languages';
import api from '../../../api';

import ActorAvatar from '../../../components/ActorAvatar';
import MenuItemLabel from '../../../components/MenuItemLabel';
import ControlInviteAnswer from '../../controls/InviteAnswer';
import NotificationActions from './Actions';
import NotificationMessage, { decisionWhy } from './NotificationMessage';

import NotificationType from '../../../proptypes/Notification';
import timeAgo from '../../../utils/timeAgo';

// Read by a screen reader and not seen: the dot says it to the eye.
const unseen = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
};

const NotificationListItem = ({
  item,
  handleEdit,
  handleDelete,
  handleOpen,
  compact = false,
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  // On a mobile, + Follow back and Reply are on the line of its time, where
  // there is room, and not at the row's end, which leaves the words two or
  // three to a line (the user, 2026-12-13).
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const subject = item.subject || {};
  const target = item.target || {};
  // Turn off, on news of a post on a profile the reader is told of (roadmap
  // row 146): their subscription to it ends, the follow stays, and Undo
  // makes it again.
  const [isOff, setIsOff] = useState(false);
  const [said, setSaid] = useState('');
  const canTurnOff = !isOff && (item.actions || []).includes('notify_off') && target.id > 0;
  const named = target.name || subject.name || '';
  const turnOff = () => {
    api.notificationsSub.deleteItem({ id: target.id }).then(() => {
      setIsOff(true);
      setSaid(i18n.t('notifications:turnedOff', { name: named }));
    }).catch(() => {
      setSaid(i18n.t('notifications:turnOffFailed'));
    });
  };
  const undo = () => {
    setSaid('');
    api.notificationsSub.add({ id: target.id }).then(() => {
      setIsOff(false);
    }).catch(() => {
      // It stays off; the profile's Following menu turns it on again.
    });
  };

  return (
    <>
      <ListItem
        divider
      // Opened, by any of its links, it is read (roadmap row 97): seeing it
      // in the list is not reading it.
        onClickCapture={(event) => {
          if (!item.isRead && event.target.closest && event.target.closest('a')) {
            handleOpen(item);
          }
        }}
        secondaryAction={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
            {/* + Follow back or Reply, small, at the row's end, so that
                the row is as high as one with no button (the user,
                2026-12-13). */}
            {!mobile && <NotificationActions item={item} onActed={handleOpen} at="end" />}
            <Badge
              color="primary"
              variant="dot"
              invisible={item.isRead}
            />
            <IconButton
              edge="end"
              aria-label={i18n.t('actions:more')}
              onClick={(event) => {
                return setAnchorEl(event.currentTarget);
              }}
              size="large"
            >
              <MoreVertIcon />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => {
                return setAnchorEl(null);
              }}
            >
              <MenuItem
                onClick={() => {
                  setAnchorEl(null);
                  handleEdit(item);
                }}
                disabled={item.isRead}
              >
                <MenuItemLabel icon={<MarkReadIcon fontSize="small" />}>
                  {i18n.t('notifications:markRead')}
                </MenuItemLabel>
              </MenuItem>
              {canTurnOff &&
              <MenuItem
                onClick={() => {
                  setAnchorEl(null);
                  turnOff();
                }}
              >
                <MenuItemLabel icon={<NotifyOffIcon fontSize="small" />}>
                  {i18n.t('notifications:turnOff')}
                </MenuItemLabel>
              </MenuItem>}
              <MenuItem
                onClick={() => {
                  setAnchorEl(null);
                  handleDelete(item);
                }}
              >
                <MenuItemLabel icon={<DeleteIcon fontSize="small" />} danger>
                  {i18n.t('actions:delete')}
                </MenuItemLabel>
              </MenuItem>
            </Menu>
          </Box>
      }
      >
        {/* In the popup, 40 pixels, MUI's own Avatar size, as in a card
          or a dialog; on the Notifications page, in the main column, 48,
          as a profile's photo is elsewhere there (the user, 2026-12-13). */}
        <ListItemAvatar
          sx={{
            minWidth: compact ? 56 : 64,
            '& > .MuiAvatar-root, & > a > .MuiAvatar-root': {
              width: compact ? 40 : 48,
              height: compact ? 40 : 48,
              fontSize: compact ? 16 : 20,
            },
          }}
        >
          {item.others && item.others.length > 0 ?
          // Several: in a row, each a little over the one after it, the
          // newest on top.
            <Box sx={{ display: 'flex', pr: 1 }}>
              {[subject, ...item.others].slice(0, 3).map((actor, index) => {
                return (
                  <Box
                    key={`grouped-${item.id}-${actor.id}`}
                    sx={{
                      position: 'relative',
                      zIndex: 3 - index,
                      ml: index === 0 ? 0 : -1,
                      borderRadius: '50%',
                      border: 2,
                      borderColor: 'background.paper',
                    }}
                  >
                    <ActorAvatar actor={actor} linked={Boolean(actor.id)} size="small" />
                  </Box>
                );
              })}
            </Box> :
            <ActorAvatar
              actor={subject}
              linked={Boolean(subject.id)}
            />}
        </ListItemAvatar>
        <ListItemText
          primary={
            <>
              {!item.isRead &&
              <Box component="span" sx={unseen}>
                {`${i18n.t('notifications:unread')}: `}
              </Box>}
              <NotificationMessage notification={item} />
            </>
        }
          secondary={
            <>
              {/* Why the administrators decided, in two lines at most. */}
              {decisionWhy(item) &&
              <Box
                component="span"
                sx={{
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {decisionWhy(item)}
              </Box>}
              {mobile ?
                <Box
                  component="span"
                  sx={{
                    display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1,
                  }}
                >
                  {timeAgo(item.createdAt)}
                  {/* Its words' height, so the line is no higher for it. */}
                  <Box component="span" sx={{ display: 'inline-flex', my: -1 }}>
                    <NotificationActions item={item} onActed={handleOpen} at="end" />
                  </Box>
                </Box> :
                timeAgo(item.createdAt)}
              {/* An invitation is answered from where it is read. */}
              {item.type === 'actor_invite' && target.id &&
              <Box component="span" sx={{ display: 'block', pt: 1, maxWidth: 320 }}>
                <ControlInviteAnswer actor={target} />
              </Box>}
              {/* A pair to answer with, under the words. */}
              <NotificationActions item={item} onActed={handleOpen} />
            </>
        }
        // The buttons are not text, so the line that holds them is not a
        // paragraph.
          slotProps={{
            // Two lines at most, so that a long one is as high as the
            // rest (the user, 2026-12-13).
            primary: {
              sx: {
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              },
            },
            secondary: { component: 'div' },
          }}
        />
      </ListItem>
      {/* Outside the row, which would hold it in its corner. */}
      <Snackbar
        open={Boolean(said)}
        autoHideDuration={6000}
        onClose={() => {
          setSaid('');
        }}
        message={said}
        action={isOff ?
          <Button color="inherit" size="small" onClick={undo}>
            {i18n.t('notifications:undo')}
          </Button> :
          null}
      />
    </>
  );
};

NotificationListItem.propTypes = {
  item: NotificationType.isRequired,
  handleEdit: PropTypes.func.isRequired,
  handleDelete: PropTypes.func.isRequired,
  handleOpen: PropTypes.func.isRequired,
  // In the popup: a smaller photo.
  compact: PropTypes.bool,
};

export default NotificationListItem;
