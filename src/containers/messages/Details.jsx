import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import AddPersonIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import AdminIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import CopyIcon from '@mui/icons-material/ContentCopy';
import EditIcon from '@mui/icons-material/EditOutlined';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import MoreIcon from '@mui/icons-material/MoreVert';
import PhotoIcon from '@mui/icons-material/PhotoCameraOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import RemoveIcon from '@mui/icons-material/PersonRemoveOutlined';
import TimerIcon from '@mui/icons-material/TimerOutlined';
import TimerOffIcon from '@mui/icons-material/TimerOffOutlined';

import ActorAvatar from '../../components/ActorAvatar';
import DialogConfirm from '../../components/DialogConfirm';
import NewChat from './NewChat';
import ListDialogHeader from '../../components/ListDialogHeader';
import MenuItemLabel from '../../components/MenuItemLabel';
import NodeBody from '../../components/NodeBody';
import messages from '../../utils/messages';
import vanish from '../../utils/vanish';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';
import utils from '../../utils';

const { getAvatarURL, getActorInitials, getURL } = utils.node;

const { MOST } = messages;

const inviteURL = (code) => {
  return `${window.location.origin}/messages/invites/${code}`;
};

// A chat's details: what it is called and its photo, then everybody in it,
// the viewer first, in one flat list; for its admins, adding people, what
// each person is, and the invite link. A chat of two shows only who it is
// with, and what they say of themselves, read from their profile; a chat
// not begun yet (Draft.jsx, id 0) shows the same, and nothing to change.
const Details = ({ chat, onClose, onChange }) => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const isMobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const admin = messages.isAdmin(chat);
  const [name, setName] = useState(chat.name || '');
  const [naming, setNaming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(null);
  const [toRemove, setToRemove] = useState(null);
  const [adding, setAdding] = useState(false);
  const [photoMenuAt, setPhotoMenuAt] = useState(null);
  const [timerAt, setTimerAt] = useState(null);
  const file = useRef(null);
  const people = messages.peopleOf(chat);
  const asking = admin ? messages.askingOf(chat) : [];
  const room = MOST - 1 - people.length;

  const failed = (key = 'messages:details.failed') => {
    dispatch(actions.app.alert.error(i18n.t(key)));
  };

  // Asks, then takes the chat as answered, or reads it again.
  const act = (request, onFail = () => { failed(); }) => {
    setBusy(true);
    return request().then(({ data }) => {
      onChange(data && data.id && data.followers ? data : null);
    }).catch(onFail).finally(() => {
      setBusy(false);
    });
  };

  // The name is text until an admin opens it, then a field with Cancel
  // and Save; a failed save keeps what they wrote.
  const rename = () => {
    const next = name.trim();
    if (next === (chat.name || '')) {
      setNaming(false);
      return;
    }
    act(() => {
      return api.messages.edit(chat.id, next).then((answer) => {
        setNaming(false);
        return answer;
      });
    }, () => { failed('messages:details.notRenamed'); });
  };

  const stopNaming = () => {
    setName(chat.name || '');
    setNaming(false);
  };

  const photo = (event) => {
    const [picked] = event.target.files || [];
    const input = event.target;
    input.value = '';
    if (picked) {
      act(() => { return api.messages.addAvatar(chat.id, picked); }, () => { failed('messages:details.photoFailed'); });
    }
  };

  const role = (person, next) => {
    act(() => { return api.messages.editRole(chat.id, person.id, next); }, (error) => {
      failed(error && error.response && error.response.status === 409 ?
        'messages:details.lastAdmin' : 'messages:details.failed');
    });
  };

  const photoURL = chat.avatarUrls ? getAvatarURL(chat, 'medium') : '';
  const other = messages.otherOf(chat);
  const otherAlias = (other && other.alias) || '';

  // Who they are, in their own words: a chat keeps only their name, alias
  // and photo, so their profile is read for it, by alias as a person is.
  const [bio, setBio] = useState('');
  useEffect(() => {
    if (!otherAlias) {
      return undefined;
    }
    let current = true;
    api.people.read(otherAlias).then(({ data }) => {
      if (current) {
        setBio((data && data.body) || '');
      }
    }).catch(() => {});
    return () => { current = false; };
  }, [otherAlias]);

  const head = other ? (
    <Box sx={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 2,
    }}
    >
      <Avatar alt="" src={getAvatarURL(other, 'medium') || undefined} sx={{ width: 96, height: 96, fontSize: 32 }}>
        {getActorInitials(other)}
      </Avatar>
      <Typography variant="subtitle1" component="p">{other.name}</Typography>
      <Button size="small" component={Link} to={getURL(other)} sx={{ textTransform: 'none' }}>{`@${other.alias}`}</Button>
      {bio &&
        <Box sx={{ alignSelf: 'stretch', px: 3 }}>
          <NodeBody size="body2" contentFilter>{bio}</NodeBody>
        </Box>}
    </Box>
  ) : (
    <Box sx={{
      display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1, py: 2, px: 2,
    }}
    >
      <Avatar alt="" src={photoURL || undefined} sx={{ width: 96, height: 96 }}>
        <PhotoIcon fontSize="large" />
      </Avatar>
      {admin &&
        <>
          <Button
            size="small"
            disabled={busy}
            onClick={(event) => {
              if (photoURL) {
                setPhotoMenuAt(event.currentTarget);
              } else {
                file.current.click();
              }
            }}
          >
            {i18n.t('messages:details.changePhoto')}
          </Button>
          <input ref={file} type="file" accept="image/*" hidden onChange={photo} />
          <Menu
            anchorEl={photoMenuAt}
            open={Boolean(photoMenuAt)}
            onClose={() => { setPhotoMenuAt(null); }}
          >
            <MenuItem onClick={() => { setPhotoMenuAt(null); file.current.click(); }}>
              <MenuItemLabel icon={<PhotoIcon fontSize="small" />}>{i18n.t('messages:details.changePhoto')}</MenuItemLabel>
            </MenuItem>
            <MenuItem
              onClick={() => {
                setPhotoMenuAt(null);
                act(() => { return api.messages.deleteAvatar(chat.id); });
              }}
            >
              <MenuItemLabel icon={<RemoveIcon fontSize="small" />} danger>{i18n.t('messages:details.removePhoto')}</MenuItemLabel>
            </MenuItem>
          </Menu>
        </>}
      {admin && naming &&
        <Box sx={{ width: '100%', mt: 1 }}>
          <TextField
            fullWidth
            autoFocus
            size="small"
            label={i18n.t('messages:details.name')}
            placeholder={i18n.t('messages:details.namePlaceholder')}
            value={name}
            disabled={busy}
            onChange={(event) => { setName(event.target.value); }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                rename();
              } else if (event.key === 'Escape') {
                event.stopPropagation();
                stopNaming();
              }
            }}
            slotProps={{ htmlInput: { maxLength: 100 } }}
          />
          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            <Button fullWidth disabled={busy} onClick={stopNaming}>{i18n.t('actions:cancel')}</Button>
            <Button
              fullWidth
              variant="contained"
              disabled={busy || name.trim() === (chat.name || '')}
              onClick={rename}
            >
              {i18n.t('actions:save')}
            </Button>
          </Box>
        </Box>}
      {admin && !naming &&
        <ButtonBase
          aria-label={i18n.t('messages:details.editName')}
          disabled={busy}
          onClick={() => { setNaming(true); }}
          sx={{
            gap: 1, borderRadius: 1, maxWidth: '100%', justifyContent: 'flex-start',
          }}
        >
          <Typography variant="subtitle1" component="span" noWrap>{messages.titleOf(chat)}</Typography>
          <EditIcon fontSize="small" color="action" />
        </ButtonBase>}
      {!admin &&
        <Typography variant="subtitle1" component="p">{messages.titleOf(chat)}</Typography>}
    </Box>
  );

  const personRow = (person, secondary, action = null) => {
    return (
      <ListItem key={person.id} secondaryAction={action} disablePadding>
        <ListItemButton component={Link} to={getURL(person)}>
          <ListItemAvatar>
            <ActorAvatar actor={person} />
          </ListItemAvatar>
          <ListItemText
            sx={{ minWidth: 0 }}
            primary={person.name || person.alias}
            secondary={secondary}
            slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
          />
        </ListItemButton>
      </ListItem>
    );
  };

  // Vanishing messages (roadmap row 132): who may set the timer sees a
  // button that opens its choices; the others see it only while it is set.
  const vanishAfter = chat.vanishAfter || 0;
  const mayTime = vanish.mayTime(chat);
  const timer = (after) => {
    setTimerAt(null);
    if (after !== vanishAfter) {
      act(() => { return api.messages.editVanish(chat.id, after); }, () => { failed('messages:vanish.failed'); });
    }
  };
  const timerRow = () => {
    const icon = (
      <ListItemAvatar>
        <Avatar sx={{ bgcolor: 'action.selected', color: 'text.primary' }}>
          {vanishAfter ? <TimerIcon /> : <TimerOffIcon />}
        </Avatar>
      </ListItemAvatar>
    );
    const text = <ListItemText primary={i18n.t('messages:vanish.title')} secondary={vanish.said(vanishAfter)} />;
    if (mayTime) {
      return (
        <ListItemButton aria-haspopup="menu" disabled={busy} onClick={(event) => { setTimerAt(event.currentTarget); }}>
          {icon}
          {text}
        </ListItemButton>
      );
    }
    return (
      <ListItem>
        {icon}
        {text}
      </ListItem>
    );
  };

  const stateOf = (person) => {
    if (person.state === 'request') {
      return i18n.t('messages:details.asked');
    }
    return person.role === 'admin' ? i18n.t('messages:details.admin') : `@${person.alias}`;
  };

  const moreFor = (person) => {
    return (
      <IconButton
        edge="end"
        aria-label={i18n.t('actions:more')}
        aria-haspopup="menu"
        onClick={(event) => { setMenu({ at: event.currentTarget, person }); }}
      >
        <MoreIcon />
      </IconButton>
    );
  };

  return (
    <Dialog
      open
      onClose={onClose}
      fullScreen={isMobile}
      fullWidth
      maxWidth="xs"
      aria-labelledby="chat-details-title"
      slotProps={{ paper: { sx: isMobile ? null : { height: 'min(720px, calc(100% - 64px))' } } }}
    >
      <ListDialogHeader id="chat-details-title" title={i18n.t('messages:details.title')} onClose={onClose} />
      <DialogContent dividers sx={{ p: 0 }}>
        {head}
        {chat.id > 0 && chat.direct && chat.state === 'accepted' && !messages.isBlueskyChat(chat) &&
          <List disablePadding>
            <ListItemButton onClick={() => { setAdding(true); }}>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'action.selected', color: 'text.primary' }}><AddPersonIcon /></Avatar>
              </ListItemAvatar>
              <ListItemText primary={i18n.t('messages:details.add')} />
            </ListItemButton>
          </List>}
        {!chat.direct &&
          <List disablePadding subheader={<ListSubheader disableSticky>{i18n.t('messages:followers', { count: people.length + 1 })}</ListSubheader>}>
            {admin && room > 0 &&
              <ListItemButton onClick={() => { setAdding(true); }} disabled={busy}>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'action.selected', color: 'text.primary' }}><AddPersonIcon /></Avatar>
                </ListItemAvatar>
                <ListItemText primary={i18n.t('messages:details.add')} />
              </ListItemButton>}
            {personRow(viewer, admin ? i18n.t('messages:details.admin') : i18n.t('messages:details.you'))}
            {people.map((person) => {
              return personRow(person, stateOf(person), admin ? moreFor(person) : null);
            })}
            {asking.map((person) => {
              return personRow(
                person,
                i18n.t('messages:details.asking'), (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Button
                      size="small"
                      disabled={busy || room <= 0}
                      onClick={() => {
                        act(() => { return api.messages.addFollowers(chat.id, [person.id]); });
                      }}
                    >
                      {i18n.t('messages:details.acceptAsking')}
                    </Button>
                    {moreFor(person)}
                  </Box>
                ),
              );
            })}
            {admin &&
              <ListItem
                secondaryAction={chat.inviteCode ? (
                  <Box sx={{ display: 'flex' }}>
                    <Tooltip title={i18n.t('messages:details.inviteCopy')}>
                      <IconButton
                        aria-label={i18n.t('messages:details.inviteCopy')}
                        onClick={() => {
                          navigator.clipboard.writeText(inviteURL(chat.inviteCode)).then(() => {
                            dispatch(actions.app.alert.success(i18n.t('messages:details.inviteCopied')));
                          }).catch(() => { failed(); });
                        }}
                      >
                        <CopyIcon />
                      </IconButton>
                    </Tooltip>
                    <IconButton
                      edge="end"
                      aria-label={i18n.t('actions:more')}
                      aria-haspopup="menu"
                      onClick={(event) => { setMenu({ at: event.currentTarget, invite: true }); }}
                    >
                      <MoreIcon />
                    </IconButton>
                  </Box>
                ) : (
                  <Button size="small" disabled={busy} onClick={() => { act(() => { return api.messages.addInvite(chat.id); }); }}>
                    {i18n.t('messages:details.inviteMake')}
                  </Button>
                )}
              >
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'action.selected', color: 'text.primary' }}><LinkIcon /></Avatar>
                </ListItemAvatar>
                <ListItemText
                  sx={{ minWidth: 0 }}
                  primary={i18n.t('messages:details.invite')}
                  secondary={chat.inviteCode ? inviteURL(chat.inviteCode) : i18n.t('messages:details.inviteNone')}
                  slotProps={{ secondary: { noWrap: Boolean(chat.inviteCode) } }}
                />
              </ListItem>}
          </List>}
        {chat.id > 0 && !messages.isBlueskyChat(chat) && (mayTime || vanishAfter > 0) &&
          <List disablePadding>{timerRow()}</List>}
      </DialogContent>

      <Menu anchorEl={timerAt} open={Boolean(timerAt)} onClose={() => { setTimerAt(null); }}>
        {vanish.CHOICES.map((after) => {
          return (
            <MenuItem
              key={after}
              selected={after === vanishAfter}
              onClick={() => { timer(after); }}
            >
              <MenuItemLabel
                icon={after ? <TimerIcon fontSize="small" /> : <TimerOffIcon fontSize="small" />}
              >
                {vanish.said(after)}
              </MenuItemLabel>
            </MenuItem>
          );
        })}
      </Menu>

      <Menu anchorEl={menu && menu.at} open={Boolean(menu)} onClose={() => { setMenu(null); }}>
        {menu && menu.invite && [
          <MenuItem key="new" onClick={() => { setMenu(null); act(() => { return api.messages.addInvite(chat.id); }); }}>
            <MenuItemLabel icon={<RefreshIcon fontSize="small" />}>{i18n.t('messages:details.inviteNew')}</MenuItemLabel>
          </MenuItem>,
          <MenuItem key="end" onClick={() => { setMenu(null); act(() => { return api.messages.deleteInvite(chat.id); }); }}>
            <MenuItemLabel icon={<LinkOffIcon fontSize="small" />} danger>{i18n.t('messages:details.inviteEnd')}</MenuItemLabel>
          </MenuItem>,
        ]}
        {menu && menu.person && menu.person.state === 'accepted' &&
          <MenuItem
            onClick={() => {
              const { person } = menu;
              setMenu(null);
              role(person, person.role === 'admin' ? 'follower' : 'admin');
            }}
          >
            <MenuItemLabel icon={<AdminIcon fontSize="small" />}>
              {i18n.t(menu.person.role === 'admin' ? 'messages:details.makeFollower' : 'messages:details.makeAdmin')}
            </MenuItemLabel>
          </MenuItem>}
        {menu && menu.person &&
          <MenuItem
            onClick={() => {
              const { person } = menu;
              setMenu(null);
              setToRemove(person);
            }}
          >
            <MenuItemLabel icon={<RemoveIcon fontSize="small" />} danger>{i18n.t('messages:details.remove')}</MenuItemLabel>
          </MenuItem>}
      </Menu>

      <DialogConfirm
        open={Boolean(toRemove)}
        onClose={() => { setToRemove(null); }}
        onConfirm={() => {
          const person = toRemove;
          setToRemove(null);
          act(() => { return api.messages.deleteFollower(chat.id, person.id); });
        }}
        title={toRemove ? i18n.t('messages:details.removeTitle', { name: toRemove.name || toRemove.alias }) : ''}
        message={i18n.t('messages:details.removeMessage')}
        confirm={i18n.t('messages:details.remove')}
      />

      <NewChat
        chat={chat}
        open={adding}
        onClose={() => { setAdding(false); }}
        onAdded={onChange}
      />
    </Dialog>
  );
};

Details.propTypes = {
  chat: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  // Given the chat as it is now, or null to read it again.
  onChange: PropTypes.func.isRequired,
};

export default Details;
