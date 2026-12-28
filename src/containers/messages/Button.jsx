import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import Badge from '@mui/material/Badge';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import MessagesIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';

import useUnreadCount from '../notifications/useUnreadCount';
import { total } from '../../reducers/messagesUnread';
import messageSounds from '../../utils/messageSounds';

import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';

// Every 30 to 60 seconds while the page is looked at, never while it is
// hidden (anahita-services docs/plans/done/direct-messages.md, Part 3, item 12).
const WAITS = [30000, 45000, 60000];

// The longest wait between two counts: a chime the open chat played within
// it was for what the count now shows.
const QUIET_MS = 60000;

// Messages, in the top bar beside the bell, and on a mobile in the bar at
// the foot of the screen: what waits there counted at its corner, and the
// way to it. A new message is told here and only here: it is not a
// notification (roadmap row 123; in the bar, 2026-12-26).
const MessagesButton = ({ inBar = false, ...inBarProps }) => {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const unread = useSelector((state) => { return state.messagesUnread; });
  const count = total(unread);
  const counted = useRef(null);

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
      // More waiting than at the last count: the received chime, unless a
      // chat that is open has just played it for the same message.
      // The first count, as the page opens, is only where to start from.
      const now = total(counts || {});
      if (counted.current !== null && now > counted.current) {
        messageSounds.play('received', { unless: QUIET_MS });
      }
      counted.current = now;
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

  const icon = (
    <Badge badgeContent={count} color="secondary">
      <MessagesIcon />
    </Badge>
  );

  // In the bar at the foot of a mobile's screen (MobileBar.jsx), a
  // BottomNavigationAction, given what the bar gives each of its actions.
  if (inBar) {
    return (
      <BottomNavigationAction
        {...inBarProps}
        component={Link}
        to="/messages"
        label={i18n.t('messages:title')}
        aria-label={label}
        icon={icon}
      />
    );
  }

  return (
    <Tooltip title={i18n.t('messages:title')}>
      <IconButton
        color="inherit"
        component={Link}
        to="/messages"
        aria-label={label}
        aria-current={pathname.startsWith('/messages') ? 'page' : undefined}
      >
        {icon}
      </IconButton>
    </Tooltip>
  );
};

MessagesButton.propTypes = {
  // In the bar at the foot of a mobile's screen.
  inBar: PropTypes.bool,
};

export default MessagesButton;
