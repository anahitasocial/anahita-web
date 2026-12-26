import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import BackIcon from '@mui/icons-material/ArrowBack';

import ChatAvatar from './ChatAvatar';
import Details from './Details';
import EncryptedNote from './EncryptedNote';
import Composer from './Composer';
import Message from './Message';
import messages from '../../utils/messages';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';

const REFUSALS = {
  cannot_message: 'messages:write.cannotMessage',
  people_not_found: 'messages:write.notFound',
  not_federating: 'messages:notFederating',
  bluesky_account: 'messages:blueskyAccount',
  bluesky_alone: 'messages:write.blueskyAlone',
  not_sent: 'messages:chat.notSent',
};

// A chat not begun yet (roadmap row 123): the people chosen, drawn as a
// chat is, with nothing in it but the line on how messages are kept. The
// first message sent makes it, and the chat takes its place. Its header
// opens its details, as a chat's does: who it is with, and their profile.
const Draft = ({ people, onBack = null, onMade }) => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const [pending, setPending] = useState(null);
  const [details, setDetails] = useState(false);
  const draft = messages.draftOf(people);
  const other = messages.otherOf(draft);

  const send = (text) => {
    setPending({
      id: -1, authorId: viewer.id, text, createdAt: new Date().toISOString(),
    });
    return api.messages.add({
      people: people.map((person) => { return person.id; }),
      text,
    }).then(({ data }) => {
      onMade(data);
    }).catch((error) => {
      setPending(null);
      const response = error && error.response;
      const refused = response && response.data && response.data.error;
      dispatch(actions.app.alert.error(i18n.t(response && response.status === 429 ?
        'messages:write.tooMany' : REFUSALS[refused] || 'messages:write.failed')));
      throw error;
    });
  };

  return (
    <Box sx={{
      display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0,
    }}
    >
      <Box
        component="header"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1,
          borderBottom: 1,
          borderColor: 'divider',
          height: messages.HEADER_HEIGHT,
          flexShrink: 0,
        }}
      >
        {onBack &&
          <IconButton onClick={onBack} aria-label={i18n.t('messages:back')}>
            <BackIcon />
          </IconButton>}
        <ButtonBase
          onClick={() => { setDetails(true); }}
          sx={{
            display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1, minWidth: 0, justifyContent: 'flex-start', borderRadius: 1, px: 1, py: 0.5, textAlign: 'left',
          }}
          aria-label={i18n.t('messages:chat.details')}
        >
          <ChatAvatar chat={draft} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" component="h2" noWrap>
              {messages.titleOf(draft)}
            </Typography>
            <Typography variant="body2" color="textSecondary" noWrap>
              {other ?
                `@${other.alias}` :
                i18n.t('messages:followers', { count: people.length + 1 })}
            </Typography>
          </Box>
        </ButtonBase>
      </Box>

      <Box sx={{
        flexGrow: 1,
        minHeight: 0,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        pb: 1,
      }}
      >
        <EncryptedNote elsewhere={people.some(messages.isFromElsewhere)} />
        {pending &&
          <Message
            message={pending}
            mine
            author=""
            first
            last
            sending
            selected={false}
            onSelect={() => {}}
          />}
      </Box>

      <Composer onSend={send} autoFocus={!onBack} disabled={Boolean(pending)} />

      {details &&
        <Details chat={draft} onClose={() => { setDetails(false); }} onChange={() => {}} />}
    </Box>
  );
};

Draft.propTypes = {
  // Who it is with, besides the viewer: people as the API sends them.
  people: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.number.isRequired,
  })).isRequired,
  onBack: PropTypes.func,
  // Given the chat its first message made.
  onMade: PropTypes.func.isRequired,
};

export default Draft;
