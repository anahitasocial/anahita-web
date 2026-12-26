import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch } from 'react-redux';
import { Link, useParams } from 'react-router-dom';

import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import ChatIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';

import PageColumn from '../../components/PageColumn';
import Progress from '../../components/Progress';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';

// An invite link to a chat, `/messages/invites/{code}`, opened by somebody
// signed in: the chat's name, if it has one, and how many are in it, never
// who; and a way to ask to join, which an admin answers.
const Invite = () => {
  const dispatch = useDispatch();
  const { code } = useParams();
  const [invite, setInvite] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [isAsking, setIsAsking] = useState(false);

  useEffect(() => {
    api.messages.readInvite(code).then(({ data }) => {
      setInvite(data);
    }).catch(() => {
      setNotFound(true);
    });
  }, [code]);

  const ask = () => {
    setIsAsking(true);
    api.messages.join(code).then(({ data }) => {
      setInvite(data);
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('messages:invite.failed')));
    }).finally(() => {
      setIsAsking(false);
    });
  };

  let body = <Progress />;
  let action = null;
  if (notFound) {
    body = (
      <Typography variant="body2" color="textSecondary">{i18n.t('messages:invite.notFound')}</Typography>
    );
  } else if (invite) {
    body = (
      <>
        <Avatar sx={{
          width: 64, height: 64, mx: 'auto', mb: 2,
        }}
        >
          <ChatIcon />
        </Avatar>
        <Typography variant="h6" component="h1">
          {invite.name || i18n.t('messages:invite.unnamed')}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {i18n.t('messages:followers', { count: invite.followers })}
        </Typography>
        {invite.state === 'asking' &&
          <Typography variant="body2" sx={{ mt: 2 }}>{i18n.t('messages:invite.asked')}</Typography>}
      </>
    );
    if (invite.state === 'accepted' && invite.chatId) {
      action = (
        <Button fullWidth variant="contained" component={Link} to={`/messages/${invite.chatId}`}>
          {i18n.t('messages:invite.open')}
        </Button>
      );
    } else if (!invite.state) {
      action = (
        <Button fullWidth variant="contained" disabled={isAsking} onClick={ask}>
          {i18n.t('messages:invite.ask')}
        </Button>
      );
    }
  }

  return (
    <PageColumn>
      <Helmet><title>{i18n.t('messages:invite.title')}</title></Helmet>
      <Card>
        <CardContent sx={{ textAlign: 'center', py: 4 }}>{body}</CardContent>
        {action && <CardActions>{action}</CardActions>}
      </Card>
    </PageColumn>
  );
};

export default Invite;
