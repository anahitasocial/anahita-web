import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';

import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import useMediaQuery from '@mui/material/useMediaQuery';

import ChatAvatar from './ChatAvatar';
import ListDialogHeader from '../../components/ListDialogHeader';
import NodesField from '../../components/NodesField';
import { MAX_LENGTH } from './Composer';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';
import sendOnEnter from '../../utils/sendOnEnter';
import messages from '../../utils/messages';

// The chats offered at once: the latest few, as a share sheet has them.
const RECENT = 8;
// The most people it is sent to at once, each in a chat of their own.
const MOST = 9;

// Sending a post in a message, from Share: to chats of the viewer's, the
// latest first, or to people, each in the chat of two there is or a new one.
// A line may go with it; the post is shown as a card (row 123).
const Send = ({ post, onClose }) => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const isMobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const [chats, setChats] = useState([]);
  const [chosen, setChosen] = useState([]);
  const [people, setPeople] = useState([]);
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    api.messages.browse({ start: 0, limit: RECENT }).then(({ data }) => {
      setChats(data.data || []);
    }).catch(() => {});
  }, []);

  const toggle = (id) => {
    setChosen((now) => {
      return now.includes(id) ? now.filter((one) => { return one !== id; }) : [...now, id];
    });
  };

  const canSend = (chosen.length > 0 || people.length > 0) &&
    text.length <= MAX_LENGTH && !isSending;

  const send = () => {
    if (!canSend) {
      return;
    }
    setIsSending(true);
    const words = text.trim();
    const shared = { id: post.id };
    const sending = [
      ...chosen.map((id) => {
        return api.messages.addMessage(id, { text: words, post: shared });
      }),
      ...people.map((person) => {
        return api.messages.add({ people: [person.id], text: words, post: shared });
      }),
    ];
    Promise.allSettled(sending).then((results) => {
      const failed = results.filter((result) => { return result.status === 'rejected'; });
      if (failed.length === 0) {
        dispatch(actions.app.alert.success(i18n.t('messages:send.sent')));
        onClose();
        return;
      }
      dispatch(actions.app.alert.error(i18n.t('messages:send.failed')));
    }).finally(() => {
      setIsSending(false);
    });
  };

  return (
    <Dialog
      open
      onClose={onClose}
      fullScreen={isMobile}
      fullWidth
      maxWidth="xs"
      aria-labelledby="send-title"
    >
      <ListDialogHeader id="send-title" title={i18n.t('messages:send.title')} onClose={onClose} />
      <DialogContent>
        <Stack spacing={1} sx={{ pt: 1 }}>
          <NodesField
            label={i18n.t('messages:send.toPeople')}
            namespaces={['people', 'remote']}
            accept={messages.isWritable}
            max={MOST}
            value={people}
            onChange={(nodes) => {
              setPeople(nodes.filter((node) => { return node.id !== viewer.id; }));
            }}
          />
          {chats.length > 0 &&
            <List sx={{ mx: -3 }}>
              {chats.map((chat) => {
                const label = messages.titleOf(chat);
                return (
                  <ListItem key={chat.id} disablePadding>
                    <ListItemButton onClick={() => { toggle(chat.id); }} sx={{ px: 3 }}>
                      <ListItemAvatar>
                        <ChatAvatar chat={chat} />
                      </ListItemAvatar>
                      <ListItemText
                        primary={label}
                        slotProps={{ primary: { noWrap: true } }}
                        sx={{ minWidth: 0 }}
                      />
                      <Checkbox
                        edge="end"
                        tabIndex={-1}
                        disableRipple
                        checked={chosen.includes(chat.id)}
                        slotProps={{ input: { 'aria-label': label } }}
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>}
          <TextField
            label={i18n.t('messages:send.line')}
            multiline
            maxRows={4}
            value={text}
            error={text.length > MAX_LENGTH}
            helperText={text.length > MAX_LENGTH ?
              i18n.t('messages:chat.tooLong', { count: text.length - MAX_LENGTH }) : ' '}
            onChange={(event) => { setText(event.target.value); }}
            slotProps={{
              htmlInput: {
                enterKeyHint: 'send',
                onKeyDown: (event) => {
                  if (sendOnEnter(event)) {
                    event.preventDefault();
                    send();
                  }
                },
              },
            }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={onClose}>{i18n.t('actions:cancel')}</Button>
        <Button fullWidth variant="contained" disabled={!canSend} onClick={send}>
          {i18n.t('messages:send.send')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

Send.propTypes = {
  // The post sent: { id }.
  post: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
};

export default Send;
