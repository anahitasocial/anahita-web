import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { useGeolocated } from 'react-geolocated';
import { makeStyles } from 'tss-react/mui';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import TuneIcon from '@mui/icons-material/Tune';

import DistanceSlider from './DistanceSlider';
import SearchList from './SearchList';
import RecentSearches from './RecentSearches';
import SearchOptionsDialog from './OptionsDialog';
import RemoteLookup from '../RemoteLookup';
import Progress from '../../../components/Progress';
import { Search as SEARCH } from '../../../constants';
import i18n from '../../../languages';
import federation from '../../../utils/federation';
import recentSearches from '../../../utils/recentSearches';
import searchChoices from '../../../utils/searchChoices';
import searchAddress from '../../../utils/searchAddress';

const { SCOPE, SORTING } = SEARCH;

// What may be searched among, and the orders, as the bar offers them.
const SCOPES = [SCOPE.ALL, SCOPE.POSTS, SCOPE.MEDIA, SCOPE.ACTORS, SCOPE.FEEDS];
const SORTS = [SORTING.RELEVANT, SORTING.RECENT];
const sortName = (value) => {
  return i18n.t(`search:sortOptions.${value === SORTING.RECENT ? 'recent' : 'relevant'}`);
};

const useStyles = makeStyles()((theme) => {
  return {
    root: {
      marginBottom: 8 * 2,
      position: 'sticky',
      // Under the app bar, which is 64 high from `sm` up and 56 below it
      // (MUI's Toolbar): at 56 everywhere, the top of the bar, Show and Sort
      // by, was under it on a desktop (the user, 2026-12-11).
      top: 8 * 8,
      zIndex: 8,
      width: '100%',
      // On a mobile the results start right under the bar.
      [theme.breakpoints.down('sm')]: {
        marginBottom: 0,
        top: 8 * 7,
      },
    },
  };
});

const Search = ({ viewerId, total }) => {
  const { classes } = useStyles();
  // On a desktop Show, Sort by and the distance are in the bar, and the
  // dialog keeps the choices for "Most relevant"; on a mobile all of it is
  // in the dialog.
  const desktop = useMediaQuery((theme) => { return theme.breakpoints.up('sm'); });
  const {
    coords,
    isGeolocationAvailable,
    isGeolocationEnabled,
  } = useGeolocated({
    positionOptions: {
      enableHighAccuracy: false,
    },
    userDecisionTimeout: 5000,
  });

  const location = useLocation();
  const navigate = useNavigate();

  // Everything the page is set to is in its address (utils/searchAddress),
  // so that reloading, going back and a link sent to somebody all open it
  // as it was. `q` is undefined rather than null when absent, so the request leaves
  // it out.
  const {
    q,
    scope,
    sort,
    km: searchRange,
  } = searchAddress.read(location.search);
  let coordLong = 0.0;
  let coordLat = 0.0;

  // A change of what is searched among, the order or the distance replaces the address rather than
  // adding to the history: Back leaves the search, as it did.
  const change = (what) => {
    navigate(searchAddress.of({
      q: q || '',
      scope,
      sort,
      km: searchRange,
      ...what,
    }), { replace: true });
  };

  // The distance as the bar's slider is dragged: the search changes only
  // when it is let go.
  const [dragged, setDragged] = useState(searchRange);
  useEffect(() => {
    setDragged(searchRange);
  }, [searchRange]);

  // Remembered in this browser when it is run, however it was reached:
  // from the box, from a link, from the list of recent searches.
  useEffect(() => {
    if (q) {
      recentSearches.add(viewerId, q, scope);
    }
  }, [viewerId, q, scope]);

  // A handle typed into the search box is looked up on its own server at
  // once; one a link opened waits for the button (see RemoteLookup).
  const typed = Boolean(location.state && location.state.typed);
  const lookUpNow = typed && viewerId > 0 && federation.isClearHandle(q);

  // How this person likes "Most relevant" ordered, kept in their browser.
  const [choices, setChoices] = useState(() => {
    return searchChoices.read(viewerId);
  });
  useEffect(() => {
    setChoices(searchChoices.read(viewerId));
  }, [viewerId]);
  // The order, the distance and the choices, in one dialog (roadmap row
  // 164); and how many times the viewer's weights for "Most relevant",
  // kept on the server, were saved, so the results are read again after
  // each.
  const [isChoosing, setIsChoosing] = useState(false);
  const [weighed, setWeighed] = useState(0);
  // What the dialog holds, said on its button on a mobile: what is
  // searched among, when it is not everything, the order and the distance.
  // On a desktop those are in the bar, and the button says "More options".
  const optionsSummary = [
    ...(scope === SCOPE.ALL ? [] : [i18n.t(`search:filterNodeTypes.${scope}`)]),
    sortName(sort),
    searchRange === searchAddress.ANYWHERE ?
      i18n.t('search:anywhere') :
      i18n.t('search:km', { radius: searchRange }),
  ].join(' · ');

  // Somebody found on another server, drawn first among the results.
  const [found, setFound] = useState(null);
  useEffect(() => {
    setFound(null);
  }, [q]);

  if (
    isGeolocationAvailable &&
    isGeolocationEnabled &&
    coords
  ) {
    coordLong = coords.longitude;
    coordLat = coords.latitude;
  }

  // A distance means nothing without knowing where the searcher is, and
  // the server leaves it out when it is not told. Rather than search
  // everywhere and look as though it had not, the page says so; and while
  // the browser is still asking, it waits.
  const near = searchRange <= 100;
  const located = coordLat !== 0.0 || coordLong !== 0.0;
  let noPlace = '';
  if (near && !isGeolocationAvailable) {
    noPlace = 'unavailable';
  } else if (near && !isGeolocationEnabled) {
    noPlace = 'refused';
  }
  const waitingForPlace = near && !located && !noPlace;

  // The distance, as the counts offered when nothing is found are asked
  // for (NothingFound).
  const geo = near && located ?
    { search_range: searchRange * 1000, coord_lng: coordLong, coord_lat: coordLat } :
    {};

  const list = useMemo(() => {
    return (
      <SearchList
        key={`${q}-${sort}-${scope}-${searchRange}-${choices.followedFirst}-${choices.recentFirst}-${weighed}`}
        lead={found}
        geo={geo}
        onScope={(value) => {
          change({ scope: value });
        }}
        queryParams={{
          q,
          sort,
          scope,
          searchRange,
          coordLong,
          coordLat,
          choices,
        }}
      />
    );
  }, [
    q,
    sort,
    scope,
    searchRange,
    coordLong,
    coordLat,
    found,
    choices,
    weighed,
  ]);

  return (
    <>
      <AppBar
        position="sticky"
        color="inherit"
        className={classes.root}
        elevation={1}
      >
        {/* One button that says how the search is set, and opens the
            dialog to change it: the order, the choices for "Most
            relevant", the distance, and what is searched among (roadmap
            row 164; no tabs since 2026-12-11). */}
        {/* On a desktop 8 more above, for the labels of Show and Sort by,
            which sit over their fields' top edge (the user, 2026-12-11). */}
        <Box sx={{
          px: 1, pt: { xs: 1, sm: 2 }, pb: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1,
        }}
        >
          {desktop &&
            <TextField
              select
              id="search-bar-scope"
              size="small"
              label={i18n.t('search:show')}
              value={scope}
              onChange={(event) => {
                change({ scope: event.target.value });
              }}
              sx={{ width: 160, flexShrink: 0 }}
            >
              {SCOPES.map((value) => {
                return (
                  <MenuItem key={value} value={value}>
                    {i18n.t(`search:filterNodeTypes.${value}`)}
                  </MenuItem>
                );
              })}
            </TextField>}
          {desktop &&
            <TextField
              select
              id="search-bar-sort"
              size="small"
              label={i18n.t('search:sort')}
              value={sort}
              onChange={(event) => {
                change({ sort: event.target.value });
              }}
              sx={{ width: 184, flexShrink: 0 }}
            >
              {SORTS.map((value) => {
                return (
                  <MenuItem key={value} value={value}>
                    {sortName(value)}
                  </MenuItem>
                );
              })}
            </TextField>}
          {desktop &&
            <DistanceSlider
              id="search-bar-range"
              compact
              value={dragged}
              onChange={setDragged}
              onChangeCommitted={(value) => {
                change({ km: value });
              }}
            />}
          {/* On a desktop the dialog holds only the choices for "Most
              relevant", which only somebody signed in has. */}
          {(!desktop || (viewerId > 0 && sort === SORTING.RELEVANT)) &&
          <Button
            color="inherit"
            size="small"
            startIcon={<TuneIcon />}
            aria-haspopup="dialog"
            aria-label={desktop ?
              undefined :
              i18n.t('search:options.open', { summary: optionsSummary })}
            onClick={() => {
              setIsChoosing(true);
            }}
            sx={{
              maxWidth: '100%',
              whiteSpace: 'nowrap',
              textTransform: 'none',
              color: 'text.secondary',
              '& .MuiButton-startIcon': { flexShrink: 0 },
            }}
          >
            <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {desktop ? i18n.t('search:options.more') : optionsSummary}
            </Box>
          </Button>}
          {/* How many it finds, as the results' first page said; the
              number is had already, for the pages after it. */}
          {q && total > 0 &&
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{
                ml: 'auto', pr: 1, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums',
              }}
            >
              {i18n.t('search:found', {
                count: total,
                shown: new Intl.NumberFormat(i18n.language).format(total),
              })}
            </Typography>}
        </Box>
        <SearchOptionsDialog
          open={isChoosing}
          signedIn={viewerId > 0}
          inBar={desktop}
          scope={scope}
          sort={sort}
          km={searchRange}
          choices={choices}
          onCancel={() => {
            setIsChoosing(false);
          }}
          onDone={(chosen) => {
            setIsChoosing(false);
            if (viewerId > 0) {
              setChoices(searchChoices.write(viewerId, { ...choices, ...chosen.choices }));
            }
            if (chosen.scope !== scope || chosen.sort !== sort || chosen.km !== searchRange) {
              change({ scope: chosen.scope, sort: chosen.sort, km: chosen.km });
            }
          }}
          onWeighed={() => {
            setWeighed(weighed + 1);
          }}
        />
      </AppBar>
      {noPlace &&
        <Alert severity="info" sx={{ mb: 2 }}>
          {i18n.t(`search:distance.${noPlace}`)}
        </Alert>}
      <RemoteLookup query={q} now={lookUpNow} onFound={setFound} />
      {/* Nothing typed: what this person searched for lately, and
          nothing else. */}
      {!q && <RecentSearches viewerId={viewerId} />}
      {waitingForPlace && q && <Progress />}
      {!waitingForPlace && list}
    </>
  );
};

Search.propTypes = {
  // 0 for a visitor who is not signed in, who has no recent searches.
  viewerId: PropTypes.number.isRequired,
  // How many the search finds, as its first page said: 0 until it has.
  total: PropTypes.number.isRequired,
};

const mapStateToProps = (state) => {
  const { viewer, isAuthenticated } = state.session;

  return {
    viewerId: isAuthenticated && viewer ? viewer.id : 0,
    total: state.search.total || 0,
  };
};

export default connect(
  mapStateToProps,
)(Search);
