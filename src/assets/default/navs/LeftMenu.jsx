import React, { useContext } from 'react';
import Box from '@mui/material/Box';
import PropTypes from 'prop-types';

import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';

import HomeIcon from '@mui/icons-material/Home';
import SavedIcon from '@mui/icons-material/Bookmark';
import FeedsIcon from '@mui/icons-material/DynamicFeed';
import RecommendationsIcon from '@mui/icons-material/Explore';
import ExploreIcon from '@mui/icons-material/TravelExplore';
import EventsIcon from '@mui/icons-material/Event';
import PeopleIcon from '@mui/icons-material/People';
import GroupsIcon from '@mui/icons-material/GroupWork';
import WebsiteIcon from '@mui/icons-material/RssFeed';
// ExitToApp, not LockOpen.
//
// An open padlock pictures an account that is NOT secured, which is the
// opposite of what signing out does — and it sat two entries from a
// Password card whose icon is a closed Lock, so the pair read as a
// state toggle between secure and insecure rather than as an action.
// A door with an arrow through it says leave.
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import HashtagIcon from '@mui/icons-material/Tag';
import LocationIcon from '@mui/icons-material/LocationOn';
import AdminIcon from '@mui/icons-material/AdminPanelSettings';
import SettingsIcon from '@mui/icons-material/Settings';
import InvitesIcon from '@mui/icons-material/MailOutlined';
import LegalIcon from '@mui/icons-material/MenuBook';
import SupportIcon from '@mui/icons-material/ContactSupport';
import AboutIcon from '@mui/icons-material/Info';

import { Link, useLocation } from 'react-router-dom';

import offers from '../../../utils/offers';
import customFeeds from '../../../utils/customFeeds';
import i18n from '../../../languages';
import PersonType from '../../../proptypes/Person';
import NodeInfoType from '../../../proptypes/NodeInfo';
import permissions from '../../../permissions';
import adminTabs from '../../../containers/admin/tabs';
import usePinnedFeeds from '../../../containers/feeds/usePinnedFeeds';
import useHasSuggestions from '../../../containers/recommendations/useHasSuggestions';
import CustomFeedIcon from '../../../components/CustomFeedIcon';
import { ColourPickerContext } from '../../../components/ColourPicker';

const LeftMenu = ({
  isAuthenticated,
  viewer,
  nodeInfo = null,
  onLogoutClick = null,
  onCloseMenu = null,
  adminWaiting = 0,
  isShutOut = false,
}) => {
  const location = useLocation();
  const { pathname = '/', search = '' } = location;
  const openColours = useContext(ColourPickerContext);

  // The custom feeds the viewer keeps on their home page, listed under
  // Home. Each opens Home on that feed, which is in the address.
  const feeds = usePinnedFeeds(isAuthenticated);
  // Suggestions of who to follow, where the installation makes any.
  const hasSuggestions = useHasSuggestions(isAuthenticated);
  const openFeed = pathname === '/' ? customFeeds.idOf(new URLSearchParams(search).get('feed')) : 0;
  const isFeedOpen = feeds.some((feed) => {
    return feed.id === openFeed;
  });

  // Whether invitations are being issued at all, and who may issue one.
  // Both are server settings published through NodeInfo, and both are
  // absent until that answers — which ranks as "nobody", so the entry
  // appears once the answer arrives rather than flashing in and out for
  // somebody who cannot use it.
  const inviteSettings = (nodeInfo && nodeInfo.metadata) || {};

  // The menu is one flat list in groups, a line between each (the user,
  // 2026-11-29): what is the viewer's (Home, feeds, Saved); what there is
  // to find (Explore, Recommendations, People and the rest); the site's
  // administration; about the site; and the viewer's colours and Sign
  // out, last, where nobody presses it by mistake. A group with nothing in
  // it brings no line of its own.
  const showAdmin = isAuthenticated && adminTabs.canBrowse(viewer);
  const showInvites = isAuthenticated && !adminTabs.canBrowse(viewer) &&
    permissions.invite.canAdd(viewer, inviteSettings);
  const showSettings = isAuthenticated && permissions.settings.canBrowse(viewer);
  const hasOwn = Boolean(openColours) || isAuthenticated;

  return (
    <List>
      <ListItemButton
        component={Link}
        to="/"
        selected={pathname === '/' && !isFeedOpen}
      >
        <ListItemIcon>
          <HomeIcon />
        </ListItemIcon>
        <ListItemText primary={i18n.t('home:cTitle')} />
      </ListItemButton>
      {/* Under Home: the viewer's custom feeds, in their order. Set in, so
          they read as parts of Home. */}
      {isAuthenticated &&
        <List component="div" disablePadding>
          {feeds.map((feed) => {
            return (
              <ListItemButton
                key={`menu-feed-${feed.id}`}
                component={Link}
                to={customFeeds.homeUrlOf(feed)}
                selected={openFeed === feed.id}
                sx={{ pl: 4 }}
              >
                <ListItemIcon>
                  <CustomFeedIcon name={feed.icon} fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={feed.name}
                  slotProps={{ primary: { noWrap: true } }}
                />
              </ListItemButton>
            );
          })}
        </List>}
      {/* The page of feeds: where they are made, changed and put in order.
          An entry of its own, like Saved, and not one of the feeds under
          Home, which it looked like when it was listed with them. */}
      {isAuthenticated &&
        <ListItemButton
          component={Link}
          to="/feeds"
          selected={pathname === '/feeds' || pathname.startsWith('/feeds/')}
        >
          <ListItemIcon>
            <FeedsIcon />
          </ListItemIcon>
          <ListItemText primary={i18n.t('customFeeds:menu.feeds')} />
        </ListItemButton>}
      {/* What the viewer saved: theirs, so it is here beside Home and not
          on their profile, which is what other people look at. */}
      {isAuthenticated &&
        <ListItemButton
          component={Link}
          to="/saved"
          selected={pathname === '/saved'}
        >
          <ListItemIcon>
            <SavedIcon />
          </ListItemIcon>
          <ListItemText primary={i18n.t('media:saved.title')} />
        </ListItemButton>}
      {/* People, groups, hashtags and places: nothing a visitor to a
          members-only site can be shown, so they are not offered. Each
          would only lead to the same request to sign in. */}
      {!isShutOut &&
        <>
          <Divider component="li" sx={{ my: 1 }} />
          {/* What there is on the site, its tabs only what it has (roadmap
              row 185). */}
          <ListItemButton
            component={Link}
            to="/explore"
            selected={pathname === '/explore' || pathname.startsWith('/explore/')}
          >
            <ListItemIcon>
              <ExploreIcon />
            </ListItemIcon>
            <ListItemText primary={i18n.t('explore:title')} />
          </ListItemButton>
          {/* Suggestions of who to follow, beside Explore: both are for
              finding somebody new. */}
          {hasSuggestions &&
            <ListItemButton
              component={Link}
              to="/recommendations"
              selected={pathname === '/recommendations'}
            >
              <ListItemIcon>
                <RecommendationsIcon />
              </ListItemIcon>
              <ListItemText primary={i18n.t('recommendations:cTitle')} />
            </ListItemButton>}
          <ListItemButton
            component={Link}
            to="/people/"
            selected={pathname === '/people/'}
          >
            <ListItemIcon>
              <PeopleIcon />
            </ListItemIcon>
            <ListItemText primary={i18n.t('people:cTitle')} />
          </ListItemButton>
          {/* Groups, events and channels where the site offers them
              (instance.json, roadmap row 139). */}
          {offers.profile(inviteSettings, 'group') &&
          <ListItemButton
            component={Link}
            to="/groups/"
            selected={pathname === '/groups/'}
          >
            <ListItemIcon>
              <GroupsIcon />
            </ListItemIcon>
            <ListItemText primary={i18n.t('groups:cTitle')} />
          </ListItemButton>}
          {/* Events, after the groups that host most of them: what is on,
              for everybody, and the viewer's own. */}
          {offers.profile(inviteSettings, 'event') &&
          <ListItemButton
            component={Link}
            to="/events"
            selected={pathname === '/events'}
          >
            <ListItemIcon>
              <EventsIcon />
            </ListItemIcon>
            <ListItemText primary={i18n.t('events:cTitle')} />
          </ListItemButton>}
          {/* Channels, to follow here and from the fediverse. */}
          {offers.profile(inviteSettings, 'channel') &&
          <ListItemButton
            component={Link}
            to="/channels/"
            selected={pathname === '/channels/'}
          >
            <ListItemIcon>
              <WebsiteIcon />
            </ListItemIcon>
            <ListItemText primary={i18n.t('channels:cTitle')} />
          </ListItemButton>}
          <ListItemButton
            component={Link}
            to="/hashtags/"
            selected={pathname === '/hashtags/'}
          >
            <ListItemIcon>
              <HashtagIcon />
            </ListItemIcon>
            <ListItemText primary={i18n.t('hashtags:cTitle')} />
          </ListItemButton>
          <ListItemButton
            component={Link}
            to="/locations/"
            selected={pathname === '/locations/'}
          >
            <ListItemIcon>
              <LocationIcon />
            </ListItemIcon>
            <ListItemText primary={i18n.t('locations:cTitle')} />
          </ListItemButton>
        </>}
      {/* One entry for what every administrator looks after: the signup
          queue and invitations are tabs behind it. Shown to
          anybody who may see at least one of those tabs, with the number
          of things waiting for them. */}
      {(showAdmin || showInvites || showSettings) &&
        <Divider component="li" sx={{ my: 1 }} />}
      {showAdmin &&
        <ListItemButton
          component={Link}
          to="/admin"
          selected={pathname.startsWith('/admin')}
        >
          <ListItemIcon>
            <Badge
              badgeContent={adminWaiting}
              color="primary"
              aria-label={adminWaiting > 0 ?
                i18n.t('admin:waiting', { count: adminWaiting }) :
                undefined}
            >
              <AdminIcon />
            </Badge>
          </ListItemIcon>
          <ListItemText primary={i18n.t('admin:mTitle')} />
        </ListItemButton>}
      {/* Invitations, for a member who may invite (INVITES_FROM) but is not
          an administrator: they have no administration area, so the page
          keeps its own entry for them. Gated on canAdd rather than
          canBrowse: anybody registered may READ their own list, but a page
          that can only ever be empty is not worth a permanent menu entry. */}
      {showInvites &&
        <ListItemButton
          component={Link}
          to="/invites"
          selected={pathname === '/invites'}
        >
          <ListItemIcon>
            <InvitesIcon />
          </ListItemIcon>
          <ListItemText primary={i18n.t('invites:mTitle')} />
        </ListItemButton>}
      {/* Site settings, for super administrators, and for administrators
          the list of refused accounts alone (permissions/settings.js);
          which is why it is not a tab of the administration area above. */}
      {showSettings &&
        <ListItemButton
          component={Link}
          to="/settings"
          selected={pathname.startsWith('/settings')}
        >
          <ListItemIcon>
            <SettingsIcon />
          </ListItemIcon>
          <ListItemText primary={i18n.t('settings:mTitle')} />
        </ListItemButton>}
      {/* Public, for everybody signed in or not. Support is where somebody
          who cannot sign in is sent, the terms are read before an account
          exists, and About is how a stranger decides whether to ask for one
          — hiding any of them behind authentication hides them from the
          people they are for. */}
      <Divider component="li" sx={{ my: 1 }} />
      <ListItemButton
        component={Link}
        to="/about"
        selected={pathname === '/about'}
      >
        <ListItemIcon>
          <AboutIcon />
        </ListItemIcon>
        <ListItemText primary={i18n.t('about:mTitle')} />
      </ListItemButton>
      <ListItemButton
        component={Link}
        to="/support"
        selected={pathname === '/support'}
      >
        <ListItemIcon>
          <SupportIcon />
        </ListItemIcon>
        <ListItemText primary={i18n.t('pages:support')} />
      </ListItemButton>
      <ListItemButton
        component={Link}
        to="/legal/tos"
        selected={pathname.startsWith('/legal')}
      >
        <ListItemIcon>
          <LegalIcon />
        </ListItemIcon>
        <ListItemText primary={i18n.t('legal:mTitle')} />
      </ListItemButton>
      {hasOwn && <Divider component="li" sx={{ my: 1 }} />}
      {/* Colours of one's own, for somebody signed in (components/ColourPicker). */}
      {openColours &&
        <ListItemButton
          // The menu closes, on a mobile, so that the page is what is seen
          // above the colours.
          onClick={(event) => {
            openColours(event.currentTarget);
            if (onCloseMenu) {
              onCloseMenu();
            }
          }}
        >
          {/* The colours in use, the site's or those chosen, in one circle,
              as each palette is shown in the picker. */}
          <ListItemIcon>
            <Box
              component="span"
              aria-hidden
              sx={{
                width: 22,
                height: 22,
                ml: '1px',
                borderRadius: '50%',
                background: (theme) => {
                  return `linear-gradient(135deg, ${theme.palette.primary.main} 50%, ${theme.palette.secondary.main} 50%)`;
                },
                boxShadow: 'inset 0 0 0 1px rgba(0, 0, 0, 0.08)',
              }}
            />
          </ListItemIcon>
          <ListItemText primary={i18n.t('colours:title')} />
        </ListItemButton>}
      {isAuthenticated &&
        <ListItemButton
          component="a"
          onClick={onLogoutClick}
        >
          <ListItemIcon>
            <ExitToAppIcon />
          </ListItemIcon>
          <ListItemText primary={i18n.t('auth:logout')} />
        </ListItemButton>}
    </List>
  );
};

LeftMenu.propTypes = {
  onLogoutClick: PropTypes.func,
  // Closes the menu where it is a drawer, on a mobile.
  onCloseMenu: PropTypes.func,
  viewer: PersonType.isRequired,
  isAuthenticated: PropTypes.bool.isRequired,
  nodeInfo: NodeInfoType,
  // How many things are waiting in the administration area.
  adminWaiting: PropTypes.number,
  // A visitor on a members-only site.
  isShutOut: PropTypes.bool,
};

export default LeftMenu;
