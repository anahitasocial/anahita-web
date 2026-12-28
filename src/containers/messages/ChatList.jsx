import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import InfiniteScroll from 'react-infinite-scroll-component';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CardHeader from '@mui/material/CardHeader';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import BackIcon from '@mui/icons-material/ArrowBack';
import ChevronIcon from '@mui/icons-material/ChevronRight';
import ChatIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import ReadIcon from '@mui/icons-material/DoneAll';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import SoundOnIcon from '@mui/icons-material/VolumeUpOutlined';
import SoundOffIcon from '@mui/icons-material/VolumeOffOutlined';

import ChatAvatar from './ChatAvatar';
import NetworkMarks from './NetworkMarks';
import actions from '../../actions';
import MenuItemLabel from '../../components/MenuItemLabel';
import Progress from '../../components/Progress';
import messages from '../../utils/messages';
import messageSounds from '../../utils/messageSounds';
import federation from '../../utils/federation';
import api from '../../api';
import i18n from '../../languages';

const LIMIT = 30;

// One chat in the list, as an app for messages has it: its picture; what
// it is called, with when beside it and where it reaches beyond this
// server (NetworkMarks); for a chat of two, the other person's handle,
// so that two of one name can be told apart; and its newest message, in
// up to two lines. Unread, its title is heavier and a dot sits at the end
// of the first line; nothing else changes.
const ChatRow = ({ chat, viewer, selected }) => {
  const when = chat.updatedAt || chat.createdAt;
  const other = messages.otherOf(chat);
  const handle = other ? federation.displayHandle(other) : '';
  return (
    <ListItemButton
      component={Link}
      to={`/messages/${chat.id}`}
      selected={selected}
      aria-current={selected ? 'page' : undefined}
      sx={{ py: 1, gap: 0, alignItems: 'flex-start' }}
    >
      <ListItemAvatar sx={{ minWidth: 64, mt: 0.5 }}>
        <ChatAvatar chat={chat} />
      </ListItemAvatar>
      <ListItemText
        sx={{ minWidth: 0, my: 0 }}
        primary={
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography
              component="span"
              variant="body1"
              noWrap
              sx={{ minWidth: 0, fontWeight: chat.unread ? 600 : 500 }}
            >
              {messages.titleOf(chat)}
            </Typography>
            <NetworkMarks chat={chat} />
            <Typography
              component="span"
              variant="body2"
              color="textSecondary"
              sx={{ flexShrink: 0 }}
            >
              {messages.shortWhen(when)}
            </Typography>
            <Box component="span" sx={{ flexGrow: 1 }} />
            {chat.unread &&
              <Box
                component="span"
                role="img"
                aria-label={i18n.t('messages:unread')}
                sx={{
                  width: 8, height: 8, borderRadius: '50%', bgcolor: 'secondary.main', flexShrink: 0, alignSelf: 'center',
                }}
              />}
          </Box>
        }
        secondary={
          <>
            {handle &&
              <Typography component="span" variant="body2" color="textSecondary" noWrap sx={{ display: 'block' }}>
                {handle}
              </Typography>}
            <Typography
              component="span"
              variant="body2"
              color={chat.unread ? 'textPrimary' : 'textSecondary'}
              sx={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                overflowWrap: 'anywhere',
              }}
            >
              {messages.previewOf(chat, viewer)}
            </Typography>
          </>
        }
        slotProps={{ secondary: { component: 'span' } }}
      />
    </ListItemButton>
  );
};

ChatRow.propTypes = {
  chat: PropTypes.object.isRequired,
  viewer: PropTypes.object.isRequired,
  selected: PropTypes.bool.isRequired,
};

// The viewer's chats, newest first, or the requests waiting for them
// (`requests`). The list is read again whenever the count in the top bar
// moves, which is when something new came in.
const ChatList = ({
  requests = false,
  selectedId = 0,
  scrollId = '',
  onAdd,
  refreshKey = 0,
}) => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const unread = useSelector((state) => { return state.messagesUnread; });
  const [chats, setChats] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);
  // Signed in before messages were offered: their token lacks the scopes.
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [menuAt, setMenuAt] = useState(null);
  const [sounds, setSounds] = useState(messageSounds.isOn);
  const dispatch = useDispatch();
  const asked = useRef(0);

  // Mark all as read: every chat accepted, requests left as they are.
  const markAllRead = () => {
    setMenuAt(null);
    setChats((before) => { return before.map((chat) => { return { ...chat, unread: false }; }); });
    api.messages.markAllRead().finally(() => {
      dispatch(actions.messagesUnread.refresh());
    });
  };

  // A message's sounds, on or off in this browser (utils/messageSounds.js);
  // turned on, the tick is heard at once.
  const toggleSounds = () => {
    setMenuAt(null);
    const on = !sounds;
    messageSounds.setOn(on);
    setSounds(on);
    if (on) {
      messageSounds.play('sent', { unless: 0 });
    }
  };

  const load = (start) => {
    asked.current += 1;
    const mine = asked.current;
    return api.messages.browse({
      state: requests ? 'request' : 'accepted', start, limit: LIMIT,
    }).then(({ data }) => {
      if (mine !== asked.current) {
        return;
      }
      const page = data.data || [];
      setChats((before) => {
        if (start === 0) {
          return page;
        }
        const known = new Set(before.map((chat) => { return chat.id; }));
        return [...before, ...page.filter((chat) => { return !known.has(chat.id); })];
      });
      setHasMore(page.length === LIMIT);
      setHasFailed(false);
    }).catch((error) => {
      if (mine === asked.current) {
        setHasFailed(true);
        setNeedsSignIn(messages.isMissingScope(error));
      }
    }).finally(() => {
      if (mine === asked.current) {
        setIsLoading(false);
      }
    });
  };

  useEffect(() => {
    setIsLoading(true);
    setChats([]);
    load(0);
  }, [requests]);

  // Something new, or read: the first page again.
  useEffect(() => {
    if (!isLoading) {
      load(0);
    }
  }, [unread.chats, unread.requests, unread.asking, refreshKey]);

  // As tall as a chat's bar beside it, with the same line under it.
  const bar = {
    height: messages.HEADER_HEIGHT,
    py: 0,
    borderBottom: 1,
    borderColor: 'divider',
    '& .MuiCardHeader-action': { alignSelf: 'center', m: 0 },
  };
  const header = requests ? (
    <CardHeader
      sx={bar}
      avatar={
        <IconButton component={Link} to="/messages" edge="start" aria-label={i18n.t('messages:back')}>
          <BackIcon />
        </IconButton>
      }
      title={i18n.t('messages:requests')}
      slotProps={{ title: { variant: 'h6', component: 'h1' } }}
    />
  ) : (
    <CardHeader
      sx={bar}
      title={i18n.t('messages:title')}
      slotProps={{ title: { variant: 'h6', component: 'h1' } }}
      action={
        <>
          <Tooltip title={i18n.t('messages:options')}>
            <IconButton
              onClick={(event) => { setMenuAt(event.currentTarget); }}
              aria-label={i18n.t('messages:options')}
              aria-haspopup="menu"
            >
              <SettingsIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title={i18n.t('messages:add')}>
            <IconButton onClick={onAdd} aria-label={i18n.t('messages:add')}>
              <AddIcon />
            </IconButton>
          </Tooltip>
          <Menu
            anchorEl={menuAt}
            open={Boolean(menuAt)}
            onClose={() => { setMenuAt(null); }}
          >
            <MenuItem onClick={markAllRead} disabled={!unread.chats}>
              <MenuItemLabel icon={<ReadIcon fontSize="small" />}>
                {i18n.t('messages:markAllRead')}
              </MenuItemLabel>
            </MenuItem>
            <MenuItem onClick={toggleSounds}>
              <MenuItemLabel icon={sounds ? <SoundOffIcon fontSize="small" /> : <SoundOnIcon fontSize="small" />}>
                {i18n.t(sounds ? 'messages:soundsOff' : 'messages:soundsOn')}
              </MenuItemLabel>
            </MenuItem>
            <MenuItem
              component={Link}
              to={`/people/${viewer.alias}/settings/access#messages`}
              onClick={() => { setMenuAt(null); }}
            >
              <MenuItemLabel icon={<SettingsIcon fontSize="small" />}>
                {i18n.t('messages:settingsLink')}
              </MenuItemLabel>
            </MenuItem>
          </Menu>
        </>
      }
    />
  );

  return (
    <Box>
      {header}
      {requests &&
        <Typography variant="body2" color="textSecondary" sx={{ px: 2, pb: 1 }}>
          {i18n.t('messages:requestsAbout')}
        </Typography>}
      {!requests && unread.requests > 0 &&
        <ListItemButton component={Link} to="/messages/requests" sx={{ py: 1 }}>
          <ListItemText primary={i18n.t('messages:requests')} />
          <Typography variant="body2" color="textSecondary" sx={{ mr: 1 }}>
            {unread.requests}
          </Typography>
          <ChevronIcon color="action" />
        </ListItemButton>}
      {isLoading && <Progress />}
      {!isLoading && needsSignIn &&
        <Box sx={{ px: 2, py: 3 }}>
          <Typography variant="body2" color="textSecondary">
            {i18n.t('messages:signInAgain')}
          </Typography>
          <Button
            variant="contained"
            fullWidth
            sx={{ mt: 2 }}
            onClick={() => { dispatch(actions.session.deleteItem()); }}
          >
            {i18n.t('messages:signInAgainAction')}
          </Button>
        </Box>}
      {!isLoading && hasFailed && !needsSignIn && chats.length === 0 &&
        <Typography color="error" role="alert" variant="body2" sx={{ px: 2, py: 3 }}>
          {i18n.t('messages:failed')}
        </Typography>}
      {!isLoading && !hasFailed && chats.length === 0 && requests &&
        <Typography color="textSecondary" variant="body2" sx={{ px: 2, pt: 3, pb: 1 }}>
          {i18n.t('messages:emptyRequests')}
        </Typography>}
      {!isLoading && !hasFailed && chats.length === 0 && !requests &&
        <Box sx={{ px: 2, py: 5, textAlign: 'center' }}>
          <ChatIcon color="action" sx={{ fontSize: 40 }} />
          <Typography variant="subtitle1" component="h2" sx={{ mt: 1 }}>
            {i18n.t('messages:empty')}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {i18n.t('messages:emptyAbout')}
          </Typography>
          <Button variant="contained" fullWidth sx={{ mt: 3 }} onClick={onAdd}>
            {i18n.t('messages:add')}
          </Button>
        </Box>}
      {chats.length > 0 &&
        <InfiniteScroll
          dataLength={chats.length}
          next={() => { return load(chats.length); }}
          hasMore={hasMore}
          loader={<Progress key="more" />}
          scrollableTarget={scrollId || undefined}
          style={{ overflow: 'visible' }}
        >
          <List disablePadding>
            {chats.map((chat) => {
              return (
                <ChatRow
                  key={chat.id}
                  chat={chat}
                  viewer={viewer}
                  selected={chat.id === selectedId}
                />
              );
            })}
          </List>
        </InfiniteScroll>}
    </Box>
  );
};

ChatList.propTypes = {
  requests: PropTypes.bool,
  selectedId: PropTypes.number,
  scrollId: PropTypes.string,
  onAdd: PropTypes.func.isRequired,
  refreshKey: PropTypes.number,
};

export default ChatList;
