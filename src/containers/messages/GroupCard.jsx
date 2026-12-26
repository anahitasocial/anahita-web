import React, { useState } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import GroupsIcon from '@mui/icons-material/GroupsOutlined';

import messages from '../../utils/messages';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';

// Where a chat stands in becoming a group (anahita-services
// docs/messages.md, Becoming a group), under the chat's header, while it is
// asked: through the day anybody may stop it, and may leave their own
// messages out of what is kept; then, for its admins, the way on.
const GroupCard = ({ chat, onChange }) => {
  const dispatch = useDispatch();
  const [isBusy, setIsBusy] = useState(false);
  const { group } = chat;
  if (!group) {
    return null;
  }
  const admin = messages.isAdmin(chat);
  const ready = group.stage === 'ready';
  const mayStop = !ready || admin;

  const act = (request, done) => {
    setIsBusy(true);
    request().then(({ data }) => {
      onChange(data && data.id ? data : null);
      if (done) {
        dispatch(actions.app.alert.success(done));
      }
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('messages:group.failed')));
    }).finally(() => {
      setIsBusy(false);
    });
  };

  const stop = () => {
    act(() => { return api.messages.stopGroup(chat.id); }, i18n.t('messages:group.stopped'));
  };
  const keepOut = (out) => {
    act(() => { return api.messages.keepOut(chat.id, out); });
  };

  let title = i18n.t('messages:group.waiting');
  let about = i18n.t('messages:group.waitingAbout', { when: moment(group.readyAt).format('dddd LT') });
  if (ready) {
    title = i18n.t('messages:group.ready');
    about = admin ?
      i18n.t('messages:group.readyAbout', { when: moment(group.lapsesAt).format('LL') }) :
      i18n.t('messages:group.readyFollower', { when: moment(group.lapsesAt).format('LL') });
  }

  return (
    <Box
      component="section"
      aria-label={title}
      sx={{
        px: 2, py: 2, borderBottom: 1, borderColor: 'divider', bgcolor: 'action.hover',
      }}
    >
      <Box sx={{ display: 'flex', gap: 2 }}>
        <GroupsIcon color="action" />
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography variant="subtitle1" component="h2">{title}</Typography>
          <Typography variant="body2" color="textSecondary">{about}</Typography>
          <Typography variant="body2" color="textSecondary">
            {i18n.t(group.keep ? 'messages:group.keptNote' : 'messages:group.deletedNote')}
          </Typography>
          {group.keep &&
            <FormControlLabel
              sx={{ mt: 1 }}
              control={
                <Switch
                  size="small"
                  checked={Boolean(group.keptOut)}
                  disabled={isBusy}
                  onChange={(event) => { keepOut(event.target.checked); }}
                />
              }
              label={<Typography variant="body2">{i18n.t('messages:group.keepMineOut')}</Typography>}
            />}
        </Box>
      </Box>
      {mayStop &&
        <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
          <Button fullWidth variant="outlined" disabled={isBusy} onClick={stop}>
            {i18n.t('messages:group.stop')}
          </Button>
          {ready && admin &&
            <Button
              fullWidth
              variant="contained"
              disabled={isBusy}
              component={Link}
              to={`/messages/${chat.id}/group`}
            >
              {i18n.t('messages:group.continue')}
            </Button>}
        </Box>}
    </Box>
  );
};

GroupCard.propTypes = {
  chat: PropTypes.object.isRequired,
  // Given the chat as it is now, or null to read it again.
  onChange: PropTypes.func.isRequired,
};

export default GroupCard;
