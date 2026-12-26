import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import Following from './Following';
import useOpenWith from './useOpenWith';
import ListDialogHeader from '../../components/ListDialogHeader';
import NodesField from '../../components/NodesField';
import messages from '../../utils/messages';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';

// Choosing whom to write to, as an app for messages has it: anybody by name,
// or among the people the viewer follows, ticked under the field. Chat
// opens the chat of two there is with one person, or a chat not begun yet
// (useOpenWith); nothing is made until something is written there.
//
// Given a chat, it adds people to it, those in it already left out. Nobody
// is added to a chat of two: with them, Chat opens a new chat, and this one
// stays as it is (message-service, docs/messages.md).
const NewChat = ({
  open, onClose, chat = null, onAdded = () => {},
}) => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const isMobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const openWith = useOpenWith();
  const [people, setPeople] = useState([]);
  const [isOpening, setIsOpening] = useState(false);
  const others = chat ? messages.peopleOf(chat) : [];
  const inside = [viewer.id, ...others.map((person) => { return person.id; })];
  const most = messages.MOST - inside.length;
  const adds = Boolean(chat) && !chat.direct;

  const close = () => {
    setPeople([]);
    onClose();
  };

  const toggle = (person) => {
    setPeople((now) => {
      if (now.some((one) => { return one.id === person.id; })) {
        return now.filter((one) => { return one.id !== person.id; });
      }
      return now.length < most ? [...now, person] : now;
    });
  };

  const begin = () => {
    setIsOpening(true);
    openWith([...others, ...people]).finally(() => {
      setIsOpening(false);
      close();
    });
  };

  const add = () => {
    setIsOpening(true);
    const ids = people.map((person) => { return person.id; });
    api.messages.addFollowers(chat.id, ids).then(({ data }) => {
      onAdded(data && data.id && data.followers ? data : null);
      close();
    }).catch((error) => {
      const refused = error && error.response && error.response.data && error.response.data.error;
      dispatch(actions.app.alert.error(i18n.t({
        full: 'messages:details.full',
        not_federating: 'messages:notFederating',
      }[refused] || 'messages:details.notAdded')));
    }).finally(() => {
      setIsOpening(false);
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
      <ListDialogHeader
        id="new-chat-title"
        title={i18n.t(chat ? 'messages:details.addTitle' : 'messages:write.title')}
        onClose={close}
      />
      <DialogContent id="new-chat-people">
        <Stack spacing={1} sx={{ pt: 1 }}>
          {chat &&
            <Typography variant="body2" color="textSecondary">
              {i18n.t(chat.direct ? 'messages:details.addNew' : 'messages:details.addFromNow')}
            </Typography>}
          <NodesField
            label={i18n.t('messages:write.to')}
            helperText={chat ? ' ' : i18n.t('messages:write.toHelp')}
            namespaces={['people', 'remote']}
            accept={messages.isWritable}
            max={most}
            value={people}
            onChange={(nodes) => {
              setPeople(nodes.filter((node) => { return !inside.includes(node.id); }));
            }}
          />
          <Following
            chosen={people.map((person) => { return person.id; })}
            onChoose={toggle}
            scrollId="new-chat-people"
            inset={3}
            bleed
            without={inside}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={close}>{i18n.t('actions:cancel')}</Button>
        <Button
          fullWidth
          variant="contained"
          disabled={people.length === 0 || isOpening}
          onClick={adds ? add : begin}
        >
          {i18n.t(adds ? 'messages:details.add' : 'messages:write.chat')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

NewChat.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  // The chat people are added to; left out, a new one.
  chat: PropTypes.object,
  // Given the chat with them added, or null to read it again.
  onAdded: PropTypes.func,
};

export default NewChat;
