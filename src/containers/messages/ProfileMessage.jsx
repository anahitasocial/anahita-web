import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import ChatIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';

import useOpenWith from './useOpenWith';
import ActorType from '../../proptypes/Actor';

import api from '../../api';
import i18n from '../../languages';
import offers from '../../utils/offers';
import utils from '../../utils';

// Message, on a person's profile beside + Follow: an icon that opens the
// chat of two with them, or a new one (roadmap row 123). Shown only where
// the viewer may write to them, in a chat or as a request, as
// message-service answers (GET /messages/people/{id}), which for somebody
// on Bluesky asks Bluesky as the viewer's own account; never on one's own
// profile, signed out, on a group, or where the server has no messages.
const ProfileMessage = ({ actor }) => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const isAuthenticated = useSelector((state) => { return state.session.isAuthenticated; });
  const nodeInfo = useSelector((state) => { return state.app.nodeInfo; });
  const openWith = useOpenWith();
  const [may, setMay] = useState(false);
  const [opening, setOpening] = useState(false);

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

  if (!may) {
    return null;
  }
  return (
    <Tooltip title={i18n.t('messages:message')}>
      <IconButton
        aria-label={i18n.t('messages:message')}
        disabled={opening}
        onClick={() => {
          setOpening(true);
          openWith([actor]).finally(() => { setOpening(false); });
        }}
      >
        <ChatIcon />
      </IconButton>
    </Tooltip>
  );
};

ProfileMessage.propTypes = {
  actor: ActorType.isRequired,
};

export default ProfileMessage;
