import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import InfiniteScroll from 'react-infinite-scroll-component';

import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import AddIcon from '@mui/icons-material/Add';
import AllowedIcon from '@mui/icons-material/VerifiedUser';
import RemoveIcon from '@mui/icons-material/Delete';

import Progress from '../../components/Progress';
import actions from '../../actions';
import api from '../../api';
import TitleWithInfo from '../../components/TitleWithInfo';
import i18n from '../../languages';
import federation from '../../utils/federation';

const LIMIT = 50;

// How long after the last key the list is asked for again.
const SEARCH_WAIT = 300;

// Bluesky is one entry on the list, as a whole (the user, 2026-12-20).
const BLUESKY = 'bsky.app';

// A server as it is shown: Bluesky by its name, the rest by theirs.
const nameOf = (domain) => {
  return domain === BLUESKY ? i18n.t('settings:fediverse.accounts.networks.atproto') : domain;
};

// Only chosen servers (roadmap row 209), the Federated tab's Allowed
// servers (Fediverse.jsx): a list of servers, and a switch by which this
// server federates with them alone, for a university department or an
// organisation that wants a closed circle. Every other server is then refused, as a refused
// server is.
//
// The switch is above the list, and cannot be turned on while the list is
// empty; turning it on asks first, since it ends federation with everybody
// else. The server refuses taking the last one off while it is on, and
// says so here. A server is allowed from a dialog, opened from the + in
// the card's header, as a server is refused.
const FediverseAllowed = ({
  alertSuccess,
  alertError,
}) => {
  const [allows, setAllows] = useState([]);
  const [total, setTotal] = useState(0);
  const [only, setOnly] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  // An installation may not run the service at all.
  const [absent, setAbsent] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [domain, setDomain] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Answers come back in the order the server sends them, not the order
  // they were asked in: only the latest is kept.
  const asked = useRef(0);

  const failed = useCallback((err) => {
    alertError(i18n.t(`settings:fediverse.errors.${federation.reasonOf(err)}`, {
      defaultValue: i18n.t('settings:fediverse.errors.generic'),
    }));
  }, [alertError]);

  const load = useCallback((q, offset) => {
    asked.current += 1;
    const mine = asked.current;

    setIsFetching(true);

    return api.federation.allows({ q, limit: LIMIT, offset })
      .then(({ data }) => {
        if (mine !== asked.current) {
          return;
        }
        const page = data.data || [];
        setAllows((kept) => {
          return offset === 0 ? page : kept.concat(page);
        });
        setTotal((data.pagination && data.pagination.total) || 0);
        setOnly(Boolean(data.only));
      })
      .catch((err) => {
        if (federation.isAbsent(err)) {
          setAbsent(true);
          return;
        }
        alertError(i18n.t('settings:fediverse.errors.load'));
      })
      .finally(() => {
        if (mine === asked.current) {
          setIsFetching(false);
        }
      });
  }, [alertError]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
    }, SEARCH_WAIT);

    return () => {
      clearTimeout(timer);
    };
  }, [search]);

  useEffect(() => {
    load(query, 0);
  }, [load, query]);

  const close = () => {
    setOpen(false);
    setDomain('');
  };

  const add = (event) => {
    event.preventDefault();
    setSubmitting(true);

    return api.federation.addAllow(domain.trim())
      .then(({ data }) => {
        alertSuccess(i18n.t('settings:fediverse.allowed.added', { domain: nameOf(data.domain) }));
        close();
        return load(query, 0);
      })
      .catch(failed)
      .finally(() => {
        setSubmitting(false);
      });
  };

  // Taken out of what is shown and not read again, as on the Servers tab.
  const remove = (allow) => {
    return api.federation.deleteAllow(allow.domain)
      .then(() => {
        alertSuccess(i18n.t('settings:fediverse.allowed.removed', { domain: nameOf(allow.domain) }));
        setAllows((kept) => {
          return kept.filter((other) => {
            return other.domain !== allow.domain;
          });
        });
        setTotal((count) => {
          return Math.max(count - 1, 0);
        });
      })
      .catch(failed);
  };

  const switchTo = (next) => {
    setConfirming(false);
    setSubmitting(true);
    return api.federation.editOnlyAllowed(next)
      .then(() => {
        setOnly(next);
        alertSuccess(i18n.t(`settings:fediverse.allowed.${next ? 'on' : 'off'}`));
      })
      .catch(failed)
      .finally(() => {
        setSubmitting(false);
      });
  };

  const searching = query !== '';
  const showSearch = searching || total > 0;
  // Nothing to switch to with nobody on the list.
  const canSwitch = only || total > 0 || searching;

  return (
    <>
      <CardHeader
        avatar={
          <Avatar>
            <AllowedIcon />
          </Avatar>
          }
        title={
          <TitleWithInfo
            title={i18n.t('settings:fediverse.allowed.cTitle')}
            points={i18n.t('settings:fediverse.allowed.about', { returnObjects: true })}
          />
          }
        subheader={i18n.t('settings:fediverse.allowed.cDescription')}
        action={!absent &&
          <Tooltip title={i18n.t('settings:fediverse.allowed.open')}>
            <IconButton
              color="primary"
              aria-label={i18n.t('settings:fediverse.allowed.open')}
              onClick={() => {
                setOpen(true);
              }}
            >
              <AddIcon />
            </IconButton>
          </Tooltip>}
      />
      <Divider />
      {(isFetching || (submitting && !open)) && <LinearProgress />}

      {absent &&
      <CardContent>
        <Typography variant="body2" color="textSecondary">
          {i18n.t('settings:fediverse.absent')}
        </Typography>
      </CardContent>}

      {!absent &&
      <>
        <CardContent sx={{ pb: 0 }}>
          <FormControlLabel
            control={
              <Switch
                checked={only}
                disabled={submitting || !canSwitch}
                onChange={(event) => {
                  if (event.target.checked) {
                    setConfirming(true);
                    return;
                  }
                  switchTo(false);
                }}
              />
            }
            label={i18n.t('settings:fediverse.allowed.only')}
          />
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            {canSwitch ?
              i18n.t(`settings:fediverse.allowed.${only ? 'onNow' : 'offNow'}`) :
              i18n.t('settings:fediverse.allowed.first')}
          </Typography>
        </CardContent>

        {showSearch &&
        <CardContent sx={{ pb: 0 }}>
          <TextField
            name="search"
            type="search"
            label={i18n.t('settings:fediverse.allowed.search')}
            helperText={i18n.t('settings:fediverse.allowed.count', { count: total })}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
            autoComplete="off"
            size="small"
            fullWidth
          />
        </CardContent>}

        {/* With nothing allowed, the switch's own line says so. */}
        {!isFetching && allows.length === 0 && searching &&
        <CardContent>
          <Typography variant="body2">
            {i18n.t('settings:fediverse.allowed.noneFound')}
          </Typography>
        </CardContent>}

        {allows.length > 0 &&
        <InfiniteScroll
          dataLength={allows.length}
          next={() => {
            load(query, allows.length);
          }}
          hasMore={allows.length < total}
          loader={<Progress key="allows-progress" />}
        >
          <List>
            {allows.map((allow) => {
              return (
                <ListItem
                  key={allow.domain}
                  divider
                  secondaryAction={
                    <IconButton
                      edge="end"
                      aria-label={i18n.t('settings:fediverse.allowed.remove', { domain: nameOf(allow.domain) })}
                      title={i18n.t('settings:fediverse.allowed.remove', { domain: nameOf(allow.domain) })}
                      onClick={() => {
                        remove(allow);
                      }}
                    >
                      <RemoveIcon />
                    </IconButton>
                  }
                >
                  <ListItemText
                    primary={nameOf(allow.domain)}
                    secondary={allow.domain === BLUESKY ? BLUESKY : null}
                    slotProps={{ primary: { sx: { overflowWrap: 'anywhere' } } }}
                  />
                </ListItem>
              );
            })}
          </List>
        </InfiniteScroll>}
      </>}

      <Dialog
        open={open}
        onClose={close}
        aria-labelledby="allow-server-title"
        fullWidth
      >
        <form onSubmit={add}>
          <DialogTitle id="allow-server-title">
            {i18n.t('settings:fediverse.allowed.open')}
          </DialogTitle>
          <DialogContent>
            <DialogContentText variant="body2">
              {i18n.t('settings:fediverse.allowed.means')}
            </DialogContentText>
            <TextField
              name="domain"
              label={i18n.t('settings:fediverse.domain.label')}
              helperText={i18n.t('settings:fediverse.allowed.domainHelp')}
              value={domain}
              onChange={(event) => {
                setDomain(event.target.value);
              }}
              autoComplete="off"
              margin="normal"
              autoFocus
              required
              fullWidth
            />
          </DialogContent>
          <DialogActions>
            <Button fullWidth onClick={close} variant="outlined">
              {i18n.t('settings:fediverse.cancel')}
            </Button>
            <Button
              fullWidth
              type="submit"
              color="secondary"
              variant="contained"
              disabled={!domain.trim() || submitting}
            >
              {i18n.t('settings:fediverse.allowed.add')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={confirming}
        onClose={() => {
          setConfirming(false);
        }}
        aria-labelledby="only-allowed-title"
        fullWidth
      >
        <DialogTitle id="only-allowed-title">
          {i18n.t('settings:fediverse.allowed.confirmTitle')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText variant="body2">
            {i18n.t('settings:fediverse.allowed.confirm')}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            fullWidth
            variant="outlined"
            onClick={() => {
              setConfirming(false);
            }}
          >
            {i18n.t('settings:fediverse.cancel')}
          </Button>
          <Button
            fullWidth
            color="secondary"
            variant="contained"
            onClick={() => {
              switchTo(true);
            }}
          >
            {i18n.t('settings:fediverse.allowed.turnOn')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

FediverseAllowed.propTypes = {
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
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

export default connect(null, mapDispatchToProps)(FediverseAllowed);
