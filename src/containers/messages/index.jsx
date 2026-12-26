import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet-async';
import {
  Navigate, useLocation, useNavigate, useParams,
} from 'react-router-dom';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import ChatIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';

import Chat from './Chat';
import ChatList from './ChatList';
import Draft from './Draft';
import NewChat from './NewChat';
import useKeyboardRoom from '../media/Composer/useKeyboardRoom';
import i18n from '../../languages';

// How tall the page is where it does not scroll: the screen less the top
// bar and the gap under the page.
const FILLED = 'calc(100dvh - 64px - 16px)';

// Messages (roadmap row 123): `/messages`, `/messages/requests`,
// `/messages/{id}`, and `/messages/new`, a chat not begun yet with the
// people in the router's state (useOpenWith).
//
// On a desktop, the chats at the left and the one open at the right, in
// one card that fills the screen, each scrolling on its own. Narrower, one
// at a time: the list, or the chat; and on a mobile an open chat is the
// whole screen, over the bars, its line to write in above the keyboard, as
// a conversation is in any app for messages.
const Messages = ({ requests = false, draft = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const id = Number(params.id) || 0;
  const draftPeople = draft && location.state && location.state.people;
  const twoPanes = useMediaQuery((theme) => { return theme.breakpoints.up('md'); });
  const isMobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const [isWriting, setIsWriting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const open = id > 0 || Boolean(draftPeople);
  const overScreen = isMobile && open;
  const room = useKeyboardRoom(overScreen);

  const list = (scrollId) => {
    return (
      <ChatList
        requests={requests}
        selectedId={id}
        draftPersonId={draftPeople && draftPeople.length === 1 ? draftPeople[0].id : 0}
        scrollId={scrollId}
        onAdd={() => { setIsWriting(true); }}
        refreshKey={refreshKey}
      />
    );
  };

  const listPath = requests ? '/messages/requests' : '/messages';
  const refresh = () => { setRefreshKey((now) => { return now + 1; }); };
  const gone = () => {
    refresh();
    navigate(listPath);
  };
  // Back is always to the list, however the chat was opened: from a link,
  // a profile or a reload, there may be nothing behind it.
  const back = twoPanes ? null : () => { navigate(listPath); };

  let chat = id > 0 &&
    <Chat
      key={id}
      id={id}
      onBack={back}
      onGone={gone}
      onBackOnList={refresh}
    />;
  if (draftPeople) {
    chat = (
      <Draft
        key={draftPeople.map((person) => { return person.id; }).join('-')}
        people={draftPeople}
        onBack={back}
        onMade={(made) => {
          refresh();
          navigate(`/messages/${made.id}`, { replace: true });
        }}
      />
    );
  }

  let page;
  if (twoPanes) {
    page = (
      <Card sx={{ display: 'flex', height: FILLED, minHeight: 480 }}>
        <Box
          id="chat-list"
          component="nav"
          aria-label={i18n.t('messages:title')}
          sx={{
            width: 360, flexShrink: 0, borderRight: 1, borderColor: 'divider', overflowY: 'auto',
          }}
        >
          {list('chat-list')}
        </Box>
        <Box sx={{
          flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column',
        }}
        >
          {chat || (
            <Box sx={{ m: 'auto', textAlign: 'center', px: 4 }}>
              <ChatIcon color="disabled" fontSize="large" />
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                {i18n.t('messages:choose')}
              </Typography>
            </Box>
          )}
        </Box>
      </Card>
    );
  } else if (overScreen) {
    page = (
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          height: '100dvh',
          zIndex: (theme) => { return theme.zIndex.appBar + 2; },
          bgcolor: 'background.paper',
          display: 'flex',
          flexDirection: 'column',
          pt: 'env(safe-area-inset-top)',
          pb: 'env(safe-area-inset-bottom)',
          ...room.paper,
        }}
      >
        {chat}
      </Box>
    );
  } else if (open) {
    page = <Card sx={{ height: FILLED, display: 'flex', flexDirection: 'column' }}>{chat}</Card>;
  } else {
    page = <Card>{list('')}</Card>;
  }

  // Reloaded, a draft has nobody in it: back to the chats.
  if (draft && !draftPeople) {
    return <Navigate to="/messages" replace />;
  }

  return (
    <>
      <Helmet><title>{i18n.t(requests ? 'messages:requests' : 'messages:title')}</title></Helmet>
      {page}
      <NewChat open={isWriting} onClose={() => { setIsWriting(false); }} />
    </>
  );
};

Messages.propTypes = {
  // The requests waiting for the viewer, in the list's place.
  requests: PropTypes.bool,
  // A chat not begun yet, at /messages/new.
  draft: PropTypes.bool,
};

export default Messages;
