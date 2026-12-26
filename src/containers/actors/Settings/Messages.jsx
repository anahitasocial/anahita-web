import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { useLocation } from 'react-router-dom';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';

import actions from '../../../actions';
import api from '../../../api';
import i18n from '../../../languages';
import offers from '../../../utils/offers';

const ALLOW = ['following', 'following_followers', 'anyone', 'nobody'];

// Who may begin a chat with the viewer, and whether their messages are in
// the downloads of the people they write to (row 123). Saved as it is
// chosen. Their own, and shown on their own settings only; on a server with
// no message-service nothing is drawn. Reached as #messages, from the ⚙ in
// Messages, it is scrolled to once it is there.
const ActorsSettingsMessages = ({ isOffered, alertSuccess, alertError }) => {
  const [choices, setChoices] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const { hash } = useLocation();
  const card = useRef(null);
  const loaded = Boolean(choices);

  useEffect(() => {
    if (loaded && hash === '#messages' && card.current) {
      card.current.scrollIntoView({ block: 'start' });
    }
  }, [loaded, hash]);

  useEffect(() => {
    if (!isOffered) {
      return;
    }
    api.messages.settings().then((result) => {
      setChoices(result.data);
    }).catch(() => {});
  }, [isOffered]);

  if (!isOffered || !choices) {
    return null;
  }

  const save = (changes) => {
    const before = choices;
    setChoices({ ...choices, ...changes });
    setIsSaving(true);
    const next = { ...choices, ...changes };
    api.messages.editSettings({
      allow: next.allow,
      inDownloads: next.inDownloads,
    }).then((result) => {
      setChoices(result.data);
      alertSuccess(i18n.t('messages:settings.saved'));
    }).catch(() => {
      setChoices(before);
      alertError(i18n.t('messages:settings.notSaved'));
    }).finally(() => {
      setIsSaving(false);
    });
  };

  return (
    <Card id="messages" ref={card} sx={{ scrollMarginTop: 72 }}>
      <CardHeader title={i18n.t('messages:settings.title')} />
      <CardContent sx={{ pt: 0 }}>
        <FormControl disabled={isSaving}>
          <FormLabel id="messages-allow">
            {i18n.t('messages:settings.who')}
          </FormLabel>
          <RadioGroup
            aria-labelledby="messages-allow"
            value={choices.allow}
            onChange={(event) => { save({ allow: event.target.value }); }}
          >
            {ALLOW.map((value) => {
              return (
                <FormControlLabel
                  key={value}
                  value={value}
                  control={<Radio />}
                  label={i18n.t(`messages:settings.${value}`)}
                />
              );
            })}
          </RadioGroup>
        </FormControl>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1, mb: 2 }}>
          {i18n.t('messages:settings.whoAbout')}
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={Boolean(choices.inDownloads)}
              disabled={isSaving}
              onChange={(event) => { save({ inDownloads: event.target.checked }); }}
            />
          }
          label={i18n.t('messages:settings.inDownloads')}
        />
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          {i18n.t('messages:settings.inDownloadsAbout')}
        </Typography>
      </CardContent>
    </Card>
  );
};

ActorsSettingsMessages.propTypes = {
  isOffered: PropTypes.bool.isRequired,
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
};

const mapStateToProps = (state) => {
  return {
    isOffered: offers.messages(state.app.nodeInfo.metadata),
  };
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

export default connect(mapStateToProps, mapDispatchToProps)(ActorsSettingsMessages);
