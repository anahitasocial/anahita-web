import React, { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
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
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import Progress from '../../../components/Progress';
import actions from '../../../actions';
import api from '../../../api';
import i18n from '../../../languages';

const LIMIT = 20;

// As much as a note may say, as abuse-report-service keeps.
const NOTE_MAX = 2000;

const CHIP_COLOURS = { open: 'default', accepted: 'success', rejected: 'default' };

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(i18n.language, {
    dateStyle: 'medium',
  });
};

const nameOf = (node) => {
  return (node && (node.name || node.alias)) || '';
};

// What was appealed, in a few words: the decision, its post or profile
// named. A profile by its name while it is there; the log keeps its handle.
export const title = (appeal) => {
  const decision = appeal.decision || {};
  const key = `appeals:admin.of.${decision.action}`;
  const isProfile = decision.targetType && decision.targetType.includes('.actor.');
  const name = (isProfile && nameOf(decision.target)) || decision.targetName || '';
  return i18n.exists(key) ? i18n.t(key, { name }) : i18n.t('appeals:admin.other');
};

// The lines under it: who appealed and when, the decision and its reason,
// the person's words, and the answer once there is one.
export const lines = (appeal, viewerIsDecider = false) => {
  const decision = appeal.decision || {};
  const said = [
    i18n.t('appeals:admin.by', { name: nameOf(appeal.person), date: formatDate(appeal.createdAt) }),
    i18n.t('appeals:admin.decided', { name: nameOf(appeal.decidedBy), date: formatDate(decision.createdAt) }),
  ];
  const why = [decision.rule, decision.reason].filter(Boolean).join(' — ');
  if (why) {
    said.push(i18n.t('appeals:admin.why', { why }));
  }
  said.push(i18n.t('appeals:admin.words', { text: appeal.text }));
  if (appeal.status !== 'open') {
    said.push(i18n.t('appeals:admin.answeredBy', {
      status: i18n.t(`appeals:admin.statuses.${appeal.status}`),
      name: nameOf(appeal.answeredBy),
      date: formatDate(appeal.answeredAt),
    }));
    if (appeal.note) {
      said.push(i18n.t('appeals:admin.note', { note: appeal.note }));
    }
  } else if (!appeal.canAnswer && viewerIsDecider) {
    said.push(i18n.t('appeals:admin.ownDecision'));
  }
  return said;
};

// Accept or Reject, with a note the person is told.
const AnswerDialog = ({
  appeal,
  accept,
  onClose,
  onAnswered,
}) => {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const name = nameOf(appeal.person);
  const decision = appeal.decision || {};
  let description = i18n.t('appeals:admin.dialog.rejectDescription', { name });
  if (accept) {
    description = decision.action === 'post-deleted' ?
      i18n.t('appeals:admin.dialog.acceptPostDeleted', { name }) :
      i18n.t('appeals:admin.dialog.acceptDescription', { name });
  }

  const send = (event) => {
    event.preventDefault();
    setSending(true);
    const answer = accept ? api.abuseReports.acceptAppeal : api.abuseReports.rejectAppeal;
    answer(appeal.id, note.trim())
      .then(() => {
        onAnswered(appeal);
      })
      .catch((failure) => {
        const reason = (failure.response && failure.response.data &&
          failure.response.data.error) || '';
        const known = {
          answered_already: 'answered',
          gone: 'gone',
          own_decision: 'own',
          own_appeal: 'own',
        };
        setError(i18n.t(`appeals:admin.dialog.${known[reason] || 'failed'}`));
        setSending(false);
      });
  };

  const titleId = 'appeal-answer-title';
  return (
    <Dialog
      open
      onClose={sending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby={titleId}
    >
      <form onSubmit={send} noValidate>
        <DialogTitle id={titleId}>
          {i18n.t(accept ? 'appeals:admin.dialog.acceptTitle' : 'appeals:admin.dialog.rejectTitle')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText variant="body2" gutterBottom>
            {description}
          </DialogContentText>
          <TextField
            variant="outlined"
            name="note"
            label={i18n.t('appeals:admin.dialog.note')}
            value={note}
            onChange={(event) => {
              setNote(event.target.value.slice(0, NOTE_MAX));
              setError('');
            }}
            error={Boolean(error)}
            helperText={error || ' '}
            disabled={sending}
            margin="normal"
            fullWidth
            multiline
            minRows={2}
            autoFocus
            slotProps={{
              htmlInput: { maxLength: NOTE_MAX },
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
            {i18n.t(accept ? 'appeals:admin.accept' : 'appeals:admin.reject')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

AnswerDialog.propTypes = {
  appeal: PropTypes.object.isRequired,
  accept: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAnswered: PropTypes.func.isRequired,
};

// The appeals of one status, newest first, in Administration › Reports
// (roadmap row 158 of anahita-services). An open one the viewer may answer
// has Reject and Accept under it; one of their own decisions waits for
// another administrator, unless there is none.
const ReportsAppeals = ({
  status,
  viewerId,
  alertError,
  readCounts,
}) => {
  const [items, setItems] = useState(null);
  const [total, setTotal] = useState(0);
  const [answering, setAnswering] = useState(null);

  const read = useCallback((offset) => {
    return api.abuseReports.browseAppeals({ status, limit: LIMIT, offset })
      .then(({ data }) => {
        setItems((before) => {
          return [...(offset > 0 && before ? before : []), ...(data.data || [])];
        });
        setTotal((data.pagination && data.pagination.total) || 0);
      })
      .catch(() => {
        setItems((before) => { return before || []; });
        alertError(i18n.t('appeals:admin.loadError'));
      });
  }, [status, alertError]);

  useEffect(() => {
    setItems(null);
    read(0);
  }, [read]);

  // An answered appeal leaves the open list; the menu's number goes down.
  const answered = (appeal) => {
    setItems((before) => {
      return before.filter((each) => { return each.id !== appeal.id; });
    });
    setTotal((before) => { return Math.max(0, before - 1); });
    setAnswering(null);
    readCounts();
  };

  if (!items) {
    return <Progress />;
  }

  if (items.length === 0) {
    return (
      <CardContent>
        <Typography variant="body2" color="textSecondary">
          {i18n.t(`appeals:admin.empty.${status}`)}
        </Typography>
      </CardContent>
    );
  }

  return (
    <>
      <InfiniteScroll
        dataLength={items.length}
        next={() => { return read(items.length); }}
        hasMore={items.length < total}
        loader={<Progress key="appeals-progress" />}
        style={{ overflow: 'visible' }}
      >
        <List disablePadding>
          {items.map((appeal) => {
            const isDecider = appeal.decidedBy && appeal.decidedBy.id === viewerId;
            return (
              <ListItem key={`appeal-${appeal.id}`} divider alignItems="flex-start">
                <ListItemText
                  disableTypography
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                      <Typography
                        variant="subtitle1"
                        sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                      >
                        {title(appeal)}
                      </Typography>
                      {appeal.status !== 'open' &&
                        <Chip
                          size="small"
                          color={CHIP_COLOURS[appeal.status] || 'default'}
                          label={i18n.t(`appeals:admin.statuses.${appeal.status}`)}
                        />}
                    </Box>
                  }
                  secondary={
                    <>
                      {lines(appeal, isDecider).map((line, index) => {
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
                      {appeal.canAnswer &&
                        <Box sx={{
                          display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1,
                        }}
                        >
                          <Button
                            size="small"
                            onClick={() => { setAnswering({ appeal, accept: false }); }}
                          >
                            {i18n.t('appeals:admin.reject')}
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => { setAnswering({ appeal, accept: true }); }}
                          >
                            {i18n.t('appeals:admin.accept')}
                          </Button>
                        </Box>}
                    </>
                  }
                />
              </ListItem>
            );
          })}
        </List>
      </InfiniteScroll>
      {answering &&
        <AnswerDialog
          appeal={answering.appeal}
          accept={answering.accept}
          onClose={() => { setAnswering(null); }}
          onAnswered={answered}
        />}
    </>
  );
};

ReportsAppeals.propTypes = {
  status: PropTypes.oneOf(['open', 'accepted', 'rejected']).isRequired,
  viewerId: PropTypes.number,
  alertError: PropTypes.func.isRequired,
  readCounts: PropTypes.func.isRequired,
};

const mapStateToProps = (state) => {
  return { viewerId: state.session.viewer && state.session.viewer.id };
};

const mapDispatchToProps = (dispatch) => {
  return {
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
    readCounts: () => {
      return dispatch(actions.admin.readCounts());
    },
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ReportsAppeals);
