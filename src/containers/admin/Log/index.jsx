import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import InfiniteScroll from 'react-infinite-scroll-component';
import { Trans } from 'react-i18next';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import LogIcon from '@mui/icons-material/History';
import ServerIcon from '@mui/icons-material/Dns';

import ActorAvatar from '../../../components/ActorAvatar';
import HeaderMeta from '../../../components/HeaderMeta';
import Progress from '../../../components/Progress';
import TitleWithInfo from '../../../components/TitleWithInfo';
import actions from '../../../actions';
import api from '../../../api';
import i18n from '../../../languages';
import moderationLog from '../../../utils/moderationLog';
import utils from '../../../utils';

const { getActorName } = utils.node;

const SITE_NAME = process.env.REACT_APP_NAME;
const LIMIT = 20;

// The filters' value for "any". Not '', which a select shows as nothing
// chosen.
const ANY = 'any';

// A link inside the app, or the words alone where there is nowhere to go:
// what is gone keeps its name, and leads nowhere.
const To = ({ to = '', children = null }) => {
  if (!to) {
    return <span>{children}</span>;
  }
  return (
    <Link component={RouterLink} to={to}>
      {children}
    </Link>
  );
};

To.propTypes = {
  to: PropTypes.string,
  children: PropTypes.node,
};

// One entry: who did what to what, in one sentence, and when, with what
// else was kept, under it.
const Entry = ({ entry }) => {
  const actorPath = entry.actor ? utils.node.getURL(entry.actor) : '';
  const under = [moderationLog.when(entry), ...moderationLog.detailParts(entry)]
    .filter(Boolean)
    .join(' · ');

  return (
    <ListItem divider alignItems="flex-start">
      <ListItemAvatar>
        {entry.actor ?
          <ActorAvatar actor={entry.actor} /> :
          <Avatar><ServerIcon /></Avatar>}
      </ListItemAvatar>
      <ListItemText
        primary={
          <Trans
            i18nKey={moderationLog.i18nKey(entry)}
            values={{
              actor: moderationLog.actorName(entry),
              target: moderationLog.targetName(entry),
              subject: moderationLog.subjectName(entry),
            }}
          >
            <To to={actorPath}>actor</To>
            <To to={moderationLog.targetPath(entry)}>target</To>
            <To to={moderationLog.subjectPath(entry)}>subject</To>
          </Trans>
        }
        secondary={under}
        slotProps={{
          primary: { sx: { overflowWrap: 'anywhere' } },
          secondary: { sx: { overflowWrap: 'anywhere' } },
        }}
      />
    </ListItem>
  );
};

Entry.propTypes = {
  entry: PropTypes.object.isRequired,
};

// The Log tab of the administration area (roadmap row 232): what every
// administrator has done, newest first, for every administrator. One flat
// list, read as it scrolls; two selects above it, who and the kind.
const Log = ({ alertError }) => {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [isFetching, setIsFetching] = useState(true);
  const [actors, setActors] = useState([]);
  const [actorId, setActorId] = useState(ANY);
  const [kind, setKind] = useState(ANY);
  const asked = useRef(0);

  // Who appears in it, for the first select. Without them the list still
  // works, with the select left at everyone.
  useEffect(() => {
    let current = true;
    api.moderationLog.actors()
      .then(({ data }) => {
        if (current) {
          setActors(data.data || []);
        }
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, []);

  const load = useCallback((offset) => {
    asked.current += 1;
    const mine = asked.current;
    setIsFetching(true);

    return api.moderationLog.browse({
      actorId: actorId === ANY ? 0 : actorId,
      kind: kind === ANY ? '' : kind,
      limit: LIMIT,
      offset,
    })
      .then(({ data }) => {
        if (mine !== asked.current) {
          return;
        }
        const page = data.data || [];
        setItems((kept) => {
          return offset === 0 ? page : kept.concat(page);
        });
        setTotal((data.pagination && data.pagination.total) || 0);
      })
      .catch(() => {
        alertError(i18n.t('moderationLog:loadError'));
      })
      .finally(() => {
        if (mine === asked.current) {
          setIsFetching(false);
        }
      });
  }, [actorId, kind, alertError]);

  useEffect(() => {
    setItems([]);
    load(0);
  }, [load]);

  const filtered = actorId !== ANY || kind !== ANY;

  return (
    <Card>
      <HeaderMeta title={`${i18n.t('moderationLog:cTitle')} - ${SITE_NAME}`} />
      <CardHeader
        avatar={
          <Avatar>
            <LogIcon />
          </Avatar>
        }
        title={
          <TitleWithInfo
            title={i18n.t('moderationLog:cTitle')}
            points={i18n.t('moderationLog:about', { returnObjects: true })}
          />
        }
        subheader={i18n.t('moderationLog:cDescription')}
      />
      <Divider />
      <CardContent>
        {/* Side by side where there is room, stacked on a mobile. */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
          }}
        >
          <TextField
            select
            size="small"
            name="actor"
            label={i18n.t('moderationLog:who')}
            value={actorId}
            onChange={(event) => {
              setActorId(event.target.value);
            }}
            fullWidth
          >
            <MenuItem value={ANY}>
              {i18n.t('moderationLog:anyone')}
            </MenuItem>
            {actors.map((actor) => {
              return (
                <MenuItem key={actor.id} value={actor.id}>
                  {getActorName(actor)}
                </MenuItem>
              );
            })}
          </TextField>
          <TextField
            select
            size="small"
            name="kind"
            label={i18n.t('moderationLog:kind')}
            value={kind}
            onChange={(event) => {
              setKind(event.target.value);
            }}
            fullWidth
          >
            <MenuItem value={ANY}>
              {i18n.t('moderationLog:anyKind')}
            </MenuItem>
            {moderationLog.KINDS.map((value) => {
              return (
                <MenuItem key={value} value={value}>
                  {i18n.t(`moderationLog:kinds.${value}`)}
                </MenuItem>
              );
            })}
          </TextField>
        </Box>
      </CardContent>
      <Divider />

      {isFetching && items.length === 0 && <Progress />}

      {!isFetching && items.length === 0 &&
        <CardContent>
          <Typography variant="body2" color="textSecondary">
            {i18n.t(filtered ? 'moderationLog:emptyFiltered' : 'moderationLog:empty')}
          </Typography>
        </CardContent>}

      {items.length > 0 &&
        <InfiniteScroll
          dataLength={items.length}
          next={() => {
            load(items.length);
          }}
          hasMore={items.length < total}
          loader={<Progress key="moderation-log-progress" />}
        >
          <List disablePadding>
            {items.map((entry) => {
              return <Entry key={entry.id} entry={entry} />;
            })}
          </List>
        </InfiniteScroll>}
    </Card>
  );
};

Log.propTypes = {
  alertError: PropTypes.func.isRequired,
};

const mapDispatchToProps = (dispatch) => {
  return {
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
  };
};

export default connect(null, mapDispatchToProps)(Log);
