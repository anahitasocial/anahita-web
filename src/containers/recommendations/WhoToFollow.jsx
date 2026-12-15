import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import Tooltip from '@mui/material/Tooltip';

import DismissIcon from '@mui/icons-material/Close';
import RecommendationsIcon from '@mui/icons-material/Explore';

import SuggestionRow from './SuggestionRow';
import useSuggestions from './useSuggestions';
import actions from '../../actions';
import i18n from '../../languages';
import recommendations from '../../utils/recommendations';

// How many are shown on the home page. The rest are a press away.
const SHOWN = 3;

// "Who to follow", on the home page: a few people the viewer might follow,
// each with the reason it is suggested, a Follow button and a way to say
// not interested.
//
// `columns`: the three side by side, as the feeds under it are when they
// are read in columns (the user, 2026-10-19); a list, one under another,
// when they are not. Each is the same line either way, its ✕ at its end,
// and in columns a thin line between them, as under the header (the user,
// 2026-12-14).
//
// The ✕ in its corner puts the whole card away for a week.
//
// Nothing is drawn while it is being read, when there is nobody to suggest,
// or on an installation with no recommendation service: the home page is
// then as it was without it.
const WhoToFollow = ({ alertSuccess, alertError, columns = false }) => {
  const {
    items,
    related,
    isLoading,
    dismiss,
  } = useSuggestions('person', SHOWN);
  // Put away by the ✕ in its corner, for a week. Kept in the browser.
  const [isHidden, setIsHidden] = useState(() => {
    return recommendations.isHidden();
  });

  if (isHidden || isLoading || items.length === 0) {
    return null;
  }

  const handleDismiss = (actor) => {
    dismiss(actor).then(() => {
      alertSuccess(i18n.t('recommendations:dismissed'));
    }).catch(() => {
      alertError(i18n.t('recommendations:failed'));
    });
  };

  // One person, as the row every suggestion to follow has, with why.
  const row = (item) => {
    const { actor } = item;
    return (
      <SuggestionRow
        key={`who-to-follow-${actor.id}`}
        profile={actor}
        secondary={recommendations.reasonText(item, related, i18n.t.bind(i18n))}
        onDismiss={() => { handleDismiss(actor); }}
      />
    );
  };

  return (
    <Card component="section" sx={{ mb: 2 }}>
      <CardHeader
        // The icon Recommendations has in the menu, where the rest of them are.
        avatar={<RecommendationsIcon color="action" />}
        title={i18n.t('recommendations:whoToFollow')}
        slotProps={{ title: { variant: 'subtitle1', component: 'h2', sx: { fontWeight: 500 } } }}
        action={
          <Tooltip title={i18n.t('recommendations:hide', { count: recommendations.HIDE_DAYS })}>
            <IconButton
              aria-label={i18n.t('recommendations:hide', { count: recommendations.HIDE_DAYS })}
              onClick={() => {
                recommendations.hide();
                setIsHidden(true);
                alertSuccess(i18n.t('recommendations:hidden', { count: recommendations.HIDE_DAYS }));
              }}
            >
              <DismissIcon />
            </IconButton>
          </Tooltip>
        }
      />
      <Divider />
      {columns ?
        <Grid
          container
          component="ul"
          sx={{
            listStyle: 'none', m: 0, p: 0, py: 1,
          }}
        >
          {items.map((item) => {
            return (
              <Grid
                key={`who-to-follow-cell-${item.actor.id}`}
                component="li"
                size={4}
                sx={{
                  minWidth: 0,
                  '&:not(:nth-of-type(3n+1))': { borderLeft: 1, borderColor: 'divider' },
                }}
              >
                {row(item)}
              </Grid>
            );
          })}
        </Grid> :
        <List>
          {items.map((item) => {
            return row(item);
          })}
        </List>}
      <Divider />
      <CardActions>
        <Button fullWidth component={RouterLink} to="/recommendations">
          {i18n.t('recommendations:seeMore')}
        </Button>
      </CardActions>
    </Card>
  );
};

WhoToFollow.propTypes = {
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  columns: PropTypes.bool,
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

export default connect(null, mapDispatchToProps)(WhoToFollow);
