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
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import AddIcon from '@mui/icons-material/Add';
import AddressIcon from '@mui/icons-material/Router';
import DomainIcon from '@mui/icons-material/AlternateEmail';
import RemoveIcon from '@mui/icons-material/Delete';

import Progress from '../../../components/Progress';
import actions from '../../../actions';
import api from '../../../api';
import TitleWithInfo from '../../../components/TitleWithInfo';
import i18n from '../../../languages';

const LIMIT = 50;

// How long after the last key the list is asked for again.
const SEARCH_WAIT = 300;

// How long an address rule lasts, as Mastodon offers them; 0 is for good.
const DAYS = [0, 1, 7, 30, 180, 365, 1095];

const DOMAINS = 'domains';

// One kind of rule for sign-ups (roadmap row 190): the email domains, or
// the addresses and ranges, each refused or sent to approval. A list read a
// page at a time and searched on the server, a button beside each to stop
// it, and a dialog to add one, opened from the header's +, as the servers
// refused in Server settings are.
const RuleList = ({
  kind,
  alertSuccess,
  alertError,
}) => {
  const [rules, setRules] = useState([]);
  const [total, setTotal] = useState(0);
  const [isFetching, setIsFetching] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [action, setAction] = useState('refuse');
  const [days, setDays] = useState(0);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const asked = useRef(0);

  const isDomains = kind === DOMAINS;
  const t = (key, options) => {
    return i18n.t(`signupRules:${kind}.${key}`, options);
  };

  const load = useCallback((q, offset) => {
    asked.current += 1;
    const mine = asked.current;
    setIsFetching(true);

    return api.signupRules.browse(kind, { q, limit: LIMIT, offset })
      .then(({ data }) => {
        if (mine !== asked.current) {
          return;
        }
        const page = data.data || [];
        setRules((kept) => {
          return offset === 0 ? page : kept.concat(page);
        });
        setTotal((data.pagination && data.pagination.total) || 0);
      })
      .catch(() => {
        alertError(i18n.t('signupRules:errors.load'));
      })
      .finally(() => {
        if (mine === asked.current) {
          setIsFetching(false);
        }
      });
  }, [kind, alertError]);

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
    setValue('');
    setAction('refuse');
    setDays(0);
    setNote('');
    setError('');
  };

  const add = (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    const rule = isDomains ?
      { domain: value.trim(), action, note: note.trim() } :
      {
        address: value.trim(), action, note: note.trim(), days,
      };

    return api.signupRules.add(kind, rule)
      .then(({ data }) => {
        // What the server kept: the domain from an address, a range masked.
        const kept = (data && (isDomains ? data.domain : data.cidr)) || value.trim();
        alertSuccess(t('added', { value: kept }));
        close();
        return load(query, 0);
      })
      .catch((err) => {
        const code = err && err.response && err.response.data && err.response.data.error;
        setError(i18n.t(`signupRules:errors.${code}`, {
          defaultValue: i18n.t('signupRules:errors.generic'),
        }));
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  const remove = (rule) => {
    const key = isDomains ? rule.domain : rule.id;
    const shown = isDomains ? rule.domain : rule.cidr;
    return api.signupRules.deleteItem(kind, key)
      .then(() => {
        alertSuccess(t('removed', { value: shown }));
        setRules((kept) => {
          return kept.filter((other) => {
            return other !== rule;
          });
        });
        setTotal((count) => {
          return Math.max(count - 1, 0);
        });
      })
      .catch(() => {
        alertError(i18n.t('signupRules:errors.generic'));
      });
  };

  // What a rule does, why, and until when.
  const describe = (rule) => {
    const parts = [i18n.t(`signupRules:actions.${rule.action}`)];
    if (rule.expires_at) {
      parts.push(i18n.t('signupRules:until', {
        date: new Date(rule.expires_at).toLocaleDateString(i18n.language),
      }));
    }
    if (rule.note) {
      parts.push(rule.note);
    }
    return parts.join(' · ');
  };

  const searching = query !== '';

  return (
    <>
      <CardHeader
        avatar={
          <Avatar>
            {isDomains ? <DomainIcon /> : <AddressIcon />}
          </Avatar>
        }
        title={
          <TitleWithInfo
            title={t('cTitle')}
            points={t('about', { returnObjects: true })}
          />
        }
        subheader={t('cDescription')}
        // Adding is the header's +, as on the other lists, so it is there
        // without scrolling past a long list (the user, 2026-12-05).
        action={
          <Tooltip title={t('open')}>
            <IconButton
              color="primary"
              aria-label={t('open')}
              onClick={() => {
                setOpen(true);
              }}
              size="large"
            >
              <AddIcon />
            </IconButton>
          </Tooltip>
        }
      />
      <Divider />
      {isFetching && <LinearProgress />}

      {(searching || total > 0) &&
      <CardContent sx={{ pb: 0 }}>
        <TextField
          name="search"
          type="search"
          label={i18n.t('signupRules:search')}
          helperText={t('count', { count: total })}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
          }}
          autoComplete="off"
          size="small"
          fullWidth
        />
      </CardContent>}

      {!isFetching && rules.length === 0 &&
      <CardContent>
        <Typography variant="body2">
          {searching ? i18n.t('signupRules:noneFound') : t('none')}
        </Typography>
      </CardContent>}

      {rules.length > 0 &&
      <InfiniteScroll
        dataLength={rules.length}
        next={() => {
          load(query, rules.length);
        }}
        hasMore={rules.length < total}
        loader={<Progress key={`${kind}-progress`} />}
      >
        <List>
          {rules.map((rule) => {
            const shown = isDomains ? rule.domain : rule.cidr;
            return (
              <ListItem
                key={shown}
                divider
                secondaryAction={
                  <IconButton
                    edge="end"
                    aria-label={i18n.t('signupRules:remove', { value: shown })}
                    title={i18n.t('signupRules:remove', { value: shown })}
                    onClick={() => {
                      remove(rule);
                    }}
                  >
                    <RemoveIcon />
                  </IconButton>
                }
              >
                <ListItemText
                  primary={shown}
                  secondary={describe(rule)}
                  slotProps={{
                    primary: { sx: { overflowWrap: 'anywhere' } },
                    secondary: { sx: { overflowWrap: 'anywhere' } },
                  }}
                />
              </ListItem>
            );
          })}
        </List>
      </InfiniteScroll>}

      <Dialog
        open={open}
        onClose={close}
        aria-labelledby={`signup-rule-${kind}-title`}
        fullWidth
      >
        <form onSubmit={add}>
          <DialogTitle id={`signup-rule-${kind}-title`}>
            {t('open')}
          </DialogTitle>
          <DialogContent>
            <TextField
              name="value"
              label={t('field.label')}
              helperText={error || t('field.help')}
              error={Boolean(error)}
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setError('');
              }}
              autoComplete="off"
              margin="normal"
              autoFocus
              required
              fullWidth
            />
            <TextField
              select
              name="action"
              label={i18n.t('signupRules:action.label')}
              helperText={i18n.t(`signupRules:action.help.${action}`)}
              value={action}
              onChange={(event) => {
                setAction(event.target.value);
              }}
              margin="normal"
              fullWidth
            >
              <MenuItem value="refuse">{i18n.t('signupRules:actions.refuse')}</MenuItem>
              <MenuItem value="approval">{i18n.t('signupRules:actions.approval')}</MenuItem>
            </TextField>
            {!isDomains &&
            <TextField
              select
              name="days"
              label={i18n.t('signupRules:days.label')}
              value={days}
              onChange={(event) => {
                setDays(Number(event.target.value));
              }}
              margin="normal"
              fullWidth
            >
              {DAYS.map((each) => {
                return (
                  <MenuItem key={each} value={each}>
                    {i18n.t(`signupRules:days.d${each}`)}
                  </MenuItem>
                );
              })}
            </TextField>}
            <TextField
              name="note"
              label={i18n.t('signupRules:note.label')}
              helperText={i18n.t('signupRules:note.help')}
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
              }}
              slotProps={{ htmlInput: { maxLength: 500 } }}
              autoComplete="off"
              margin="normal"
              fullWidth
            />
          </DialogContent>
          <DialogActions>
            <Button fullWidth onClick={close} variant="outlined">
              {i18n.t('signupRules:cancel')}
            </Button>
            <Button
              fullWidth
              type="submit"
              color="secondary"
              variant="contained"
              disabled={!value.trim() || submitting}
            >
              {i18n.t('signupRules:add')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};

RuleList.propTypes = {
  // 'domains' or 'addresses'.
  kind: PropTypes.oneOf(['domains', 'addresses']).isRequired,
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

export default connect(null, mapDispatchToProps)(RuleList);
