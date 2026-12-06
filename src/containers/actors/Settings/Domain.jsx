import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import VerifiedIcon from '@mui/icons-material/Verified';

import CopyValue from '../../../components/CopyValue';
import StepUp from '../../auth/StepUp';
import useStepUp from '../../settings/useStepUp';
import actions from '../../../actions';
import api from '../../../api';
import i18n from '../../../languages';
import timeAgo from '../../../utils/timeAgo';
import utils from '../../../utils';

// What a refusal says, as syndication-service names it in `error`.
const refusalOf = (failure) => {
  const response = failure && failure.response;
  if (response && response.status === 429) {
    return i18n.t('actor:domain.errors.tooMany');
  }
  const reason = response && response.data && response.data.error;
  const key = `actor:domain.errors.${reason}`;
  return reason && i18n.exists(key) ? i18n.t(key) : i18n.t('actor:domain.errors.generic');
};

// What the state line says.
const stateOf = (domain) => {
  if (domain.fromFeed && domain.state === 'verified') {
    return i18n.t('actor:domain.states.fromFeed');
  }
  if (domain.state === 'failing') {
    return i18n.t('actor:domain.states.failing', { when: timeAgo(domain.failingSince) });
  }
  return i18n.t(`actor:domain.states.${domain.state}`);
};

// A profile's verified domain, in its settings (anahita-services roadmap
// row 63): the domain, whether its record is found, and the record to add.
// For a person, a group or a channel, by whoever may edit it. Adding,
// changing and removing ask for a step-up first.
const Domain = ({ profile }) => {
  const dispatch = useDispatch();
  // undefined while it is read; null when it has none.
  const [domain, setDomain] = useState(undefined);
  const [adding, setAdding] = useState(false);
  const [asking, setAsking] = useState(false);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const {
    stepUpOpen, runGuarded, onVerified, onCancel,
  } = useStepUp();

  useEffect(() => {
    let current = true;
    api.profileDomain.read(profile).then(({ data }) => {
      if (current) {
        setDomain(data);
      }
    }).catch(() => {
      if (current) {
        setDomain(null);
      }
    });
    return () => {
      current = false;
    };
  }, [profile.id]);

  if (domain === undefined) {
    return null;
  }

  const closeAdding = () => {
    if (busy) {
      return;
    }
    setAdding(false);
    setTyped('');
    setError('');
  };

  const add = (event) => {
    event.preventDefault();
    if (busy || !typed.trim()) {
      return undefined;
    }
    setBusy(true);
    setError('');
    return runGuarded(
      () => {
        return api.profileDomain.set(profile, typed.trim()).then(({ data }) => {
          setDomain(data);
          setStatus('');
          setAdding(false);
          setTyped('');
        });
      },
      (failure) => {
        setError(refusalOf(failure));
      },
    ).finally(() => {
      setBusy(false);
    });
  };

  const check = () => {
    setBusy(true);
    api.profileDomain.check(profile).then(({ data }) => {
      setDomain(data);
      setStatus(data.state === 'verified' ?
        i18n.t('actor:domain.found') :
        i18n.t('actor:domain.notFound'));
    }).catch((failure) => {
      setStatus(refusalOf(failure));
    }).finally(() => {
      setBusy(false);
    });
  };

  const remove = () => {
    setBusy(true);
    return runGuarded(
      () => {
        return api.profileDomain.remove(profile).then(() => {
          setDomain(null);
          setStatus('');
          setAsking(false);
          dispatch(actions.app.alert.success(i18n.t('actor:domain.removed')));
        });
      },
      (failure) => {
        dispatch(actions.app.alert.error(refusalOf(failure)));
      },
    ).finally(() => {
      setBusy(false);
    });
  };

  const verified = domain && domain.state === 'verified';
  // People and channels are on the fediverse, where the domain is a link
  // on the profile; a server ticks it when the site links back to the
  // profile's address with rel="me", which is what is copied here.
  const onFediverse = ['people', 'channels'].includes(utils.node.getNamespace(profile)) &&
    Boolean(profile.alias);
  const linkBack = `<a rel="me" href="${window.location.origin}/@${profile.alias}">`;
  // A channel's domain is its feed's: changed only with the feed.
  const fixed = domain && domain.fromFeed;

  return (
    <Card>
      <CardHeader
        avatar={<Avatar><VerifiedIcon /></Avatar>}
        title={i18n.t('actor:domain.title')}
        slotProps={{
          title: { variant: 'subtitle1', sx: { fontWeight: 500 } },
        }}
      />
      <Divider />
      <CardContent>
        {!domain &&
          <Typography variant="body2" color="textSecondary">
            {i18n.t('actor:domain.intro')}
          </Typography>}
        {domain &&
          <>
            <Typography variant="body2" sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>
              {domain.display}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {stateOf(domain)}
            </Typography>
            {!verified && !fixed &&
              <>
                <Typography variant="body2" sx={{ mt: 2, mb: 1 }}>
                  {i18n.t('actor:domain.record')}
                </Typography>
                <CopyValue label={i18n.t('actor:domain.name')} value={domain.recordName} />
                <CopyValue label={i18n.t('actor:domain.value')} value={domain.token} />
              </>}
            {verified && onFediverse &&
              <>
                <Typography variant="body2" color="textSecondary" sx={{ mt: 2, mb: 1 }}>
                  {i18n.t('actor:domain.fediverse')}
                </Typography>
                <CopyValue label={i18n.t('actor:domain.link')} value={linkBack} />
              </>}
            {/* The line the answer is written on is kept, so that
                nothing moves when it is. */}
            {!verified &&
              <Typography variant="body2" role="status" sx={{ minHeight: 8 * 3 }}>
                {status || ' '}
              </Typography>}
          </>}
      </CardContent>
      <CardActions>
        {!domain &&
          <Button fullWidth variant="contained" onClick={() => { setAdding(true); }}>
            {i18n.t('actor:domain.add')}
          </Button>}
        {domain && !fixed &&
          <Button fullWidth onClick={() => { setAsking(true); }} disabled={busy}>
            {i18n.t('actor:domain.remove')}
          </Button>}
        {domain && !verified &&
          <Button fullWidth variant="contained" onClick={check} disabled={busy}>
            {i18n.t('actor:domain.check')}
          </Button>}
        {domain && verified && !fixed &&
          <Button fullWidth variant="contained" onClick={() => { setAdding(true); }} disabled={busy}>
            {i18n.t('actor:domain.change')}
          </Button>}
      </CardActions>

      <Dialog open={adding && !stepUpOpen} onClose={closeAdding} maxWidth="xs" fullWidth>
        <form onSubmit={add} noValidate>
          <DialogTitle>{i18n.t('actor:domain.addTitle')}</DialogTitle>
          <DialogContent>
            <DialogContentText variant="body2" sx={{ mb: 2 }}>
              {i18n.t('actor:domain.intro')}
            </DialogContentText>
            <TextField
              variant="standard"
              label={i18n.t('actor:domain.label')}
              placeholder="example.org"
              value={typed}
              onChange={(event) => { setTyped(event.target.value); }}
              error={error !== ''}
              helperText={error || i18n.t('actor:domain.help')}
              disabled={busy}
              fullWidth
              autoFocus
              slotProps={{ htmlInput: { inputMode: 'url', maxLength: 253, autoCapitalize: 'none' } }}
            />
          </DialogContent>
          <DialogActions>
            <Button fullWidth onClick={closeAdding} disabled={busy}>
              {i18n.t('actions:cancel')}
            </Button>
            <Button fullWidth type="submit" variant="contained" disabled={busy || !typed.trim()}>
              {i18n.t('actor:domain.next')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={asking && !stepUpOpen} onClose={() => { return !busy && setAsking(false); }} maxWidth="xs" fullWidth>
        <DialogTitle>{i18n.t('actor:domain.removeTitle')}</DialogTitle>
        <DialogContent>
          <DialogContentText>{i18n.t('actor:domain.removeText')}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button fullWidth onClick={() => { setAsking(false); }} disabled={busy}>
            {i18n.t('actions:cancel')}
          </Button>
          <Button fullWidth variant="contained" onClick={remove} disabled={busy}>
            {i18n.t('actor:domain.remove')}
          </Button>
        </DialogActions>
      </Dialog>

      <StepUp open={stepUpOpen} onVerified={onVerified} onCancel={onCancel} />
    </Card>
  );
};

Domain.propTypes = {
  profile: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.string.isRequired,
    alias: PropTypes.string,
  }).isRequired,
};

export default Domain;
