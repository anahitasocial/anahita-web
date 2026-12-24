import React, { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
import InfiniteScroll from 'react-infinite-scroll-component';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import Progress from '../../../components/Progress';
import api from '../../../api';
import i18n from '../../../languages';
import utils from '../../../utils';

const LIMIT = 20;

// As much as an appeal may say, as abuse-report-service keeps.
const TEXT_MAX = 1000;

// The chip for each status of an appeal.
const CHIP_COLOURS = { open: 'default', accepted: 'success', rejected: 'default' };

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(i18n.language, {
    dateStyle: 'medium',
  });
};

// What was decided, in one sentence: about the reader themselves, or about
// a group, an event or a channel, which is named. The log keeps a profile's
// alias; its name, while the profile is there, reads better.
export const sentence = (decision) => {
  const aboutProfile = decision.targetType &&
    decision.targetType.includes('.actor.') && !decision.targetType.includes('.person.');
  const key = aboutProfile ?
    `appeals:decisions.profile.${decision.action}` :
    `appeals:decisions.actions.${decision.action}`;
  return i18n.exists(key) ?
    i18n.t(key, { name: (aboutProfile && decision.target?.name) || decision.targetName || '' }) :
    i18n.t('appeals:decisions.other');
};

// The lines under it: why, when, and the appeal.
export const lines = (decision) => {
  const said = [];
  const why = [decision.rule, decision.reason].filter(Boolean).join(' — ');
  if (why) {
    said.push(i18n.t('appeals:decisions.why', { why }));
  }
  said.push(formatDate(decision.createdAt));
  const { appeal } = decision;
  if (appeal) {
    said.push(i18n.t('appeals:decisions.yourAppeal', { text: appeal.text }));
    if (appeal.note) {
      said.push(i18n.t('appeals:decisions.answer', { note: appeal.note }));
    }
    if (appeal.status === 'accepted' && decision.action === 'post-deleted') {
      said.push(i18n.t('appeals:decisions.backHereOnly'));
    }
  } else if (decision.canAppeal) {
    said.push(i18n.t('appeals:decisions.until', { date: formatDate(decision.appealEndsAt) }));
  } else {
    said.push(i18n.t('appeals:decisions.closed', { date: formatDate(decision.appealEndsAt) }));
  }
  return said;
};

// The dialog that appeals one decision: one field, and until when.
const AppealDialog = ({ decision, onClose, onAppealed }) => {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const send = (event) => {
    event.preventDefault();
    const words = text.trim();
    if (!words) {
      setError(i18n.t('appeals:dialog.empty'));
      return;
    }
    setSending(true);
    api.abuseReports.appeal(decision.id, words)
      .then(({ data }) => {
        onAppealed(decision, data);
      })
      .catch((failure) => {
        const answer = failure.response || {};
        const reason = (answer.data && answer.data.error) || '';
        if (reason === 'appeal_closed') {
          setError(i18n.t('appeals:dialog.closed'));
        } else if (reason === 'appealed_already') {
          setError(i18n.t('appeals:dialog.already'));
        } else {
          setError(i18n.t('appeals:dialog.failed'));
        }
        setSending(false);
      });
  };

  return (
    <Dialog
      open
      onClose={sending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="appeal-dialog-title"
    >
      <form onSubmit={send} noValidate>
        <DialogTitle id="appeal-dialog-title">
          {i18n.t('appeals:dialog.cTitle')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText variant="body2" gutterBottom>
            {i18n.t('appeals:dialog.cDescription', { date: formatDate(decision.appealEndsAt) })}
          </DialogContentText>
          <TextField
            variant="outlined"
            name="text"
            label={i18n.t('appeals:dialog.field')}
            value={text}
            onChange={(event) => {
              setText(event.target.value.slice(0, TEXT_MAX));
              setError('');
            }}
            error={Boolean(error)}
            helperText={error || ' '}
            disabled={sending}
            margin="normal"
            fullWidth
            multiline
            minRows={3}
            autoFocus
            slotProps={{
              htmlInput: { maxLength: TEXT_MAX },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button fullWidth onClick={onClose} disabled={sending}>
            {i18n.t('actions:cancel')}
          </Button>
          <Button
            fullWidth
            type="submit"
            color="primary"
            variant="contained"
            disabled={sending}
            startIcon={sending ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {i18n.t('appeals:dialog.send')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

AppealDialog.propTypes = {
  decision: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  onAppealed: PropTypes.func.isRequired,
};

// The decisions of the server's administrators (roadmap row 158 of
// anahita-services): about the viewer, on their own settings, with
// `profileId` 0; or about a group, an event or a channel, on its settings,
// for its admins. One flat list, newest first, each with its reason, its
// appeal, and Appeal while it can be.
const ActorDecisions = ({ profileId = 0 }) => {
  const [items, setItems] = useState(null);
  const [total, setTotal] = useState(0);
  const [failed, setFailed] = useState(false);
  const [appealing, setAppealing] = useState(null);

  const read = useCallback((offset) => {
    return api.abuseReports.browseDecisions({ profileId, limit: LIMIT, offset })
      .then(({ data }) => {
        setItems((before) => {
          return [...(offset > 0 && before ? before : []), ...(data.data || [])];
        });
        setTotal((data.pagination && data.pagination.total) || 0);
      })
      .catch(() => {
        setFailed(true);
      });
  }, [profileId]);

  useEffect(() => {
    setItems(null);
    setFailed(false);
    read(0);
  }, [read]);

  const appealed = (decision, appeal) => {
    setItems((before) => {
      return before.map((each) => {
        return each.id === decision.id ? { ...each, appeal, canAppeal: false } : each;
      });
    });
    setAppealing(null);
  };

  if (failed && !items) {
    return (
      <CardContent>
        <Typography variant="body2" color="error">
          {i18n.t('appeals:decisions.loadError')}
        </Typography>
      </CardContent>
    );
  }

  if (!items) {
    return <Progress />;
  }

  return (
    <>
      <CardContent>
        <Typography variant="body2" color="textSecondary">
          {i18n.t('appeals:decisions.intro')}
        </Typography>
      </CardContent>
      <Divider />
      {items.length === 0 &&
        <CardContent>
          <Typography variant="body2" color="textSecondary">
            {i18n.t('appeals:decisions.none')}
          </Typography>
        </CardContent>}
      {items.length > 0 &&
        <InfiniteScroll
          dataLength={items.length}
          next={() => { return read(items.length); }}
          hasMore={items.length < total && !failed}
          loader={<Progress key="decisions-progress" />}
          style={{ overflow: 'visible' }}
        >
          <List disablePadding>
            {items.map((decision) => {
              const status = decision.appeal && decision.appeal.status;
              const post = decision.action === 'warning-set' && decision.target;
              return (
                <ListItem
                  key={`decision-${decision.id}`}
                  divider
                  alignItems="flex-start"
                  secondaryAction={decision.canAppeal &&
                    <Button
                      size="small"
                      onClick={() => {
                        setAppealing(decision);
                      }}
                    >
                      {i18n.t('appeals:decisions.appeal')}
                    </Button>}
                >
                  <ListItemText
                    disableTypography
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                        >
                          {post ?
                            <Link component={RouterLink} to={utils.node.getURL(post)} color="inherit">
                              {sentence(decision)}
                            </Link> :
                            sentence(decision)}
                        </Typography>
                        {status &&
                          <Chip
                            size="small"
                            color={CHIP_COLOURS[status] || 'default'}
                            label={i18n.t(`appeals:decisions.statuses.${status}`)}
                          />}
                      </Box>
                    }
                    secondary={lines(decision).map((line, index) => {
                      return (
                        <Typography
                          // eslint-disable-next-line react/no-array-index-key
                          key={`line-${index}`}
                          variant="body2"
                          color="textSecondary"
                          component="div"
                          sx={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}
                        >
                          {line}
                        </Typography>
                      );
                    })}
                  />
                </ListItem>
              );
            })}
          </List>
        </InfiniteScroll>}
      {appealing &&
        <AppealDialog
          decision={appealing}
          onClose={() => { setAppealing(null); }}
          onAppealed={appealed}
        />}
    </>
  );
};

ActorDecisions.propTypes = {
  profileId: PropTypes.number,
};

export default ActorDecisions;
