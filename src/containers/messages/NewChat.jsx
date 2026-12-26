import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import useMediaQuery from '@mui/material/useMediaQuery';

import ListDialogHeader from '../../components/ListDialogHeader';
import NodesField from '../../components/NodesField';
import { MAX_LENGTH } from './Composer';
import sendOnEnter from '../../utils/sendOnEnter';
import api from '../../api';
import i18n from '../../languages';

// The most people a chat is begun with, besides the viewer.
const MOST = 9;

const REFUSALS = {
  cannot_message: 'messages:write.cannotMessage',
  people_not_found: 'messages:write.notFound',
};

// Writing to people: who, a name when there are several, and the first
// message, which sends on Enter as in a chat. With one person with whom
// there is a chat already, it is written there.
const NewChat = ({
  open, onClose, onSent, to = [],
}) => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const isMobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const [people, setPeople] = useState(to);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  const close = () => {
    setPeople([]);
    setName('');
    setText('');
    setError('');
    onClose();
  };

  const canSend = people.length > 0 && text.trim().length > 0 &&
    text.length <= MAX_LENGTH && !isSending;

  const send = () => {
    if (!canSend) {
      return;
    }
    setIsSending(true);
    setError('');
    api.messages.add({
      people: people.map((person) => { return person.id; }),
      name: people.length > 1 ? name.trim() : '',
      text: text.trim(),
    }).then(({ data }) => {
      close();
      onSent(data);
    }).catch((failure) => {
      const response = failure && failure.response;
      const refused = response && response.data && response.data.error;
      if (response && response.status === 429) {
        setError(i18n.t('messages:write.tooMany'));
      } else {
        setError(i18n.t(REFUSALS[refused] || 'messages:write.failed'));
      }
    }).finally(() => {
      setIsSending(false);
    });
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      fullScreen={isMobile}
      fullWidth
      maxWidth="sm"
      aria-labelledby="new-chat-title"
    >
      <ListDialogHeader id="new-chat-title" title={i18n.t('messages:write.title')} onClose={close} />
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <NodesField
            label={i18n.t('messages:write.to')}
            helperText={i18n.t('messages:write.toHelp')}
            namespaces={['people']}
            max={MOST}
            value={people}
            onChange={(nodes) => {
              setPeople(nodes.filter((node) => { return node.id !== viewer.id; }));
            }}
          />
          {people.length > 1 &&
            <TextField
              label={i18n.t('messages:write.name')}
              helperText={i18n.t('messages:write.nameHelp')}
              value={name}
              onChange={(event) => { setName(event.target.value); }}
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />}
          <TextField
            label={i18n.t('messages:write.message')}
            multiline
            minRows={3}
            maxRows={10}
            value={text}
            error={Boolean(error) || text.length > MAX_LENGTH}
            helperText={error || (text.length > MAX_LENGTH ?
              i18n.t('messages:chat.tooLong', { count: text.length - MAX_LENGTH }) : ' ')}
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
        <Button fullWidth onClick={close}>{i18n.t('actions:cancel')}</Button>
        <Button fullWidth variant="contained" disabled={!canSend} onClick={send}>
          {i18n.t('messages:write.send')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

NewChat.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  // Given the chat written in.
  onSent: PropTypes.func.isRequired,
  // Who it is to, at first.
  to: PropTypes.arrayOf(PropTypes.object),
};

export default NewChat;
