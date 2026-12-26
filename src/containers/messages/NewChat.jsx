import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import useMediaQuery from '@mui/material/useMediaQuery';

import Following from './Following';
import useOpenWith from './useOpenWith';
import ListDialogHeader from '../../components/ListDialogHeader';
import NodesField from '../../components/NodesField';
import i18n from '../../languages';

// The most people a chat is begun with, besides the viewer.
const MOST = 9;

// Choosing whom to write to, as an app for messages has it: anybody by name,
// or among the people the viewer follows, ticked under the field. Chat
// opens the chat of two there is with one person, or a chat not begun yet
// (useOpenWith); nothing is made until something is written there.
const NewChat = ({ open, onClose }) => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const isMobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const openWith = useOpenWith();
  const [people, setPeople] = useState([]);
  const [isOpening, setIsOpening] = useState(false);

  const close = () => {
    setPeople([]);
    onClose();
  };

  const toggle = (person) => {
    setPeople((now) => {
      if (now.some((one) => { return one.id === person.id; })) {
        return now.filter((one) => { return one.id !== person.id; });
      }
      return now.length < MOST ? [...now, person] : now;
    });
  };

  const chat = () => {
    setIsOpening(true);
    openWith(people).finally(() => {
      setIsOpening(false);
      close();
    });
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      fullScreen={isMobile}
      fullWidth
      maxWidth="xs"
      aria-labelledby="new-chat-title"
    >
      <ListDialogHeader id="new-chat-title" title={i18n.t('messages:write.title')} onClose={close} />
      <DialogContent id="new-chat-people">
        <Stack spacing={1} sx={{ pt: 1 }}>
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
          <Following
            chosen={people.map((person) => { return person.id; })}
            onChoose={toggle}
            scrollId="new-chat-people"
            inset={3}
            bleed
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={close}>{i18n.t('actions:cancel')}</Button>
        <Button
          fullWidth
          variant="contained"
          disabled={people.length === 0 || isOpening}
          onClick={chat}
        >
          {i18n.t('messages:write.chat')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

NewChat.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default NewChat;
