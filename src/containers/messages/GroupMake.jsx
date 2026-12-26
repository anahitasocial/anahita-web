import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LockIcon from '@mui/icons-material/LockOutlined';
import PhotoIcon from '@mui/icons-material/PhotoCameraOutlined';

import PageColumn from '../../components/PageColumn';
import Progress from '../../components/Progress';
import messages from '../../utils/messages';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';
import utils from '../../utils';

const { getAvatarURL, getURL } = utils.node;

const STEPS = ['stepDetails', 'stepPictures', 'stepReview'];

// A group made already for this chat, when moving the chat into it failed:
// the next try moves it, and makes no second group.
const madeKey = (chatId) => { return `anahita-chat-group-${chatId}`; };

// A picture chosen here, or the chat's own photo, carried over.
const usePreview = (file) => {
  const url = useMemo(() => { return file ? URL.createObjectURL(file) : ''; }, [file]);
  useEffect(() => {
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [url]);
  return url;
};

// The chat's photo, as a file to give the group.
const photoFile = (chat) => {
  const url = chat.avatarUrls ? getAvatarURL(chat, 'large') : '';
  if (!url) {
    return Promise.resolve(null);
  }
  return fetch(url).then((response) => {
    return response.ok ? response.blob() : null;
  }).then((blob) => {
    return blob ? new File([blob], 'chat.jpg', { type: blob.type || 'image/jpeg' }) : null;
  }).catch(() => {
    return null;
  });
};

// A chat becoming a group: the last step, for one of its admins once the
// day is out (anahita-services docs/messages.md, Becoming a group). As a
// group is made anywhere, step by step, mobile first, with what the chat
// has filled in: its name and photo; then a cover; then what happens, and
// Create. Who can see it is shown, not asked: its followers alone, for
// now. Back, at the first step, leaves it a chat.
const GroupMake = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const id = Number(params.id) || 0;
  const [chat, setChat] = useState(null);
  const [notReady, setNotReady] = useState(false);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [body, setBody] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [photo, setPhoto] = useState(null);
  const [keepChatPhoto, setKeepChatPhoto] = useState(true);
  const [cover, setCover] = useState(null);
  const [isMaking, setIsMaking] = useState(false);
  const [error, setError] = useState('');
  const photoPreview = usePreview(photo);
  const coverPreview = usePreview(cover);

  useEffect(() => {
    api.messages.read(id).then(({ data }) => {
      const ready = data && data.group && data.group.stage === 'ready' && messages.isAdmin(data);
      if (!ready) {
        setNotReady(true);
        return;
      }
      setChat(data);
      setName(data.name || messages.titleOf(data));
    }).catch(() => {
      setNotReady(true);
    });
  }, [id]);

  const back = `/messages/${id}`;

  if (notReady) {
    return (
      <PageColumn>
        <Card>
          <CardContent>
            <Typography variant="body2" color="textSecondary">{i18n.t('messages:group.notReady')}</Typography>
          </CardContent>
          <CardActions>
            <Button fullWidth component={Link} to={back}>{i18n.t('messages:group.back')}</Button>
          </CardActions>
        </Card>
      </PageColumn>
    );
  }
  if (!chat) {
    return <Progress />;
  }

  const chatPhoto = keepChatPhoto && chat.avatarUrls ? getAvatarURL(chat, 'medium') : '';
  const shownPhoto = photoPreview || chatPhoto;
  const people = messages.peopleOf(chat).filter((person) => { return person.state === 'accepted'; }).length + 1;

  const make = async () => {
    setIsMaking(true);
    setError('');
    let group = null;
    try {
      const made = window.sessionStorage.getItem(madeKey(chat.id));
      if (made) {
        group = JSON.parse(made);
      } else {
        const { data } = await api.groups.add({
          name: name.trim(), body: body.trim(), websiteUrl: websiteUrl.trim(), fromChat: true,
        });
        group = data;
        window.sessionStorage.setItem(madeKey(chat.id), JSON.stringify({
          id: group.id, type: group.type, alias: group.alias,
        }));
        // Its pictures, as any group's are given them; one that fails
        // leaves the group as it is, to be given it later.
        const picture = photo || (keepChatPhoto ? await photoFile(chat) : null);
        if (picture) {
          await api.avatar.add(group, picture).catch(() => {});
        }
        if (cover) {
          await api.cover.add(group, cover).catch(() => {});
        }
      }
    } catch (failure) {
      const answer = (failure && failure.response && failure.response.data) || {};
      const refused = answer.error;
      setError(i18n.t(refused === 'name_taken' ? 'messages:group.nameTaken' : 'messages:group.notMade'));
      setStep(refused === 'name_taken' ? 0 : step);
      setIsMaking(false);
      return;
    }
    try {
      await api.messages.moveToGroup(chat.id, group.id);
      window.sessionStorage.removeItem(madeKey(chat.id));
      dispatch(actions.messagesUnread.refresh());
      navigate(getURL(group));
    } catch (failure) {
      setError(i18n.t('messages:group.notMoved'));
      setIsMaking(false);
    }
  };

  const picker = (label, preview, onPick, onRemove, round) => {
    return (
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <Avatar
          variant={round ? 'circular' : 'rounded'}
          src={preview || undefined}
          alt=""
          sx={round ? { width: 72, height: 72 } : { width: 144, height: 48 }}
        >
          <PhotoIcon />
        </Avatar>
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography variant="body1">{label}</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button size="small" component="label">
              {i18n.t(preview ? 'messages:group.change' : 'messages:group.choose')}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(event) => {
                  const [picked] = event.target.files || [];
                  const input = event.target;
                  input.value = '';
                  if (picked) {
                    onPick(picked);
                  }
                }}
              />
            </Button>
            {preview &&
              <Button size="small" color="error" onClick={onRemove}>{i18n.t('messages:group.remove')}</Button>}
          </Box>
        </Box>
      </Stack>
    );
  };

  const steps = [
    (
      <Stack spacing={1} key="details">
        <TextField
          label={i18n.t('messages:group.name')}
          required
          value={name}
          onChange={(event) => { setName(event.target.value); }}
          error={Boolean(error) && step === 0}
          helperText={(step === 0 && error) || ' '}
          slotProps={{ htmlInput: { maxLength: 64 } }}
        />
        <TextField
          label={i18n.t('messages:group.about')}
          multiline
          minRows={3}
          value={body}
          onChange={(event) => { setBody(event.target.value); }}
          helperText=" "
          slotProps={{ htmlInput: { maxLength: 500 } }}
        />
        <TextField
          label={i18n.t('messages:group.link')}
          type="url"
          value={websiteUrl}
          onChange={(event) => { setWebsiteUrl(event.target.value); }}
          helperText=" "
          slotProps={{ htmlInput: { maxLength: 255 } }}
        />
        <Box sx={{ display: 'flex', gap: 2, pt: 1 }}>
          <LockIcon color="action" />
          <Box>
            <Typography variant="body1">{i18n.t('messages:group.access')}</Typography>
            <Typography variant="body2" color="textSecondary">{i18n.t('messages:group.accessAbout')}</Typography>
          </Box>
        </Box>
      </Stack>
    ),
    (
      <Stack spacing={3} key="pictures">
        {picker(
          i18n.t('messages:group.photo'),
          shownPhoto,
          (picked) => { setPhoto(picked); },
          () => { setPhoto(null); setKeepChatPhoto(false); },
          true,
        )}
        {picker(
          i18n.t('messages:group.cover'),
          coverPreview,
          (picked) => { setCover(picked); },
          () => { setCover(null); },
          false,
        )}
        <Typography variant="body2" color="textSecondary">{i18n.t('messages:group.optional')}</Typography>
      </Stack>
    ),
    (
      <Stack spacing={2} key="review">
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <Avatar src={shownPhoto || undefined} alt="" sx={{ width: 56, height: 56 }}>
            <PhotoIcon />
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" noWrap>{name.trim()}</Typography>
            <Typography variant="body2" color="textSecondary" noWrap>{i18n.t('messages:group.access')}</Typography>
          </Box>
        </Stack>
        <Typography variant="body2">{i18n.t('messages:group.reviewPeople', { count: people })}</Typography>
        <Typography variant="body2">
          {i18n.t(chat.group.keep ? 'messages:group.reviewKept' : 'messages:group.reviewDeleted')}
        </Typography>
        <Typography variant="body2">{i18n.t('messages:group.reviewGone')}</Typography>
        {error && step === 2 &&
          <Typography variant="body2" color="error" role="alert">{error}</Typography>}
      </Stack>
    ),
  ];

  const last = step === STEPS.length - 1;

  return (
    <PageColumn>
      <Helmet><title>{i18n.t('messages:group.make')}</title></Helmet>
      <Card>
        <CardHeader
          title={i18n.t('messages:group.make')}
          subheader={messages.titleOf(chat)}
          slotProps={{ title: { variant: 'h6', component: 'h1' }, subheader: { noWrap: true } }}
        />
        <CardContent sx={{ pt: 0 }}>
          <Stepper activeStep={step} alternativeLabel sx={{ mb: 3 }}>
            {STEPS.map((key) => {
              return (
                <Step key={key}>
                  <StepLabel>{i18n.t(`messages:group.${key}`)}</StepLabel>
                </Step>
              );
            })}
          </Stepper>
          {steps[step]}
        </CardContent>
        <CardActions>
          {step === 0 ?
            <Button fullWidth component={Link} to={back}>{i18n.t('actions:cancel')}</Button> :
            <Button fullWidth disabled={isMaking} onClick={() => { setError(''); setStep(step - 1); }}>
              {i18n.t('messages:group.back')}
            </Button>}
          {last ?
            <Button fullWidth variant="contained" disabled={isMaking} onClick={make}>
              {i18n.t(isMaking ? 'messages:group.creating' : 'messages:group.create')}
            </Button> :
            <Button
              fullWidth
              variant="contained"
              disabled={!name.trim()}
              onClick={() => { setError(''); setStep(step + 1); }}
            >
              {i18n.t('messages:group.next')}
            </Button>}
        </CardActions>
      </Card>
    </PageColumn>
  );
};

export default GroupMake;
