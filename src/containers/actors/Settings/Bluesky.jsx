import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect, useSelector } from 'react-redux';

import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import BlueskyIcon from '../../../components/BlueskyIcon';
import actions from '../../../actions';
import api from '../../../api';
import i18n from '../../../languages';
import federation from '../../../utils/federation';
import offers from '../../../utils/offers';
import { rememberOnBluesky } from '../../media/Composer/useOnFediverse';
import PasswordField from '../../../components/PasswordField';
import useImportProgress from './useImportProgress';

// How many accounts may be followed here in one go: a few, to see what it
// is like, before many.
const IMPORT_CHOICES = [25, 100, 500];

// Where an account makes a password for an app, on Bluesky.
const APP_PASSWORDS = 'https://bsky.app/settings/app-passwords';

// The numbers offered for somebody who follows this many: each choice
// that is fewer than they follow, and then all of them, up to the most
// the server takes.
const importChoices = (preview) => {
  const following = preview.following || 0;
  const most = preview.most || IMPORT_CHOICES[IMPORT_CHOICES.length - 1];
  const fewer = IMPORT_CHOICES.filter((choice) => {
    return choice < following && choice <= most;
  });

  return following <= most ? [...fewer, following] : fewer;
};

// What each import is: the account's followers, made followers here, or,
// for a person, the accounts they follow, followed here.
export const FOLLOWERS = 'followers';
export const FOLLOWS = 'follows';

// What a run says on the card while it goes, or after it stopped early:
// the words, and how far along, 0 to 100, or null when the count is not
// known.
export const progressLine = (part, progress) => {
  if (!progress || (progress.state !== 'running' && progress.state !== 'stopped')) {
    return null;
  }
  const done = progress.done || 0;
  const total = progress.total || 0;
  const numbers = {
    done: done.toLocaleString(i18n.language),
    total: total.toLocaleString(i18n.language),
  };
  if (progress.state === 'stopped') {
    return { text: i18n.t('federation:bluesky.import.stopped', numbers), value: null, stopped: true };
  }
  const key = part === FOLLOWERS ? 'followersRunning' : 'followsRunning';
  return {
    text: i18n.t(`federation:bluesky.import.${total > 0 ? key : `${key}Started`}`, numbers),
    value: total > 0 ? Math.min(100, Math.round((done / total) * 100)) : null,
    stopped: false,
  };
};

// What is said when a run ends while the card is open: how many came.
export const endedMessage = (part, progress) => {
  const added = (progress && progress.added) || 0;
  if (part === FOLLOWERS) {
    return added > 0 ?
      i18n.t('federation:bluesky.import.followersDone', { count: added, formatted: added.toLocaleString(i18n.language) }) :
      i18n.t('federation:bluesky.import.followersNone');
  }
  return added > 0 ?
    i18n.t('federation:bluesky.import.followsDone', { count: added, formatted: added.toLocaleString(i18n.language) }) :
    i18n.t('federation:bluesky.import.followsNone');
};

const formatted = (count) => {
  return { count, formatted: count.toLocaleString(i18n.language) };
};

// Whether there is anything to bring here.
export const canImport = (part, preview, howMany) => {
  if (!preview) {
    return false;
  }
  if (part === FOLLOWERS) {
    return preview.followers > 0;
  }
  return preview.following > 0 && howMany > 0;
};

// What one import would do, before it is done: how many there are, and
// for the accounts followed, how many of them, in a select. A dialog's
// content, one import at a time, so that each button says what it does.
export const ImportChoices = ({
  part,
  preview,
  isChannel,
  howMany,
  onHowMany,
}) => {
  if (part === FOLLOWERS) {
    const followers = preview.followers || 0;
    if (followers === 0) {
      return (
        <DialogContentText>
          {i18n.t('federation:bluesky.import.nothing')}
        </DialogContentText>
      );
    }
    // The active followers Bluesky lists, which is who can come, out of
    // its own count, often far more, which takes in deactivated, deleted
    // and suspended accounts (the user, 2026-12-12).
    const key = isChannel ? 'followersChannel' : 'followers';
    const counted = preview.counted || 0;
    let says = i18n.t(`federation:bluesky.import.${key}`, formatted(followers));
    if (preview.more) {
      says = i18n.t(`federation:bluesky.import.${key}More`, formatted(preview.most));
    } else if (counted > followers) {
      says = i18n.t(`federation:bluesky.import.${key}Active`, {
        ...formatted(followers),
        counted: counted.toLocaleString(i18n.language),
      });
    }
    return (
      <>
        <DialogContentText>
          {says}
        </DialogContentText>
        <DialogContentText sx={{ mt: 2 }}>
          {i18n.t('federation:bluesky.import.followersWhat')}
          {preview.more &&
            ` ${i18n.t('federation:bluesky.import.followersMost', formatted(preview.most))}`}
        </DialogContentText>
      </>
    );
  }

  const following = preview.following || 0;
  if (following === 0) {
    return (
      <DialogContentText>
        {i18n.t('federation:bluesky.import.nothing')}
      </DialogContentText>
    );
  }
  return (
    <>
      <DialogContentText>
        {i18n.t('federation:bluesky.import.following', formatted(following))}
      </DialogContentText>
      <TextField
        select
        fullWidth
        label={i18n.t('federation:bluesky.import.howMany')}
        value={String(howMany)}
        onChange={(event) => { onHowMany(Number(event.target.value)); }}
        sx={{ mt: 3 }}
      >
        {importChoices(preview).map((choice) => {
          return (
            <MenuItem key={choice} value={String(choice)}>
              {choice >= following ?
                i18n.t('federation:bluesky.import.all', { count: choice }) :
                i18n.t('federation:bluesky.import.latest', { count: choice })}
            </MenuItem>
          );
        })}
      </TextField>
      <DialogContentText sx={{ mt: 2 }}>
        {i18n.t('federation:bluesky.import.what', { posts: preview.posts_of_each || 20 })}
      </DialogContentText>
    </>
  );
};

ImportChoices.propTypes = {
  part: PropTypes.oneOf([FOLLOWERS, FOLLOWS]).isRequired,
  preview: PropTypes.shape({
    followers: PropTypes.number,
    more: PropTypes.bool,
    counted: PropTypes.number,
    following: PropTypes.number,
    most: PropTypes.number,
    posts_of_each: PropTypes.number,
  }).isRequired,
  isChannel: PropTypes.bool.isRequired,
  howMany: PropTypes.number.isRequired,
  onHowMany: PropTypes.func.isRequired,
};

// The viewer's own Bluesky account, connected or not.
//
// Anybody here can follow accounts on Bluesky and read them. Somebody who
// connects the account they have there also answers: a like, a repost or a
// reply given here to something from Bluesky is made there too, as that
// account.
//
// It is connected with the handle and a password made for an app, which
// Bluesky lets an account make and take back without touching its own
// password. The card says to use one, and where to make it. The server
// keeps neither: it exchanges the password for a token and keeps that.
//
// Nothing is drawn on an installation that does not write to Bluesky.
//
// Given a website, it is that website's own account, connected by one of
// its administrators: its notes are posted there too, so that people on
// Bluesky follow it there (docs/channels.md). A channel follows nobody, and
// answers from here only as itself, so there is no following to bring here
// and nothing for the viewer's own reply box to say; but it has followers
// there, and they are brought here as anybody's are.
const ActorsSettingsBluesky = ({ alertSuccess, alertError, profile = null }) => {
  const profileId = profile ? profile.id : 0;
  const [settings, setSettings] = useState(null);
  const [isAbsent, setIsAbsent] = useState(false);
  const [handle, setHandle] = useState('');
  const [password, setPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  // Connecting again with an app password that allows direct messages.
  const [isAllowing, setIsAllowing] = useState(false);
  const [allowPassword, setAllowPassword] = useState('');
  const nodeInfo = useSelector((state) => { return state.app.nodeInfo; });
  // The import whose dialog is open, FOLLOWERS or FOLLOWS.
  const [importing, setImporting] = useState(null);
  const [preview, setPreview] = useState(null);
  const [howMany, setHowMany] = useState(0);

  const isWorking = Boolean(settings && settings.connected && !settings.broken);
  // How far each import has got, kept by the server: a run still going
  // shows when the page is opened again, and whoever asked is told when it
  // ends, here if the card is open, and by a notification wherever they are.
  const { progress, refresh } = useImportProgress(profileId, isWorking, (part, ended) => {
    if (ended.state === 'done') {
      alertSuccess(endedMessage(part, ended));
    }
  });

  useEffect(() => {
    api.federation.blueskySettings(profileId).then((result) => {
      setSettings(result.data);
    }).catch((error) => {
      setIsAbsent(federation.isAbsent(error) || federation.reasonOf(error) === 'bluesky_writing_off');
    });
  }, [profileId]);

  if (isAbsent || !settings) {
    return null;
  }

  const took = (data) => {
    setSettings(data);
    // The reply box says whether a reply will reach Bluesky, from this:
    // the viewer's own account; and the composer, on a channel, from the
    // channel's.
    rememberOnBluesky(Boolean(data && data.connected && !data.broken), profileId);
  };

  const handleConnect = (event) => {
    event.preventDefault();
    setIsSaving(true);

    api.federation.connectBluesky({
      handle: handle.trim(),
      appPassword: password.trim(),
    }, profileId).then((result) => {
      took(result.data);
      setHandle('');
      setPassword('');
      alertSuccess(i18n.t('federation:bluesky.connected'));
    }).catch((error) => {
      const reason = federation.reasonOf(error);
      alertError(i18n.t(i18n.exists(`federation:bluesky.errors.${reason}`) ?
        `federation:bluesky.errors.${reason}` :
        'federation:bluesky.errors.failed'));
    }).finally(() => {
      setIsSaving(false);
    });
  };

  // Connects the same account again, with an app password that allows
  // direct messages (roadmap row 123, phase 5).
  const handleAllow = (event) => {
    event.preventDefault();
    setIsSaving(true);
    api.federation.connectBluesky({
      handle: settings.handle,
      appPassword: allowPassword.trim(),
    }, profileId).then((result) => {
      took(result.data);
      setIsAllowing(false);
      setAllowPassword('');
      if (result.data && result.data.messages) {
        alertSuccess(i18n.t('federation:bluesky.messages.allowed'));
      } else {
        alertError(i18n.t('federation:bluesky.messages.stillOff'));
      }
    }).catch((error) => {
      const reason = federation.reasonOf(error);
      alertError(i18n.t(i18n.exists(`federation:bluesky.errors.${reason}`) ?
        `federation:bluesky.errors.${reason}` :
        'federation:bluesky.errors.failed'));
    }).finally(() => {
      setIsSaving(false);
    });
  };

  const handleDisconnect = () => {
    setIsLeaving(false);
    setIsSaving(true);

    api.federation.disconnectBluesky(profileId).then((result) => {
      took(result.data);
      alertSuccess(i18n.t('federation:bluesky.disconnected'));
    }).catch(() => {
      alertError(i18n.t('federation:bluesky.errors.failed'));
    }).finally(() => {
      setIsSaving(false);
    });
  };

  // Asked about before it is done: it brings many at once, and is not
  // undone in one step. The dialog says how many there are, and, for the
  // accounts followed, lets a number of them be chosen.
  const openImport = (part) => {
    setPreview(null);
    setImporting(part);

    const asked = part === FOLLOWERS ?
      api.federation.previewBlueskyFollowers(profileId) :
      api.federation.previewBlueskyFollows();
    asked.then((result) => {
      const found = result.data || {};
      setPreview(found);
      setHowMany(Math.min(IMPORT_CHOICES[0], found.following || 0));
    }).catch(() => {
      setImporting(null);
      alertError(i18n.t('federation:bluesky.errors.bluesky_failed'));
    });
  };

  // Begun once: the server carries on with it after it has answered.
  const handleImport = () => {
    const part = importing;
    setImporting(null);
    setIsSaving(true);

    const begun = part === FOLLOWERS ?
      api.federation.importBlueskyFollowers(profileId) :
      api.federation.importBlueskyFollows(howMany);
    begun.then(() => {
      // The card shows how far it gets from here on.
      refresh();
    }).catch((error) => {
      const reason = federation.reasonOf(error);
      alertError(i18n.t(i18n.exists(`federation:bluesky.errors.${reason}`) ?
        `federation:bluesky.errors.${reason}` :
        'federation:bluesky.errors.failed'));
    }).finally(() => {
      setIsSaving(false);
    });
  };

  const works = isWorking;
  // Bluesky's chats in Messages: a person's own account, on a server with
  // messages, whose services say whether its password allows them.
  const showsMessages = works && !profile && typeof settings.messages === 'boolean' &&
    offers.messages(nodeInfo && nodeInfo.metadata);
  const runningPart = (part) => {
    return Boolean(progress && progress[part] && progress[part].state === 'running');
  };
  const lines = [FOLLOWERS, FOLLOWS].map((part) => {
    return { part, line: progressLine(part, progress && progress[part]) };
  }).filter((each) => { return each.line; });

  return (
    <Card component={works ? 'div' : 'form'} onSubmit={works ? undefined : handleConnect}>
      <CardHeader
        avatar={<Avatar><BlueskyIcon /></Avatar>}
        title={i18n.t('federation:bluesky.title')}
      />
      <Divider />
      <CardContent>
        <Typography variant="body2" color="textSecondary">
          {i18n.t(profile ? 'channels:settings.blueskyHelp' : 'federation:bluesky.help')}
        </Typography>

        {settings.connected &&
          <Typography variant="body2" sx={{ mt: 2 }}>
            {i18n.t('federation:bluesky.as')}
            {': '}
            <strong>{`@${settings.handle}`}</strong>
          </Typography>}

        {showsMessages &&
          <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
            {i18n.t(settings.messages ? 'federation:bluesky.messages.on' : 'federation:bluesky.messages.off')}
            {!settings.messages &&
              <>
                {' '}
                {/* A link's look, a button's part: it opens a dialog. */}
                {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
                <Link component="button" type="button" variant="body2" onClick={() => { setIsAllowing(true); }}>
                  {i18n.t('federation:bluesky.messages.allow')}
                </Link>
              </>}
          </Typography>}

        {/* What the imports do; while one runs, or after one stopped
            early, how far it got, in the same place: both are laid in one
            cell of a grid, the one not shown kept hidden, so that the
            card keeps its height as a run begins and ends; at least one
            line and its bar high, for a help that fits on one line. */}
        {works &&
          <Box sx={{ mt: 2, display: 'grid', minHeight: 32 }}>
            <Typography
              variant="body2"
              color="textSecondary"
              aria-hidden={lines.length > 0}
              sx={{ gridArea: '1 / 1', visibility: lines.length > 0 ? 'hidden' : 'visible' }}
            >
              {i18n.t(profile ? 'federation:bluesky.import.helpChannel' : 'federation:bluesky.import.help')}
            </Typography>
            <Box
              role="status"
              sx={{
                gridArea: '1 / 1', display: 'flex', flexDirection: 'column', gap: 1,
              }}
            >
              {lines.map(({ part, line }) => {
                return (
                  <Box key={part}>
                    <Typography variant="body2" color={line.stopped ? 'textSecondary' : 'textPrimary'}>
                      {line.text}
                    </Typography>
                    {!line.stopped &&
                      <LinearProgress
                        variant={line.value === null ? 'indeterminate' : 'determinate'}
                        value={line.value === null ? undefined : line.value}
                        aria-label={line.text}
                        sx={{ mt: 1 }}
                      />}
                  </Box>
                );
              })}
            </Box>
          </Box>}

        {settings.broken &&
          <Alert severity="warning" sx={{ mt: 2 }}>
            {i18n.t('federation:bluesky.broken')}
          </Alert>}

        {!works &&
          <>
            <TextField
              name="handle"
              label={i18n.t('federation:bluesky.handle.label')}
              helperText={i18n.t('federation:bluesky.handle.help')}
              value={handle}
              onChange={(event) => { setHandle(event.target.value); }}
              autoComplete="off"
              margin="normal"
              required
              fullWidth
            />
            <PasswordField
              name="app_password"
              label={i18n.t('federation:bluesky.password.label')}
              helperText={
                <>
                  {i18n.t('federation:bluesky.password.help')}
                  {' '}
                  <Link href={APP_PASSWORDS} target="_blank" rel="noopener noreferrer">
                    {i18n.t('federation:bluesky.password.where')}
                  </Link>
                </>
              }
              value={password}
              onChange={(event) => { setPassword(event.target.value); }}
              autoComplete="off"
              margin="normal"
              required
              fullWidth
            />
          </>}
      </CardContent>
      <CardActions
        disableSpacing={works}
        // Three in a row on a wide screen; on a mobile, Disconnect on a
        // line of its own above the two imports, which would not fit
        // beside it.
        sx={works ?
          { justifyContent: 'flex-end', flexWrap: { xs: 'wrap', sm: 'nowrap' }, gap: 1 } :
          { justifyContent: 'flex-end' }}
      >
        {works ?
          <>
            {/* Disconnect, then each import, saying what it brings: two
                of them, rather than one that does both, and three buttons
                in the row (the user, 2026-12-12). A website follows
                nobody. */}
            <Button
              fullWidth
              variant="outlined"
              color="error"
              disabled={isSaving}
              onClick={() => { setIsLeaving(true); }}
              sx={{ flex: { xs: '1 1 100%', sm: '1 1 0' } }}
            >
              {i18n.t('federation:bluesky.disconnect')}
            </Button>
            <Button
              fullWidth
              variant="outlined"
              disabled={isSaving || runningPart(FOLLOWERS)}
              onClick={() => { openImport(FOLLOWERS); }}
              sx={{ flex: '1 1 0', whiteSpace: 'nowrap' }}
            >
              {i18n.t('federation:bluesky.import.followersAction')}
            </Button>
            {!profile &&
              <Button
                fullWidth
                variant="outlined"
                disabled={isSaving || runningPart(FOLLOWS)}
                onClick={() => { openImport(FOLLOWS); }}
                sx={{ flex: '1 1 0', whiteSpace: 'nowrap' }}
              >
                {i18n.t('federation:bluesky.import.followsAction')}
              </Button>}
          </> :
          <>
            {settings.connected &&
              <Button
                fullWidth
                variant="outlined"
                color="error"
                disabled={isSaving}
                onClick={() => { setIsLeaving(true); }}
              >
                {i18n.t('federation:bluesky.disconnect')}
              </Button>}
            <Button
              fullWidth
              type="submit"
              variant="contained"
              color="secondary"
              disabled={isSaving || !handle.trim() || !password.trim()}
            >
              {i18n.t('federation:bluesky.connect')}
            </Button>
          </>}
      </CardActions>
      <Dialog
        open={Boolean(importing)}
        onClose={() => { setImporting(null); }}
        fullWidth
        maxWidth="sm"
        aria-labelledby="bluesky-import-title"
      >
        <DialogTitle id="bluesky-import-title">
          {i18n.t(importing === FOLLOWS ?
            'federation:bluesky.import.followsTitle' :
            'federation:bluesky.import.followersTitle')}
        </DialogTitle>
        <DialogContent>
          {!preview && <LinearProgress />}
          {preview && importing &&
            <ImportChoices
              part={importing}
              preview={preview}
              isChannel={Boolean(profile)}
              howMany={howMany}
              onHowMany={setHowMany}
            />}
        </DialogContent>
        <DialogActions>
          <Button fullWidth variant="outlined" onClick={() => { setImporting(null); }}>
            {i18n.t('actions:cancel')}
          </Button>
          <Button
            fullWidth
            variant="contained"
            color="secondary"
            disabled={!canImport(importing, preview, howMany)}
            onClick={handleImport}
          >
            {i18n.t('federation:bluesky.import.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={isAllowing}
        onClose={() => { setIsAllowing(false); }}
        fullWidth
        maxWidth="sm"
        aria-labelledby="bluesky-allow-title"
        slotProps={{ paper: { component: 'form', onSubmit: handleAllow } }}
      >
        <DialogTitle id="bluesky-allow-title">{i18n.t('federation:bluesky.messages.title')}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {i18n.t('federation:bluesky.messages.how')}
            {' '}
            <Link href={APP_PASSWORDS} target="_blank" rel="noopener noreferrer">
              {i18n.t('federation:bluesky.password.where')}
            </Link>
          </DialogContentText>
          <PasswordField
            name="app_password"
            label={i18n.t('federation:bluesky.password.label')}
            helperText=" "
            value={allowPassword}
            onChange={(event) => { setAllowPassword(event.target.value); }}
            autoComplete="off"
            margin="normal"
            required
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button fullWidth variant="outlined" onClick={() => { setIsAllowing(false); }}>
            {i18n.t('actions:cancel')}
          </Button>
          <Button
            fullWidth
            type="submit"
            variant="contained"
            color="secondary"
            disabled={isSaving || !allowPassword.trim()}
          >
            {i18n.t('federation:bluesky.messages.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={isLeaving}
        onClose={() => { setIsLeaving(false); }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{i18n.t('federation:bluesky.leave.title')}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {i18n.t('federation:bluesky.leave.body')}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button fullWidth variant="outlined" onClick={() => { setIsLeaving(false); }}>
            {i18n.t('actions:cancel')}
          </Button>
          <Button fullWidth variant="contained" color="error" onClick={handleDisconnect}>
            {i18n.t('federation:bluesky.disconnect')}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
};

ActorsSettingsBluesky.propTypes = {
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  // A website the viewer looks after; left out, the viewer.
  profile: PropTypes.shape({ id: PropTypes.number }),
};

const mapDispatchToProps = (dispatch) => {
  return {
    alertSuccess: (message) => {
      return dispatch(actions.app.alert.success(message));
    },
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
  };
};

export default connect(null, mapDispatchToProps)(ActorsSettingsBluesky);
