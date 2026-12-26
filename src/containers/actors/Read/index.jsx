import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { connect, useDispatch, useSelector } from 'react-redux';
import {
  Link as RouterLink, Navigate, useNavigate, useParams,
} from 'react-router-dom';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

import ActorHeader from './ActorHeader';
import BlockedNotice from './BlockedNotice';
import ActorBody from './Body';
import ActorsFollowRequests from './FollowRequests';
import ActorsBrowseFeature from '../Browse/Gadget';
import Admins from './Admins';
import Avatar from './Avatar';
import ActorControls from './Controls';
import Cover from '../../cover';

import ControlFollow from '../../controls/Follow';
import ProfileMessage from '../../messages/ProfileMessage';
import ControlFollowRequest from '../../controls/FollowRequest';
import FromElsewhere from '../../federation/FromElsewhere';
import ControlInviteAnswer from '../../controls/InviteAnswer';
import ActorInvite from '../Invite';
import EventDateTile from '../../../components/EventDateTile';
import EventAnswer from '../../events/Answer';
import EventPanel from '../../events/Panel';
import EventWhen from '../../events/When';
import EventsHosted from '../../events/Hosted';
import LimitedActorCard from '../../../components/LimitedActorCard';
import BackToTop from '../../../components/BackToTop';
import FeedViewToggle from '../../../components/FeedViewToggle';
import useFeedView, { PROFILES } from '../../feeds/useFeedView';
import ProfileFeeds from '../../feeds/ProfileFeeds';
import LocationsGadget from '../../locations/Gadget';
import useLocations from '../../locations/useLocations';
import useKeptTabs from './useKeptTabs';
import MediaBrowse from '../../media/Browse';
import Progress from '../../../components/Progress';
import FeedActorBrowse from '../../feed/Actor';
import usePersonRefresh from './usePersonRefresh';
import ViewOnServer from './ViewOnServer';
import HeaderMeta from '../../../components/HeaderMeta';

import actions from '../../../actions';
import permissions from '../../../permissions/actor';
import reportPermissions from '../../../permissions/report';
import utils from '../../../utils';
import offers from '../../../utils/offers';
import i18n from '../../../languages';
import { Actor as ACTOR } from '../../../constants';

import ActorsType from '../../../proptypes/Actors';
import PersonType from '../../../proptypes/Person';
import { canRefuseAccount } from '../../moderation/useRefuseAccount';

const {
  getPortraitURL,
  getActorFeatureTabs,
} = utils.node;

const { TAB_COMPONENTS } = ACTOR;

// What somebody shown only the outside of a profile can do about it.
//
//   - Invited, to a group or an event: Decline and Accept.
//   - Let into an event as a follower of the group hosting it: Maybe and
//     Going. Nobody asked them one by one, so there is nothing to decline.
//   - Otherwise, where the profile lets people ask: Request to follow.
//
// `reload` reads the profile again, which opens it once they are in.
const limitedAction = (actor, reload) => {
  if (actor.isInvited) {
    return (
      <ControlInviteAnswer
        actor={actor}
        onAnswered={(accepted) => {
          if (accepted) {
            reload();
          }
        }}
      />
    );
  }

  if (actor.viaHost && actor.event) {
    return <EventAnswer actor={actor} onAnswered={reload} />;
  }

  return actor.allowFollowRequest ? <ControlFollowRequest actor={actor} /> : null;
};

const limitedNote = (actor) => {
  if (actor.isInvited) {
    return i18n.t('socialgraph:invite.invited');
  }

  return actor.viaHost ? i18n.t('events:event.viaHost') : '';
};

// Whether the profile kept is the one the address asks for: a person by
// their handle, whatever its case, and anything else by its id.
export const isProfileAsked = (actor, id, namespace) => {
  if (!actor || !actor.id || !id) {
    return false;
  }
  if (String(actor.id) === String(id)) {
    return true;
  }
  return namespace === 'people' && Boolean(actor.alias) &&
    actor.alias.toLowerCase() === String(id).toLowerCase();
};

const ActorsRead = (props) => {
  const {
    namespace,
    readItem,
    items: {
      current: actor,
    },
    viewer,
    isAuthenticated,
    isFetching,
    error,
    // From /@alias (ByHandle), which has found the profile already: its
    // id (a person's alias), its tab, and the address its tabs are under.
    routeId = '',
    routeTab = undefined,
    routeSubtab = undefined,
    basePath = '',
  } = props;

  const params = useParams();
  const navigate = useNavigate();
  const feedView = useFeedView(PROFILES);
  // A group's events, where the site offers events (instance.json).
  const offersEvents = useSelector((state) => {
    const { nodeInfo } = state.app;
    return offers.profile(nodeInfo && nodeInfo.metadata, 'event');
  });
  const slug = routeId || params.id;
  const tab = routeId ? routeTab : params.tab;
  const subtab = routeId ? routeSubtab : params.subtab;
  // A person is read by alias, whole: an alias may have a hyphen in it. A
  // group or an event by the id at the front of its address, 12-garden.
  const id = namespace === 'people' ? slug : slug.split('-')[0];
  const base = basePath || `/${namespace}/${slug}`;

  useEffect(() => {
    readItem(id);
  }, [id, namespace]);

  // The profile kept in the store is the last one read, which until the new
  // one arrives is the one before: somebody else's, or the viewer's own,
  // under this address, their name and their picture on a stranger's page
  // (the user, 2026-11-07). Shown only once it is the one asked for. One
  // read that comes back after a later one would put the earlier profile
  // back; it is then asked for once more.
  const isAsked = isProfileAsked(actor, id, namespace);
  // Its locations, read here to know whether to keep room for their card.
  const located = useLocations(isAsked ? actor : null);
  const askedAgain = useRef('');
  useEffect(() => {
    if (actor.id && !isAsked && !isFetching && askedAgain.current !== id) {
      askedAgain.current = id;
      readItem(id);
    }
  }, [actor.id, isAsked, isFetching, id]);

  // Somebody on another server is read again from there when what was kept
  // of them is old, and the page with it: whether they approve their
  // followers changes the button (roadmap row 130). Nobody has to know to
  // look them up again. Nobody here following them, their latest posts are
  // read too, and their posts again when any came (roadmap row 218).
  const postsRead = usePersonRefresh(actor, {
    isAuthenticated,
    isAsked,
    onProfile: () => { readItem(id); },
  });
  // A way to their own server, under their posts, where there is more of
  // them than is kept here.
  const original = utils.node.isPerson(actor) && utils.federation.pageOf(actor);

  // While it is open, the + button posts here, when the viewer may
  // (roadmap row 99): to their own profile, or a group or an event that
  // takes their posts.
  const dispatch = useDispatch();
  const mayPost = Boolean(isAuthenticated && actor.id &&
    utils.node.getComposers(actor).length > 0);
  useEffect(() => {
    if (!mayPost) {
      return undefined;
    }
    dispatch(actions.composeTarget.set(actor));
    return () => {
      dispatch(actions.composeTarget.clear(actor.id));
    };
  }, [mayPost, actor.id, actor.authorized]);

  // Collections and timelines kept from a profile's server (roadmap row 66).
  const keptTabs = useKeptTabs(actor);

  if (!actor.id || !isAsked) {
    if (isFetching || (actor.id && !error)) {
      return (
        <Progress />
      );
    }

    if (error !== '') {
      return (
        <Navigate to="/404/" replace />
      );
    }

    return null;
  }

  // A profile the viewer may not see, which lets people ask to follow it.
  // The server sent its name and picture, and that is the page.
  if (actor.restricted) {
    return (
      <Grid container sx={{ justifyContent: 'center' }}>
        <Grid size={{ xs: 12, sm: 8, md: 6 }}>
          <LimitedActorCard
            actor={actor}
            // Somebody invited answers the invitation, and on saying yes
            // is shown the profile. Anybody else may ask, where the
            // profile lets people ask.
            action={isAuthenticated && limitedAction(actor, () => {
              readItem(id);
            })}
            note={limitedNote(actor)}
            // Somebody invited to an event is told what it is and when.
            extra={actor.event ?
              <>
                <EventWhen event={actor.event} />
                {actor.body &&
                  <Typography variant="body2" dir="auto" sx={{ pt: 1, whiteSpace: 'pre-wrap' }}>
                    {actor.body}
                  </Typography>}
              </> :
              null}
          />
        </Grid>
      </Grid>
    );
  }

  const canEdit = permissions.canEdit(actor);
  const canAdminister = permissions.canAdminister(actor);
  const canFollow = permissions.canFollow(actor, viewer);

  // An event is answered, Going or Maybe, from its own panel. That is
  // following it, so there is no Follow button beside.
  const isEvent = namespace === 'events';
  // Somebody the viewer has blocked: their profile says so, with the way
  // back, in place of what they post; nothing to follow.
  const isBlocked = isAuthenticated && Boolean(actor.isBlockedByViewer);
  // Somebody from another server who moved their account: followed at
  // their new profile, which takes the place of + Follow.
  const movedTo = actor.movedTo && actor.movedTo.alias ? actor.movedTo : null;
  const showFollow = isAuthenticated && canFollow && !isEvent && !isBlocked && !movedTo;
  // Inviting follows the group's "who can invite" setting, which the
  // server answers as authorized.invite.
  const showInvite = isAuthenticated && Boolean(actor.authorized && actor.authorized.invite);
  // Invited to a group the viewer can already see: answered from here.
  const showInviteAnswer = isAuthenticated && Boolean(actor.isInvited) && !actor.isLeadingViewer;
  // Super administrators see the menu on every profile, for Feature, even
  // where they do not administer the actor.
  // And anybody signed in sees it on somebody else's profile, where it
  // holds Block and Report.
  // And an administrator on a profile from another network, for Refuse on
  // this site.
  const showCommands = isAuthenticated && (
    canAdminister ||
    permissions.canFeature(actor, viewer) ||
    reportPermissions.canAdd(viewer, actor) ||
    canRefuseAccount(viewer, actor)
  );
  // A website is public and followed outright: nobody asks.
  const showFollowRequests = isAuthenticated && canAdminister && namespace !== 'channels';
  const FollowRequests = ActorsFollowRequests(namespace);
  const featureTabs = getActorFeatureTabs(actor, keptTabs);

  const tabPanels = {};

  // eslint-disable-next-line no-shadow
  featureTabs.forEach((tab) => {
    const componentType = TAB_COMPONENTS[tab];

    if (componentType === 'actor') {
      tabPanels[tab] = (
        <ActorsBrowseFeature
          key={`actor-browse-${tab}`}
          namespace={tab}
          owner={actor}
        />
      );
    }

    // Audio posts are video-service's, listed from its address with
    // ?type=audio and kept with the videos (roadmap row 137).
    if (componentType === 'medium' && tab === 'audio') {
      const MediaFeature = MediaBrowse('videos');
      tabPanels[tab] = (
        <MediaFeature
          key={`medium-browse-${tab}`}
          tab={tab}
          queryFilters={{ oid: actor.id, type: 'audio' }}
        />
      );
    } else if (componentType === 'medium') {
      const MediaFeature = MediaBrowse(tab);
      // On one's own profile, one's photos and videos with those put up
      // from the article editor, to edit and delete there (roadmap row
      // 178). The server gives them to their author alone.
      const ownLibrary = (tab === 'photos' || tab === 'videos') && viewer && actor.id === viewer.id;
      tabPanels[tab] = (
        <MediaFeature
          key={`medium-browse-${tab}`}
          queryFilters={ownLibrary ? { oid: actor.id, library: 1 } : { oid: actor.id }}
          owner={actor}
        />
      );
    }
  });

  // A person's feeds, here (roadmap row 207); Body puts its tab among the
  // others of somebody who posts here.
  if (utils.node.isPerson(actor) && !utils.federation.isRemote(actor)) {
    tabPanels.feeds = <ProfileFeeds key="profile-feeds" owner={actor} />;
  }

  return (
    <>
      <HeaderMeta
        title={actor.name}
        description={actor.body}
        image={getPortraitURL(actor, 'large')}
      />
      <ActorHeader
        cover={
          <Cover
            node={actor}
            canEdit={canEdit}
            band
            viewable={!isBlocked}
          />
        }
        // An event has no avatar to show or to upload: its cover is its
        // picture, and where the avatar would be is the day it is on.
        avatar={isEvent ?
          <EventDateTile actor={actor} size="large" /> :
          <Avatar
            node={actor}
            canEdit={canEdit}
            viewable={!isBlocked}
          />}
        actor={actor}
        // A cover, or the band to put one in for whoever may: the picture
        // overlaps either, so putting one up or taking it down moves nothing.
        hasCover={Boolean(utils.node.getCoverURL(actor)) || canEdit}
        viewToggle={feedView.isWide && !isBlocked && featureTabs.length > 0 &&
          <FeedViewToggle view={feedView.view} onChoose={feedView.chooseView} />}
        // /people/ana/socialgraph/leaders was a tab of the profile. It now
        // opens the profile with that list showing.
        socialgraphOpenOn={tab === 'socialgraph' ? (subtab || 'followers') : ''}
        onSocialgraphChanged={() => {
          readItem(id);
        }}
        muted={isBlocked}
        followAction={
          <>
            {showInvite && <ActorInvite actor={actor} canSeeWaiting={canAdminister} />}
            {showFollowRequests && <FollowRequests actor={actor} />}
            {showInviteAnswer &&
              <Box sx={{ minWidth: 240 }}>
                <ControlInviteAnswer
                  actor={actor}
                  onAnswered={(accepted) => {
                    if (accepted) {
                      readItem(id);
                    }
                  }}
                />
              </Box>}
            {!isBlocked && !movedTo && <ProfileMessage actor={actor} />}
            {showFollow && !showInviteAnswer && <ControlFollow actor={actor} prominent />}
            {/* Somebody from another server, not signed in: + Follow, from
                their own server (roadmap row 134), on a profile that is on
                the fediverse. */}
            {!isAuthenticated && !movedTo && <FromElsewhere node={actor} profile={actor} kind="follow" />}
            {movedTo && !isBlocked &&
              <Button
                variant="contained"
                component={RouterLink}
                to={`/@${movedTo.alias}/`}
                sx={{ whiteSpace: 'nowrap' }}
              >
                {i18n.t('socialgraph:moved.view')}
              </Button>}
          </>
        }
        headerActions={showCommands &&
          <ActorControls
            actor={actor}
            viewer={viewer}
            isAuthenticated={isAuthenticated}
            onChanged={() => {
              readItem(id);
            }}
          />}
      />
      {isEvent &&
        <EventPanel
          actor={actor}
          onChanged={() => {
            readItem(id);
          }}
        />}
      {isBlocked &&
        <BlockedNotice
          actor={actor}
          onChanged={() => {
            readItem(id);
          }}
        />}
      {!isBlocked &&
      <ActorBody
        actor={actor}
        feedView={feedView}
        // A group's events, and a channel's (roadmap row 147, phase 5). Not
        // a group's from another server: events do not come from there yet
        // (roadmap row 200), so there would never be any (the user,
        // 2026-12-11).
        events={['groups', 'channels'].includes(namespace) && actor.id && offersEvents &&
        !utils.federation.isRemote(actor) &&
        <EventsHosted
          group={actor}
          canAdd={isAuthenticated && canAdminister}
          key={`hosted-events-${actor.id}`}
        />}
        viewer={viewer}
        selectedTab={tab}
        tabPanels={tabPanels}
        keptTabs={keptTabs}
        // A group of another server names none here: no card then. An
        // event of another server names its organiser as its host.
        admins={((actor.administrators && actor.administrators.length > 0) ||
          Boolean(isEvent && actor.event && actor.event.host && actor.event.host.id)) &&
          <Admins actor={actor} />}
        onTabChange={(newTab) => {
          navigate(newTab ? `${base}/${newTab}` : base, { state: { keepPlace: true } });
        }}
        feed={actor.id &&
        <FeedActorBrowse
          actor={actor}
          filter="posts"
          key={`feed-posts-${actor.id}-${postsRead}`}
          after={original &&
            <ViewOnServer href={original} domain={utils.federation.domainOf(actor)} />}
        />}
        replies={actor.id &&
        <FeedActorBrowse
          actor={actor}
          filter="replies"
          key={`feed-replies-${actor.id}`}
        />}
        reposts={actor.id &&
        <FeedActorBrowse
          actor={actor}
          filter="reposts"
          key={`feed-reposts-${actor.id}`}
        />}
        tagged={actor.id &&
        <FeedActorBrowse
          actor={actor}
          filter="tagged"
          key={`feed-tagged-${actor.id}`}
        />}
        // What the viewer liked, on their own profile only.
        likes={actor.id && actor.id === viewer.id &&
        <FeedActorBrowse
          actor={actor}
          filter="liked"
          key={`feed-liked-${actor.id}`}
        />}
        // Drawn only when it has a location; one is added from the
        // profile's menu, a profile from another server's too (the user,
        // 2026-10-19), by the server's administrators.
        // No column kept for it while there is none.
        locations={located && located.length > 0 &&
        <LocationsGadget
          node={actor}
          viewer={viewer}
          locations={located}
        />}
      />}
      <BackToTop />
    </>
  );
};

ActorsRead.propTypes = {
  readItem: PropTypes.func.isRequired,
  routeId: PropTypes.string,
  routeTab: PropTypes.string,
  routeSubtab: PropTypes.string,
  basePath: PropTypes.string,
  items: ActorsType.isRequired,
  viewer: PersonType.isRequired,
  isAuthenticated: PropTypes.bool.isRequired,
  namespace: PropTypes.string.isRequired,
  isFetching: PropTypes.bool.isRequired,
  error: PropTypes.string.isRequired,
};

const mapStateToProps = (namespace) => {
  return (state) => {
    const {
      isFetching,
      error,
    } = state[namespace];

    const {
      isAuthenticated,
      viewer,
    } = state.session;

    return {
      items: state[namespace][namespace],
      namespace,
      error,
      isAuthenticated,
      viewer,
      isFetching,
    };
  };
};

const mapDispatchToProps = (namespace) => {
  return (dispatch) => {
    return {
      readItem: (id) => {
        return dispatch(actions[namespace].read(id, namespace));
      },
    };
  };
};

export default (namespace) => {
  return connect(
    mapStateToProps(namespace),
    mapDispatchToProps(namespace),
  )(ActorsRead);
};
