import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import ChatIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';

import useBlueskyWriting from './useBlueskyWriting';
import useOpenWith from './useOpenWith';
import ActorType from '../../proptypes/Actor';

import api from '../../api';
import i18n from '../../languages';
import messages from '../../utils/messages';
import offers from '../../utils/offers';
import utils from '../../utils';

// Message, on a person's profile beside + Follow: an icon that opens the
// chat of two with them, or a new one (roadmap row 123). Shown only where
// the viewer may write to them, in a chat or as a request, as
// message-service answers (GET /messages/people/{id}), which for somebody
// on Bluesky asks Bluesky as the viewer's own account; never on one's own
// profile, signed out, on a group, or where the server has no messages.
// On somebody on Bluesky while the viewer's own Bluesky account cannot
// write messages from here (useBlueskyWriting), it is shown all the same,
// and opens a dialog that says why, with the way to the Bluesky card.
const ProfileMessage = ({ actor }) => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const isAuthenticated = useSelector((state) => { return state.session.isAuthenticated; });
  const nodeInfo = useSelector((state) => { return state.app.nodeInfo; });
  const openWith = useOpenWith();
  const [may, setMay] = useState(false);
  const [opening, setOpening] = useState(false);
  const [why, setWhy] = useState(false);

  const asks = Boolean(isAuthenticated && viewer && actor && actor.id !== viewer.id &&
    utils.node.isPerson(actor) && offers.messages(nodeInfo && nodeInfo.metadata));

  useEffect(() => {
    setMay(false);
    if (!asks) {
      return undefined;
    }
    let live = true;
    api.messages.readPerson(actor.id).then(({ data }) => {
      if (live) {
        setMay(Boolean(data && data.may));
      }
    }).catch(() => {});
    return () => { live = false; };
  }, [asks, actor && actor.id]);

  const blueskyWrites = useBlueskyWriting(asks && messages.isOnBluesky(actor));
  const blocked = !may && blueskyWrites === false && messages.isOnBluesky(actor);

  if (!may && !blocked) {
    return null;
  }
  return (
    <>
      <Tooltip title={i18n.t('messages:message')}>
        <IconButton
          aria-label={i18n.t('messages:message')}
          disabled={opening}
          onClick={() => {
            if (blocked) {
              setWhy(true);
              return;
            }
            setOpening(true);
            openWith([actor]).finally(() => { setOpening(false); });
          }}
        >
          <ChatIcon />
        </IconButton>
      </Tooltip>
      {blocked &&
        <Dialog open={why} onClose={() => { setWhy(false); }} aria-labelledby="bluesky-why-title" maxWidth="xs">
          <DialogTitle id="bluesky-why-title">{i18n.t('messages:message')}</DialogTitle>
          <DialogContent>
            <DialogContentText>{i18n.t('messages:blueskyAccount')}</DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button fullWidth onClick={() => { setWhy(false); }}>{i18n.t('actions:cancel')}</Button>
            <Button
              fullWidth
              variant="contained"
              component={Link}
              to={`/people/${viewer.alias}/settings/fediverse`}
            >
              {i18n.t('messages:chat.blueskySettings')}
            </Button>
          </DialogActions>
        </Dialog>}
    </>
  );
};

ProfileMessage.propTypes = {
  actor: ActorType.isRequired,
};

export default ProfileMessage;
