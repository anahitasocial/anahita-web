import React from 'react';
import PropTypes from 'prop-types';
import InfiniteScroll from 'react-infinite-scroll-component';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

import SignupRequestsIcon from '@mui/icons-material/HowToReg';
import WarningIcon from '@mui/icons-material/Warning';

import Progress from '../../../components/Progress';
import i18n from '../../../languages';
import SignupRequestsType from '../../../proptypes/SignupRequests';

const formatDate = (value) => {
  if (!value) {
    return '—';
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(i18n.language);
};

// The queue (roadmap row 190): each request with what an administrator
// decides on, and what a flood shares, its email domain and its network,
// each of which narrows the queue to it when tapped. Requests are ticked
// and answered together, from a bar that stays at the foot of the screen
// while any are ticked, so a long queue is never scrolled to reach it.
const SignupRequests = ({
  items,
  total = 0,
  isFetching = false,
  hasMore = false,
  onMore,
  filter = null,
  onFilter,
  selected,
  onSelect,
  onSelectAll,
  canApprove = false,
  canReject = false,
  onDecide,
}) => {
  const chosen = items.filter((item) => {
    return selected.includes(item.id);
  });
  const allChosen = items.length > 0 && chosen.length === items.length;
  // Approving a request whose username was taken cannot work.
  const approvable = chosen.filter((item) => {
    return !item.usernameTaken;
  });

  return (
    <Card sx={{ overflow: 'visible' }}>
      <CardHeader
        avatar={
          <Avatar>
            <SignupRequestsIcon />
          </Avatar>
        }
        title={
          <Typography variant="h6">
            {i18n.t('signupRequests:cTitle')}
          </Typography>
        }
        subheader={total > 0 ?
          i18n.t('signupRequests:waiting', { count: total }) :
          undefined}
      />
      <Divider />

      {isFetching && <LinearProgress />}

      {filter &&
        <CardContent sx={{ pb: 0 }}>
          <Chip
            label={i18n.t(`signupRequests:filter.${filter.kind}`, { value: filter.value })}
            onDelete={() => {
              onFilter(null);
            }}
          />
        </CardContent>}

      {/* An empty queue is the good state, and says so. "No results"
          would read as a list that failed to load. */}
      {!isFetching && items.length === 0 &&
        <CardContent>
          <Typography variant="body2" color="textSecondary">
            {i18n.t('signupRequests:empty')}
          </Typography>
        </CardContent>}

      {items.length > 0 &&
        <InfiniteScroll
          dataLength={items.length}
          next={onMore}
          hasMore={hasMore}
          loader={<Progress key="signup-requests-progress" />}
          style={{ overflow: 'visible' }}
        >
          <List disablePadding>
            {items.map((request) => {
              const isChosen = selected.includes(request.id);
              return (
                <ListItem key={request.id} divider disablePadding>
                  <ListItemButton
                    alignItems="flex-start"
                    selected={isChosen}
                    onClick={() => {
                      onSelect(request.id);
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 48 }}>
                      <Checkbox
                        edge="start"
                        checked={isChosen}
                        tabIndex={-1}
                        disableRipple
                        slotProps={{ input: { 'aria-label': request.username } }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={request.username}
                      secondary={
                        <>
                          <Typography
                            variant="caption"
                            color="textSecondary"
                            sx={{ display: 'block', overflowWrap: 'anywhere' }}
                          >
                            {request.name ?
                              `${request.name} · ${request.email}` :
                              request.email}
                          </Typography>

                          {/* Why they want to join, in full: the reason an
                              administrator is being asked at all. */}
                          {request.body &&
                            <Typography
                              variant="body2"
                              color="textSecondary"
                              sx={{ mt: 1, whiteSpace: 'pre-wrap' }}
                            >
                              {request.body}
                            </Typography>}

                          {request.queuedBecause &&
                            <Typography
                              variant="caption"
                              color="textSecondary"
                              sx={{ display: 'block', mt: 1 }}
                            >
                              {i18n.t(`signupRequests:queuedBecause.${request.queuedBecause}`)}
                            </Typography>}

                          <Box
                            sx={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              gap: 1,
                              mt: 1,
                            }}
                          >
                            <Chip
                              size="small"
                              variant="outlined"
                              label={formatDate(request.createdAt)}
                            />
                            {request.domain &&
                              <Chip
                                size="small"
                                variant="outlined"
                                label={request.domain}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  onFilter({ kind: 'domain', value: request.domain });
                                }}
                              />}
                            {request.network &&
                              <Chip
                                size="small"
                                variant="outlined"
                                label={i18n.t('signupRequests:fromNetwork', {
                                  network: request.network,
                                  count: request.fromNetwork || 1,
                                })}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  onFilter({ kind: 'network', value: request.network });
                                }}
                              />}
                            {Boolean(request.invitedBy) &&
                              <Chip
                                size="small"
                                variant="outlined"
                                label={i18n.t('signupRequests:invited')}
                              />}
                            {request.websiteUrl &&
                              <Link
                                href={request.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                variant="caption"
                                onClick={(event) => {
                                  event.stopPropagation();
                                }}
                              >
                                {request.websiteUrl}
                              </Link>}
                          </Box>

                          {/* Computed by the server at read time, because
                              it changes while a request waits. */}
                          {request.usernameTaken &&
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                              <WarningIcon
                                sx={{ fontSize: '1rem', mr: 1, color: 'warning.dark' }}
                              />
                              <Typography variant="caption" color="error">
                                {i18n.t('signupRequests:usernameTakenHint')}
                              </Typography>
                            </Box>}
                        </>
                      }
                      slotProps={{
                        secondary: { component: 'div' },
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </InfiniteScroll>}

      {/* At the foot of the screen while anything is ticked. */}
      {chosen.length > 0 &&
        <Box
          sx={{
            position: 'sticky',
            // Above the bar a mobile has there (App.jsx sets it).
            bottom: 'calc(var(--mobile-bar-height, 0px) + env(safe-area-inset-bottom))',
            zIndex: 1,
            bgcolor: 'background.paper',
            borderTop: 1,
            borderColor: 'divider',
            borderBottomLeftRadius: 'inherit',
            borderBottomRightRadius: 'inherit',
          }}
        >
          <Box sx={{
            display: 'flex', alignItems: 'center', px: 1, pt: 1,
          }}
          >
            <Checkbox
              checked={allChosen}
              indeterminate={!allChosen}
              onChange={() => {
                onSelectAll(!allChosen);
              }}
              slotProps={{ input: { 'aria-label': i18n.t('signupRequests:selectAll') } }}
            />
            <Typography variant="body2">
              {i18n.t('signupRequests:selected', { count: chosen.length })}
            </Typography>
          </Box>
          <CardActions>
            {canReject &&
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  onDecide(chosen, 'reject');
                }}
              >
                {i18n.t('signupRequests:actions.reject')}
              </Button>}
            {canApprove &&
              <Button
                fullWidth
                color="secondary"
                variant="contained"
                disabled={approvable.length === 0}
                onClick={() => {
                  onDecide(approvable, 'approve');
                }}
              >
                {i18n.t('signupRequests:actions.approve')}
              </Button>}
          </CardActions>
        </Box>}
    </Card>
  );
};

SignupRequests.propTypes = {
  items: SignupRequestsType.isRequired,
  // How many wait, filtered or not.
  total: PropTypes.number,
  isFetching: PropTypes.bool,
  hasMore: PropTypes.bool,
  onMore: PropTypes.func.isRequired,
  // What the queue is narrowed to: { kind: 'network' | 'domain', value }.
  filter: PropTypes.shape({
    kind: PropTypes.oneOf(['network', 'domain']).isRequired,
    value: PropTypes.string.isRequired,
  }),
  onFilter: PropTypes.func.isRequired,
  // The ids ticked.
  selected: PropTypes.arrayOf(PropTypes.number).isRequired,
  onSelect: PropTypes.func.isRequired,
  onSelectAll: PropTypes.func.isRequired,
  canApprove: PropTypes.bool,
  canReject: PropTypes.bool,
  // (requests, 'approve' | 'reject')
  onDecide: PropTypes.func.isRequired,
};

export default SignupRequests;
