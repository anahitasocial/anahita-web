import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import MessagesIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';

import useUnreadCount from '../notifications/useUnreadCount';
import { total } from '../../reducers/messagesUnread';

import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';

// Every 30 to 60 seconds while the page is looked at, never while it is
// hidden (anahita-services docs/plans/direct-messages.md, Part 3, item 12).
const WAITS = [30000, 45000, 60000];

// Messages, in the top bar beside the bell: what waits there counted at its
// corner, and the way to it. A new message is told here and only here: it
// is not a notification (roadmap row 123).
const MessagesButton = () => {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const unread = useSelector((state) => { return state.messagesUnread; });
  const count = total(unread);

  useUnreadCount({
    name: 'messages',
    waits: WAITS,
    ask: () => {
      return api.messages.unread().then(({ data }) => {
        const counts = data || {};
        return {
          count: counts,
          newestAt: `${counts.chats}.${counts.requests}.${counts.asking}`,
        };
      });
    },
    onCount: (counts) => {
      dispatch(actions.messagesUnread.set(counts || {}));
    },
  });

  // Signed out, the count goes with the session.
  useEffect(() => {
    return () => {
      dispatch(actions.messagesUnread.reset());
    };
  }, []);

  const label = count > 0 ?
    i18n.t('messages:icon', { count }) :
    i18n.t('messages:title');

  return (
    <Tooltip title={i18n.t('messages:title')}>
      <IconButton
        color="inherit"
        component={Link}
        to="/messages"
        aria-label={label}
        aria-current={pathname.startsWith('/messages') ? 'page' : undefined}
      >
        <Badge badgeContent={count} color="secondary">
          <MessagesIcon />
        </Badge>
      </IconButton>
    </Tooltip>
  );
};

export default MessagesButton;
