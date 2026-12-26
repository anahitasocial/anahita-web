import React, { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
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
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import MoreIcon from '@mui/icons-material/MoreVert';
import PhotoIcon from '@mui/icons-material/PhotoCameraOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import RemoveIcon from '@mui/icons-material/PersonRemoveOutlined';

import ActorAvatar from '../../components/ActorAvatar';
import DialogConfirm from '../../components/DialogConfirm';
import useOpenWith from './useOpenWith';
import ListDialogHeader from '../../components/ListDialogHeader';
import MenuItemLabel from '../../components/MenuItemLabel';
import NodesField from '../../components/NodesField';
import messages from '../../utils/messages';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';
import utils from '../../utils';

const { getAvatarURL, getActorInitials, getURL } = utils.node;

// A chat has ten people at most, the viewer among them.
const MOST = 10;

const inviteURL = (code) => {
  return `${window.location.origin}/messages/invites/${code}`;
};

// A chat's details: what it is called and its photo, then everybody in it,
// the viewer first, in one flat list; for its admins, adding people, what
// each person is, and the invite link. A chat of two shows only who it is
// with.
const Details = ({ chat, onClose, onChange }) => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const isMobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const admin = messages.isAdmin(chat);
  const [name, setName] = useState(chat.name || '');
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(null);
  const [toRemove, setToRemove] = useState(null);
  const [adding, setAdding] = useState(false);
  const [chosen, setChosen] = useState([]);
  const [photoMenuAt, setPhotoMenuAt] = useState(null);
  const file = useRef(null);
  const people = messages.peopleOf(chat);
  const asking = admin ? messages.askingOf(chat) : [];
  const room = MOST - 1 - people.length;
  const openWith = useOpenWith();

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

  const rename = () => {
    const next = name.trim();
    if (next === (chat.name || '')) {
      return;
    }
    act(() => { return api.messages.edit(chat.id, next); }, () => {
      setName(chat.name || '');
      failed('messages:details.notRenamed');
    });
  };

  const photo = (event) => {
    const [picked] = event.target.files || [];
    const input = event.target;
    input.value = '';
    if (picked) {
      act(() => { return api.messages.addAvatar(chat.id, picked); }, () => { failed('messages:details.photoFailed'); });
    }
  };

  const add = () => {
    const ids = chosen.map((person) => { return person.id; });
    setAdding(false);
    setChosen([]);
    // Nobody is added to a chat of two: a third person makes a new chat,
    // and this one stays as it is (message-service, docs/messages.md).
    if (chat.direct) {
      onClose();
      openWith([...people, ...chosen]);
      return;
    }
    act(() => { return api.messages.addFollowers(chat.id, ids); }, (error) => {
      const refused = error && error.response && error.response.data && error.response.data.error;
      failed(refused === 'full' ? 'messages:details.full' : 'messages:details.notAdded');
    });
  };

  const role = (person, next) => {
    act(() => { return api.messages.editRole(chat.id, person.id, next); }, (error) => {
      failed(error && error.response && error.response.status === 409 ?
        'messages:details.lastAdmin' : 'messages:details.failed');
    });
  };

  const photoURL = chat.avatarUrls ? getAvatarURL(chat, 'medium') : '';
  const other = messages.otherOf(chat);

  const head = other ? (
    <Box sx={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 2,
    }}
    >
      <Avatar alt="" src={getAvatarURL(other, 'medium') || undefined} sx={{ width: 96, height: 96, fontSize: 32 }}>
        {getActorInitials(other)}
      </Avatar>
      <Typography variant="subtitle1" component="p">{other.name}</Typography>
      <Button size="small" href={getURL(other)} sx={{ textTransform: 'none' }}>{`@${other.alias}`}</Button>
    </Box>
  ) : (
    <Box sx={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 2, px: 2,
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
      {admin ? (
        <TextField
          fullWidth
          size="small"
          label={i18n.t('messages:details.name')}
          placeholder={i18n.t('messages:details.namePlaceholder')}
          value={name}
          disabled={busy}
          onChange={(event) => { setName(event.target.value); }}
          onBlur={rename}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              event.target.blur();
            }
          }}
          slotProps={{ htmlInput: { maxLength: 100 } }}
          sx={{ mt: 1, maxWidth: 360 }}
        />
      ) : (
        <Typography variant="subtitle1" component="p">{messages.titleOf(chat)}</Typography>
      )}
    </Box>
  );

  const personRow = (person, secondary, action = null) => {
    return (
      <ListItem key={person.id} secondaryAction={action}>
        <ListItemAvatar>
          <ActorAvatar actor={person} />
        </ListItemAvatar>
        <ListItemText
          sx={{ minWidth: 0 }}
          primary={person.name || person.alias}
          secondary={secondary}
          slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
        />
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
        {chat.direct && chat.state === 'accepted' &&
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
      </DialogContent>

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

      <Dialog open={adding} onClose={() => { setAdding(false); }} fullWidth maxWidth="xs" aria-labelledby="chat-add-title">
        <DialogTitle id="chat-add-title">{i18n.t('messages:details.addTitle')}</DialogTitle>
        <DialogContent>
          {chat.direct &&
            <Typography variant="body2" color="textSecondary">
              {i18n.t('messages:details.addNew')}
            </Typography>}
          <Box sx={{ pt: 1 }}>
            <NodesField
              label={i18n.t('messages:write.to')}
              namespaces={['people']}
              max={room}
              value={chosen}
              onChange={(nodes) => {
                const inside = new Set([
                  viewer.id,
                  ...(chat.followers || []).map((f) => { return f.id; }),
                ]);
                setChosen(nodes.filter((node) => { return !inside.has(node.id); }));
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button fullWidth onClick={() => { setAdding(false); }}>{i18n.t('actions:cancel')}</Button>
          <Button fullWidth variant="contained" disabled={chosen.length === 0} onClick={add}>
            {i18n.t(chat.direct ? 'messages:write.chat' : 'messages:details.add')}
          </Button>
        </DialogActions>
      </Dialog>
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
