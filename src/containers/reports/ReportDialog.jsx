import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect, useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import MenuItem from '@mui/material/MenuItem';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';
import utils from '../../utils';
import useActorRules from '../actors/Read/useRules';
import { textIn, useRules } from '../site/useSite';

const DETAILS_MAX = 1000;

// "Breaks a rule": not one of the installation's reasons, for the rules are
// the reasons (roadmap row 102, part 6).
const RULE = 'rule';

const isRulesProfile = (node) => {
  const type = (node && node.type) || '';
  return type.includes('.group.') || type.includes('.event.');
};

// The group or event whose rules the node is under: itself, or the one it
// was posted in.
const rulesProfileOf = (node) => {
  if (isRulesProfile(node)) {
    return node;
  }
  if (isRulesProfile(node.owner)) {
    return node.owner;
  }
  return null;
};

// The reasons for one kind of node in one language do not change while the
// app is open, so each list is fetched once. Keyed by both: switching
// language must not show the previous language's labels.
const reasonsCache = new Map();

const loadReasons = (type) => {
  const lang = i18n.language;
  const key = `${lang}:${type}`;

  if (!reasonsCache.has(key)) {
    reasonsCache.set(key, api.abuseReports.reasons(type, lang)
      .then(({ data }) => {
        return data.data || [];
      })
      .catch((err) => {
        // A failed load must not be remembered as the answer.
        reasonsCache.delete(key);
        throw err;
      }));
  }

  return reasonsCache.get(key);
};

const submitError = (err) => {
  const response = err && err.response;
  const status = response && response.status;
  const code = response && response.data && response.data.error;

  if (status === 404) {
    return i18n.t('abuseReports:errors.notFound');
  }
  if (status === 429) {
    return i18n.t('abuseReports:errors.tooMany');
  }
  if (code === 'own_content') {
    return i18n.t('abuseReports:errors.ownContent');
  }
  if (code === 'reason_not_applicable') {
    return i18n.t('abuseReports:errors.reasonNotApplicable');
  }
  if (code === 'details_required') {
    return i18n.t('abuseReports:errors.detailsRequired');
  }
  if (code === 'rule_required') {
    return i18n.t('abuseReports:errors.chooseRule');
  }
  if (code === 'rule_not_applicable') {
    return i18n.t('abuseReports:errors.ruleNotApplicable');
  }

  return i18n.t('abuseReports:errors.generic');
};

// The server a post or a profile from the fediverse can be reported to as
// well, or '' (roadmap row 177): not a hashtag or a place, which are
// nobody's there.
const { domainOf, fromFediverse } = utils.federation;

const forwardServer = (node) => {
  const type = (node && node.type) || '';
  if (!fromFediverse(node) || !(type.includes('node.actor.') || type.includes('node.medium.'))) {
    return '';
  }
  return domainOf(node) || domainOf(node.author) || '';
};

// Whether it is a post or a profile from Bluesky, which can be reported
// there from the reporter's own connected account, and only so: Bluesky
// has reports made by people, not servers.
const fromBluesky = (node) => {
  const type = (node && node.type) || '';
  return typeof node.uri === 'string' && node.uri.startsWith('at://') &&
    (type.includes('node.actor.') || type.includes('node.medium.'));
};

// The form somebody fills in to report a node: a reason from the
// installation's list, or a rule it breaks, the site's or its group's or
// event's; and, if they wish or the reason demands, a few words.
//
// Rendered only while open, so every opening starts from an empty form.
const ReportDialog = ({
  node,
  messages = null,
  onClose,
  alertError,
  alertSuccess,
}) => {
  const [reasons, setReasons] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reasonKey, setReasonKey] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // The rule chosen, by its place in `rules`.
  const [ruleIndex, setRuleIndex] = useState('');
  // Sent on to its own server as well, at the reporter's choice.
  const [forward, setForward] = useState(false);
  // The reporter's own Bluesky account, when it is connected and works,
  // for something from Bluesky.
  const [blueskyHandle, setBlueskyHandle] = useState('');
  const bluesky = fromBluesky(node);
  // Whether that is known yet. The form waits for it, so that the tick
  // does not arrive after the rest and push the buttons down.
  const [blueskyKnown, setBlueskyKnown] = useState(!bluesky);
  const server = bluesky ? (blueskyHandle && 'Bluesky') : forwardServer(node);

  const { site } = useRules();
  const rulesOn = useSelector((state) => {
    const { metadata } = state.app.nodeInfo || {};
    return !metadata || metadata.siteRules !== false;
  });
  const profile = rulesProfileOf(node);
  const profileRules = useActorRules(profile);

  // Every rule it could break, in one list: a group or an event has the
  // site's rules and its own after them. Each knows whose it is, for the
  // server.
  const siteItems = (rulesOn && site && site.rules && site.rules.items) || [];
  const ownItems = (profile && profileRules && profileRules.items) || [];
  const rules = [
    ...siteItems.map((item) => {
      return { profileId: 0, title: textIn(item.title, i18n.language) };
    }),
    ...ownItems.map((item) => {
      return { profileId: profile.id, title: item.title };
    }),
  ];
  const chosenRule = ruleIndex === '' ? null : rules[ruleIndex] || null;

  useEffect(() => {
    let current = true;

    loadReasons(node.type)
      .then((list) => {
        if (current) {
          setReasons(list);
        }
      })
      .catch(() => {
        if (current) {
          setLoadFailed(true);
        }
      });

    return () => {
      current = false;
    };
  }, [node.type]);

  useEffect(() => {
    if (!bluesky) {
      return undefined;
    }
    let current = true;
    api.federation.blueskySettings()
      .then((response) => {
        const account = response.data || {};
        if (current && account.connected && !account.broken) {
          setBlueskyHandle(account.handle);
        }
      })
      .catch(() => {
        // Not connected, or this server does not write to Bluesky: no tick.
      })
      .finally(() => {
        if (current) {
          setBlueskyKnown(true);
        }
      });
    return () => {
      current = false;
    };
  }, [bluesky]);

  // The form, once everything it shows is known.
  const ready = Boolean(reasons) && blueskyKnown;

  const breaksRule = reasonKey === RULE;
  const reason = breaksRule ? null : (reasons || []).find((item) => {
    return item.key === reasonKey;
  });
  const detailsRequired = Boolean(reason && reason.requiresDetails);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }
    if (!reason && !breaksRule) {
      setError(i18n.t('abuseReports:errors.chooseReason'));
      return;
    }
    if (breaksRule && !chosenRule) {
      setError(i18n.t('abuseReports:errors.chooseRule'));
      return;
    }
    if (detailsRequired && !details.trim()) {
      setError(i18n.t('abuseReports:errors.detailsRequired'));
      return;
    }

    setSubmitting(true);

    api.abuseReports.add({
      targetId: node.id,
      reasonKey,
      details: details.trim(),
      rule: chosenRule ? chosenRule.title : '',
      ruleProfileId: chosenRule ? chosenRule.profileId : 0,
      forward: Boolean(server) && forward,
      messages,
    })
      .then((response) => {
        const sentTo = response.data && response.data.forwardedTo;
        if (server && forward) {
          alertSuccess(sentTo ?
            i18n.t('abuseReports:alerts.forwarded', { server: bluesky ? server : sentTo }) :
            i18n.t('abuseReports:alerts.notForwarded', { server }));
        } else {
          alertSuccess(response.status === 200 ?
            i18n.t('abuseReports:alerts.updated') :
            i18n.t('abuseReports:alerts.reported'));
        }
        onClose();
      })
      .catch((err) => {
        setSubmitting(false);

        const status = err && err.response && err.response.status;
        if (status === 400) {
          setError(submitError(err));
          return;
        }

        // Nothing the form can fix: say so and get out of the way.
        alertError(submitError(err));
        onClose();
      });
  };

  return (
    <Dialog
      open
      onClose={submitting ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="report-dialog-title"
    >
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle id="report-dialog-title">
          {i18n.t('abuseReports:dialog.cTitle')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText variant="body2" gutterBottom>
            {i18n.t('abuseReports:dialog.cDescription')}
          </DialogContentText>

          {!ready && !loadFailed &&
            <Typography variant="body2" color="textSecondary">
              {i18n.t('abuseReports:dialog.loading')}
            </Typography>}

          {loadFailed &&
            <Typography variant="body2" color="error">
              {i18n.t('abuseReports:dialog.loadError')}
            </Typography>}

          {ready &&
            <FormControl
              variant="standard"
              margin="normal"
              error={Boolean(error) && !reason && !chosenRule}
              fullWidth
            >
              <RadioGroup
                name="reason"
                value={reasonKey}
                onChange={(event) => {
                  setReasonKey(event.target.value);
                  setError('');
                }}
              >
                {rules.length > 0 &&
                  <FormControlLabel
                    value={RULE}
                    control={<Radio size="small" />}
                    label={i18n.t('abuseReports:dialog.rule')}
                    disabled={submitting}
                  />}
                {/* Which rule, right under the choice. */}
                {breaksRule &&
                  <TextField
                    select
                    variant="outlined"
                    size="small"
                    name="rule"
                    label={i18n.t('abuseReports:dialog.whichRule')}
                    value={ruleIndex}
                    onChange={(event) => {
                      setRuleIndex(event.target.value);
                      setError('');
                    }}
                    disabled={submitting}
                    sx={{ mt: 1, mb: 1 }}
                    fullWidth
                  >
                    {rules.map((item, index) => {
                      return (
                        <MenuItem key={`${item.profileId}-${item.title}`} value={index}>
                          {item.title}
                        </MenuItem>
                      );
                    })}
                  </TextField>}
                {reasons.map((item) => {
                  return (
                    <FormControlLabel
                      key={item.key}
                      value={item.key}
                      control={<Radio size="small" />}
                      label={item.label}
                      disabled={submitting}
                    />
                  );
                })}
              </RadioGroup>
              {/* What the chosen reason means, so the choice is not made on
                  a one-word label alone. */}
              {reason && reason.description &&
                <FormHelperText error={false}>
                  {reason.description}
                </FormHelperText>}
            </FormControl>}

          {ready &&
            <TextField
              variant="outlined"
              name="details"
              label={detailsRequired ?
                i18n.t('abuseReports:dialog.detailsRequired') :
                i18n.t('abuseReports:dialog.details')}
              value={details}
              onChange={(event) => {
                setDetails(event.target.value.slice(0, DETAILS_MAX));
                setError('');
              }}
              helperText={i18n.t('abuseReports:dialog.detailsHint', {
                count: details.length,
                max: DETAILS_MAX,
              })}
              required={detailsRequired}
              disabled={submitting}
              margin="normal"
              fullWidth
              multiline
              minRows={2}
              slotProps={{
                htmlInput: { maxLength: DETAILS_MAX },
              }}
            />}

          {/* Its own server, told as well: what goes, and what does not,
              said beside the choice. */}
          {ready && server &&
            <FormControlLabel
              sx={{ alignItems: 'flex-start', mt: 1 }}
              control={
                <Switch
                  size="small"
                  checked={forward}
                  onChange={(event) => {
                    setForward(event.target.checked);
                  }}
                  disabled={submitting}
                />
              }
              label={
                <Box>
                  <Typography variant="body2">
                    {i18n.t('abuseReports:dialog.forward', { server })}
                  </Typography>
                  <Typography variant="caption" color="textSecondary" component="p">
                    {bluesky ?
                      i18n.t('abuseReports:dialog.forwardHintBluesky', { handle: blueskyHandle }) :
                      i18n.t('abuseReports:dialog.forwardHint')}
                  </Typography>
                </Box>
              }
            />}

          {error &&
            <Typography variant="body2" color="error" role="alert">
              {error}
            </Typography>}
        </DialogContent>
        <DialogActions>
          <Button fullWidth onClick={onClose} disabled={submitting}>
            {i18n.t('actions:cancel')}
          </Button>
          <Button
            fullWidth
            type="submit"
            color="primary"
            variant="contained"
            disabled={submitting || !ready}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {submitting ?
              i18n.t('abuseReports:dialog.submitting') :
              i18n.t('abuseReports:dialog.submit')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

ReportDialog.propTypes = {
  // Anything with an id and a type: a person, a group, a post, a reply,
  // a hashtag or a place.
  node: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.string.isRequired,
  }).isRequired,
  // A person's messages being reported: the chat, and those picked.
  messages: PropTypes.shape({
    chatId: PropTypes.number.isRequired,
    ids: PropTypes.arrayOf(PropTypes.number).isRequired,
  }),
  onClose: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  alertSuccess: PropTypes.func.isRequired,
};

const mapDispatchToProps = (dispatch) => {
  return {
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
    alertSuccess: (message) => {
      return dispatch(actions.app.alert.success(message));
    },
  };
};

export default connect(null, mapDispatchToProps)(ReportDialog);
