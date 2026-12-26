import React from 'react';
import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
import slugify from 'slugify';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';

import DismissIcon from '@mui/icons-material/Close';

import ActorAvatar from '../../components/ActorAvatar';
import ControlFollow from '../controls/Follow';
import i18n from '../../languages';
import utils from '../../utils';
import avatarSize from '../../utils/avatarSize';

const { getActorName, getURL } = utils.node;

// The ✕ that turns one down: small, after Follow at a row's end, where it
// is not the row's main action.
export const DismissButton = ({ onClick }) => {
  return (
    <Tooltip title={i18n.t('recommendations:dismiss')}>
      <IconButton
        size="small"
        aria-label={i18n.t('recommendations:dismiss')}
        onClick={onClick}
        sx={{ p: 0.5 }}
      >
        <DismissIcon fontSize="small" sx={{ fontSize: 16 }} />
      </IconButton>
    </Tooltip>
  );
};

DismissButton.propTypes = {
  onClick: PropTypes.func.isRequired,
};

// A profile suggested to follow, the same row wherever one is (the user,
// 2026-12-14): Who to follow on the home page, a profile's similar
// profiles and their See all. Its photo, small, its name and a second line
// (why, or its handle), cut short before Follow, a small text button, and
// a small ✕ after it, 8 pixels from the row's end, under a card's own ✕;
// quiet and short, so it stays light in the narrow column beside a
// profile's posts (the user, 2026-12-13). An event is answered on its own
// page, not followed from here, as on Recommendations: its ✕ alone.
const SuggestionRow = ({
  profile,
  secondary = null,
  canFollow = true,
  onDismiss = null,
}) => {
  return (
    <ListItem
      component="div"
      sx={{ pr: 1 }}
      secondaryAction={onDismiss &&
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {canFollow && <ControlFollow actor={profile} size="small" />}
          <DismissButton onClick={onDismiss} />
        </Box>}
    >
      {/* A small photo, 40 pixels, MUI's own Avatar size, leaving the
          name room in a narrow column (the user, 2026-12-13). */}
      <ListItemAvatar
        sx={{
          minWidth: 56,
          '& .MuiAvatar-root': avatarSize(40),
        }}
      >
        <ActorAvatar actor={profile} linked />
      </ListItemAvatar>
      <ListItemText
        sx={{ minWidth: 0 }}
        primary={
          <Link component={RouterLink} to={getURL(profile)} color="inherit" underline="hover">
            {getActorName(profile)}
          </Link>
        }
        secondary={secondary === null ?
          utils.federation.displayHandle(profile, slugify) : secondary}
        slotProps={{
          primary: { noWrap: true },
          secondary: { noWrap: true, dir: secondary === null ? 'ltr' : undefined },
        }}
      />
    </ListItem>
  );
};

SuggestionRow.propTypes = {
  profile: PropTypes.object.isRequired,
  // The second line: why it is suggested; its handle when none is given.
  secondary: PropTypes.node,
  // Whether it is followed from here: not an event.
  canFollow: PropTypes.bool,
  // Turns it down; none for somebody not signed in, who has no Follow
  // either.
  onDismiss: PropTypes.func,
};

export default SuggestionRow;
