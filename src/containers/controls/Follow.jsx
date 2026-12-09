import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import NotifyOnIcon from '@mui/icons-material/NotificationsActiveOutlined';
import NotifyOffIcon from '@mui/icons-material/NotificationsOffOutlined';
import AddIcon from '@mui/icons-material/Add';
import FollowIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import UnfollowIcon from '@mui/icons-material/PersonRemoveOutlined';

import MenuItemLabel from '../../components/MenuItemLabel';

import actions from '../../actions/socialgraph';
import api from '../../api';
import appActions from '../../actions/app';
import utils from '../../utils';
import PersonType from '../../proptypes/Person';
import i18n from '../../languages';
import useRulesFirst from '../rules/useRulesFirst';

const ControlsFollow = React.forwardRef((props, ref) => {
  const {
    followActor,
    unfollowActor,
    alertError,
    actor,
    component = 'button',
    // One word wherever anything is followed, a profile, a hashtag or a
    // place, with a plus before it on a button.
    // Left out, "Follow", or "Follow back" for somebody who follows the
    // viewer already.
    followLabel = '',
    unfollowLabel = i18n.t('actions:unfollow'),
    viewer,
    // The width of what it is in, for a row of buttons of one width.
    fullWidth = false,
    // How the button is drawn, where the place it is in wants more than
    // the plain one: 'outlined' beside another outlined button.
    variant = 'text',
    // The one thing to do on a profile's header: filled while not
    // following, outlined once following. Overrides `variant`.
    prominent = false,
    // MUI's size, small where it is one of a few under a line of text (a
    // notification, the user, 2026-12-08).
    size = 'medium',
  } = props;

  const [leader, setLeader] = useState(actor.isLeadingViewer);
  const [waiting, setWaiting] = useState(false);
  // Somebody elsewhere who approves their followers is asked, as a profile
  // here seen only by its followers is: "Request to follow", then
  // "Requested" until their server answers (roadmap row 130). Their yes
  // makes it a follow, shown the next time the profile is read.
  const asks = !leader && utils.federation.isRemote(actor) && Boolean(actor.allowFollowRequest);
  const [requested, setRequested] = useState(Boolean(actor.isFollowRequestedByViewer));
  // Whether the viewer is told of its new posts (roadmap row 146): on with
  // a follow, turned off and on from Following's menu.
  const [subscribed, setSubscribed] = useState(Boolean(actor.isSubscribedByViewer));
  const [menuAt, setMenuAt] = useState(null);

  // A follow or an unfollow that fails gives the button back and says so,
  // in a sentence (the user, 2026-10-19). It used to wait for ever: the
  // failure was never caught, and nothing was said.
  const failed = (key) => {
    return () => {
      setWaiting(false);
      alertError(i18n.t(`socialgraph:${key}`, { name: utils.node.getActorName(actor) }));
    };
  };

  // A group's or an event's rules, ticked first (roadmap row 102, part 5b).
  const rules = useRulesFirst(actor);

  const handleFollow = () => {
    rules.run(() => {
      setWaiting(true);
      return followActor({ actor, viewer })
        .then(() => {
          setWaiting(false);
          setLeader(true);
          // A follow tells of the profile's posts from the start.
          setSubscribed(true);
        })
        .catch(failed('followFailed'));
    });
  };

  const handleAsk = () => {
    setWaiting(true);
    const call = requested ?
      api.socialgraph.withdrawFollowRequest({ actor, viewer }) :
      api.socialgraph.requestFollow({ actor, viewer });
    return call
      .then(() => {
        setWaiting(false);
        setRequested(!requested);
      })
      .catch(() => {
        setWaiting(false);
        alertError(i18n.t('actor:limited.failed'));
      });
  };

  const handleUnfollow = () => {
    setWaiting(true);
    unfollowActor({ actor, viewer })
      .then(() => {
        setWaiting(false);
        setLeader(false);
      })
      .catch(failed('unfollowFailed'));
  };

  const askLabel = followLabel ||
    i18n.t(actor.isFollowingViewer ? 'actions:followBack' : 'actions:follow');
  let title = leader ? unfollowLabel : askLabel;
  let onClick = leader ? handleUnfollow : handleFollow;
  // Done already, in the colour of what is done: following, or asked.
  let done = leader;
  if (asks) {
    title = i18n.t(requested ? 'actor:limited.requested' : 'actor:limited.request');
    onClick = handleAsk;
    done = requested;
  }
  const color = done ? 'inherit' : 'primary';
  let drawn = variant;
  if (prominent) {
    drawn = done ? 'outlined' : 'contained';
  }

  const toggleNotifications = () => {
    setMenuAt(null);
    setWaiting(true);
    const call = subscribed ?
      api.notificationsSub.deleteItem(actor) :
      api.notificationsSub.add(actor);
    call.then(() => {
      setWaiting(false);
      setSubscribed(!subscribed);
    }).catch(() => {
      setWaiting(false);
      alertError(i18n.t('socialgraph:following.failed'));
    });
  };

  // On a profile's header, once following: Following, whose menu turns its
  // notifications off and on, and unfollows (roadmap row 146).
  if (prominent && leader && !asks && component !== 'menuitem') {
    return (
      <>
        <Button
          onClick={(event) => {
            setMenuAt(event.currentTarget);
          }}
          disabled={waiting}
          color="inherit"
          fullWidth={fullWidth}
          variant="outlined"
          endIcon={<ArrowDropDownIcon />}
          aria-haspopup="menu"
          aria-expanded={menuAt ? 'true' : undefined}
          ref={ref}
        >
          {i18n.t('socialgraph:following.title')}
        </Button>
        <Menu
          anchorEl={menuAt}
          open={Boolean(menuAt)}
          onClose={() => {
            setMenuAt(null);
          }}
        >
          <MenuItem onClick={toggleNotifications}>
            <MenuItemLabel icon={subscribed ? <NotifyOffIcon fontSize="small" /> : <NotifyOnIcon fontSize="small" />}>
              {i18n.t(subscribed ? 'socialgraph:following.notifyOff' : 'socialgraph:following.notifyOn')}
            </MenuItemLabel>
          </MenuItem>
          <MenuItem
            onClick={() => {
              setMenuAt(null);
              handleUnfollow();
            }}
          >
            <MenuItemLabel icon={<UnfollowIcon fontSize="small" />}>
              {unfollowLabel}
            </MenuItemLabel>
          </MenuItem>
        </Menu>
      </>
    );
  }

  if (component === 'menuitem') {
    return (
      <>
        <MenuItem
          onClick={onClick}
          disabled={waiting}
          ref={ref}
        >
          <MenuItemLabel icon={done ? <UnfollowIcon fontSize="small" /> : <FollowIcon fontSize="small" />}>
            {title}
          </MenuItemLabel>
        </MenuItem>
        {rules.dialog}
      </>
    );
  }

  return (
    <>
      <Button
        onClick={onClick}
        disabled={waiting}
        color={color}
        fullWidth={fullWidth}
        variant={drawn}
        size={size}
        // A plus before Follow, as everywhere; asking has none, as on a
        // profile here.
        startIcon={leader || asks ? null : <AddIcon />}
        // What pressing "Requested" does.
        title={asks && requested ? i18n.t('actor:limited.withdraw') : undefined}
        ref={ref}
      >
        {title}
      </Button>
      {rules.dialog}
    </>
  );
});

ControlsFollow.propTypes = {
  followActor: PropTypes.func.isRequired,
  unfollowActor: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  actor: PropTypes.object.isRequired,
  component: PropTypes.oneOf(['button', 'menuitem']),
  followLabel: PropTypes.string,
  unfollowLabel: PropTypes.string,
  fullWidth: PropTypes.bool,
  variant: PropTypes.oneOf(['text', 'outlined', 'contained']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  prominent: PropTypes.bool,
  viewer: PersonType.isRequired,
};

const mapStateToProps = (state) => {
  const {
    viewer,
  } = state.session;

  return {
    viewer,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    followActor: (params) => {
      return dispatch(actions.follow(params));
    },
    unfollowActor: (params) => {
      return dispatch(actions.unfollow(params));
    },
    alertError: (message) => {
      return dispatch(appActions.alert.error(message));
    },
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(ControlsFollow);
