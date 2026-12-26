import React, {
  lazy, Suspense, useEffect, useRef,
} from 'react';
import { useSelector } from 'react-redux';
import {
  createRoutesFromChildren,
  matchRoutes,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom';
import PropTypes from 'prop-types';
import AuthenticatedRoute from './AuthenticatedRoute';
import PostDialog from './PostDialog';
import analytics from '../utils/analytics';
import Progress from '../components/Progress';
import { pageOf } from '../containers/media/useLightboxParam';

import HomePage from '../containers/home';
import AgreementsGate from './AgreementsGate';
import OnboardingGate from './OnboardingGate';
import MembersOnlyGate from './MembersOnlyGate';

import MediaRead from '../containers/media/Read';

import FeedsPage from '../containers/feeds';
import ShareDialog from '../containers/share/Dialog';
import NotFoundPage from '../containers/NotFound';

// lazy, with the page's code to be fetched before it is drawn (preload):
// one fetch either way, shared.
const lazyPage = (load) => {
  let loading = null;
  const start = () => {
    if (!loading) {
      loading = load().catch((error) => {
        loading = null;
        throw error;
      });
    }
    return loading;
  };
  const Page = lazy(start);
  Page.preload = () => {
    start().catch(() => {});
  };
  return Page;
};

const AuthPage = lazyPage(() => { return import('../containers/auth'); });
const AuthorizeInteraction = lazyPage(() => { return import('../containers/federation/AuthorizeInteraction'); });

const ActorByHandle = lazyPage(() => { return import('../containers/actors/ByHandle'); });
const GroupsAdd = lazyPage(() => { return import('../containers/actors/Add'); });

const SupportPage = lazyPage(() => { return import('../containers/support'); });
const LegalPage = lazyPage(() => { return import('../containers/legal'); });
const AgreementsPage = lazyPage(() => { return import('../containers/agreements'); });
const RulesPage = lazyPage(() => { return import('../containers/rules'); });
const OnboardingPage = lazyPage(() => { return import('../containers/onboarding'); });

const Hashtags = lazyPage(() => { return import('../containers/hashtags'); });
const HashtagsRead = lazyPage(() => { return import('../containers/hashtags/Read'); });

const Locations = lazyPage(() => { return import('../containers/locations'); });
const LocationsRead = lazyPage(() => { return import('../containers/locations/Read'); });

const Notifications = lazyPage(() => { return import('../containers/notifications/Browse'); });
const Messages = lazyPage(() => { return import('../containers/messages'); });
const MessagesInvite = lazyPage(() => { return import('../containers/messages/Invite'); });
const MessagesGroup = lazyPage(() => { return import('../containers/messages/GroupMake'); });

const OAuthCallback = lazyPage(() => { return import('../containers/OAuthCallback'); });

const People = lazyPage(() => { return import('../containers/people/Browse'); });
// What there is on the site (roadmap row 185).
const Explore = lazyPage(() => { return import('../containers/explore'); });
const PeopleAdd = lazyPage(() => { return import('../containers/people/Add'); });
const FeedsMoved = lazyPage(() => { return import('../containers/feeds/FeedsMoved'); });
const CustomFeedRead = lazyPage(() => { return import('../containers/feeds/Read'); });
const RecommendationsPage = lazyPage(() => { return import('../containers/recommendations'); });
const SavedPage = lazyPage(() => { return import('../containers/saved'); });
const EventsPage = lazyPage(() => { return import('../containers/events'); });
const EventAdd = lazyPage(() => { return import('../containers/events/Add'); });
const SearchPage = lazyPage(() => { return import('../containers/search/Browse'); });
const About = lazyPage(() => { return import('../containers/about'); });
const Admin = lazyPage(() => { return import('../containers/admin'); });
const Settings = lazyPage(() => { return import('../containers/settings'); });
// A lazy component is the module's default export, drawn as it is: one of
// several components in it is taken out here, or it renders as undefined.
const InvitesRedirect = lazyPage(() => {
  return import('../containers/admin/Redirects').then((module) => {
    return { default: module.default.InvitesPage };
  });
});
const StaticPage = lazyPage(() => { return import('../containers/page'); });

// Each page's code is fetched the first time it is opened, not with the app
// (roadmap row 128): the feed, the home page and a post are what nearly every
// visit begins with, and stay in the first script. Until a page has come,
// the progress bar shows where it will be.
//
// lazyMade is lazy for a page a function makes, as Actors('groups') makes a
// group's list: the function is called once its module has come.
const lazyMade = (load, namespace) => {
  return lazyPage(() => {
    return load().then((module) => {
      return { default: module.default(namespace) };
    });
  });
};

const GroupsBrowse = lazyMade(() => { return import('../containers/actors'); }, 'groups');
const GroupsRead = lazyMade(() => { return import('../containers/actors/Read'); }, 'groups');
const GroupsSettings = lazyMade(() => { return import('../containers/actors/Settings'); }, 'groups');

// A hashtag's page is told to other servers as /tags/<name>, where
// Mastodon and most of the fediverse have theirs, because some of the apps
// people read with know a hashtag's link by that shape. Whoever follows
// one lands here and is shown the page.
const HashtagMoved = () => {
  const { alias } = useParams();

  return <Navigate to={`/hashtags/${alias}`} replace />;
};

// Recommendations were at /suggestions before they were named as the
// service is. The old address leads to the new, with the tab it asked for
// (?kind=group), for links already made.
const SuggestionsMoved = () => {
  const { search } = useLocation();

  return <Navigate to={`/recommendations${search}`} replace />;
};

// An event is an actor like a group, so its page and its settings are the
// same containers told a different namespace.
// An event is changed in its settings, where its form is the Info tab. The
// page it used to have of its own leads there, for links already made.
const EventEditRedirect = () => {
  const { id } = useParams();

  return <Navigate to={`/events/${id}/settings`} replace />;
};

// Websites became channels (roadmap row 147). The old addresses lead to the
// new ones, whatever followed /websites, with the query, for links already
// made and shared.
const WebsitesMoved = () => {
  const { pathname, search } = useLocation();

  return <Navigate to={`${pathname.replace(/^\/websites/, '/channels')}${search}`} replace />;
};

// A channel is, for now, a website's feed as a profile, read and looked
// after as a group is. It is made by connecting a website, not by a form of
// its own.
const ChannelsBrowse = lazyMade(() => { return import('../containers/actors'); }, 'channels');
const ChannelsRead = lazyMade(() => { return import('../containers/actors/Read'); }, 'channels');
const ChannelsSettings = lazyMade(() => { return import('../containers/actors/Settings'); }, 'channels');

const EventsRead = lazyMade(() => { return import('../containers/actors/Read'); }, 'events');
const EventsSettings = lazyMade(() => { return import('../containers/actors/Settings'); }, 'events');

// An old address of a person's page, /people/ana/photos, sent to /@ana/photos.
const PeopleToHandle = () => {
  const { id, tab, subtab } = useParams();
  const rest = [tab, subtab].filter(Boolean).join('/');
  return <Navigate to={`/@${id}${rest ? `/${rest}` : ''}`} replace />;
};
const PeopleSettings = lazyMade(() => { return import('../containers/actors/Settings'); }, 'people');

// Sends an old per-card settings URL to the section that card now lives in,
// keeping the :id it arrived with. replace, so the back button skips the
// redirect instead of bouncing off it.
const SettingsSectionRedirect = ({ section }) => {
  const { id } = useParams();
  return <Navigate to={`/people/${id}/settings/${section}`} replace />;
};

SettingsSectionRedirect.propTypes = {
  section: PropTypes.string.isRequired,
};

const ArticlesRead = MediaRead('articles');

const NotesRead = MediaRead('notes');

const PhotosRead = MediaRead('photos');
const VideosRead = MediaRead('videos');
// An audio post is video-service's, read from its address (roadmap row
// 137), at /audio/12-a-title/ here.
const AudioRead = MediaRead('videos');

const TopicsRead = MediaRead('topics');
const CollectionsRead = MediaRead('collections');
const TimelinesRead = MediaRead('timelines');

// The pages, by address: drawn by AppRoutes, and matched at start-up so
// that the page's code is fetched at once (preloadPage, below).
const pageRoutes = (isAuthenticated) => {
  return (
    <>
      <Route path="/oauth/callback" element={<OAuthCallback />} />

      <Route
        path="/"
        element={isAuthenticated ? <FeedsPage /> : <HomePage />}
      />

      {/* Public, like /support and /legal below. Everything on it is
    already world-readable in /nodeinfo/2.1, and the people who
    most need it — deciding whether to join — are the ones with no
    account to sign in with.

    It rendered HomePage behind AuthenticatedRoute before this: a
    placeholder that showed signed-in people the dashboard-or-home
    split and showed everybody else the login screen. */}
      <Route path="/about" element={<About />} />

      {/* Public on purpose. The emails that link here go to somebody who
    cannot sign in, so gating it would make it reachable only by the
    people who do not need it. */}
      <Route path="/support" element={<SupportPage />} />
      <Route path="/search" element={<SearchPage />} />

      <Route path="/auth" element={<AuthPage />} />
      {/* Where a page of another server sends somebody from here to
          follow or answer something (roadmap row 134), at the path
          Mastodon and Pixelfed use. */}
      <Route path="/authorize_interaction" element={<AuthorizeInteraction />} />
      <Route path="/auth/:tab" element={<AuthPage />} />

      <Route
        path="/dashboard"
        element={<Navigate to="/" replace />}
      />

      {/* People — static paths before parameterized */}
      <Route path="/people" element={<People />} />
      {/* What there is on the site, for somebody deciding whether
          to join (roadmap row 185); public, as the lists are. */}
      <Route path="/explore" element={<Explore />} />
      <Route path="/explore/:tab" element={<Explore />} />
      {/* Where People had its Local and Remote tabs: still opens. */}
      <Route path="/explore/:tab/:sub" element={<Explore />} />
      <Route
        path="/people/add"
        element={
          <AuthenticatedRoute>
            <PeopleAdd />
          </AuthenticatedRoute>
  }
      />
      {/* The password card now lives inside the Security section, so this
    redirects rather than selecting a tab. The URL is not ours to
    retire: it is in the username-change notification email.
    Password is the first card in that
    section, so the redirect arrives on it without scrolling. */}
      <Route
        path="/people/:id/settings/password"
        element={
          <AuthenticatedRoute>
            <SettingsSectionRedirect section="security" />
          </AuthenticatedRoute>
  }
      />
      {/* One route for every section — account, security, privacy, danger.
    The section is in the path rather than local state so it survives
    a reload, can be shared, and works with the back button.

    /settings/account is covered by this and needs no alias: it was a
    legacy landing after the old Account tab was split up, and it is
    a real section again. */}
      <Route
        path="/people/:id/settings/:section"
        element={
          <AuthenticatedRoute>
            <PeopleSettings />
          </AuthenticatedRoute>
  }
      />
      <Route
        path="/people/:id/settings"
        element={
          <AuthenticatedRoute>
            <PeopleSettings />
          </AuthenticatedRoute>
  }
      />
      {/* A person's page is at their alias, /@ana: an old address
        is sent there, with its tab. */}
      <Route path="/people/:id/:tab/:subtab" element={<PeopleToHandle />} />
      <Route path="/people/:id/:tab" element={<PeopleToHandle />} />
      <Route path="/people/:id" element={<PeopleToHandle />} />

      {/* Groups — static paths before parameterized */}
      <Route path="/groups" element={<GroupsBrowse />} />
      <Route
        path="/groups/add"
        element={
          <AuthenticatedRoute>
            <GroupsAdd />
          </AuthenticatedRoute>
  }
      />
      <Route
        path="/groups/:id/settings"
        element={
          <AuthenticatedRoute>
            <GroupsSettings />
          </AuthenticatedRoute>
  }
      />
      {/* Events — static paths before parameterized. /events is
    what is on, for everybody, and the viewer's own lists. */}
      <Route path="/events" element={<EventsPage />} />
      <Route
        path="/events/add"
        element={
          <AuthenticatedRoute>
            <EventAdd />
          </AuthenticatedRoute>
  }
      />
      <Route
        path="/events/:id/edit"
        element={<EventEditRedirect />}
      />
      <Route
        path="/events/:id/settings"
        element={
          <AuthenticatedRoute>
            <EventsSettings />
          </AuthenticatedRoute>
  }
      />
      <Route path="/events/:id/:tab/:subtab" element={<EventsRead />} />
      <Route path="/events/:id/:tab" element={<EventsRead />} />
      <Route path="/events/:id" element={<EventsRead />} />

      {/* Channels — static paths before parameterized */}
      <Route path="/channels" element={<ChannelsBrowse />} />
      <Route
        path="/channels/add"
        element={
          <AuthenticatedRoute>
            <GroupsAdd namespace="channels" />
          </AuthenticatedRoute>
  }
      />
      {/* A website's feed is connected in its channel's settings
          (roadmap row 147, phase 4): the channel is created first. */}
      <Route path="/channels/connect" element={<Navigate to="/channels/add" replace />} />
      <Route
        path="/channels/:id/settings"
        element={
          <AuthenticatedRoute>
            <ChannelsSettings />
          </AuthenticatedRoute>
  }
      />
      <Route path="/channels/:id/:tab/:subtab" element={<ChannelsRead />} />
      <Route path="/channels/:id/:tab" element={<ChannelsRead />} />
      <Route path="/channels/:id" element={<ChannelsRead />} />
      <Route path="/websites" element={<WebsitesMoved />} />
      <Route path="/websites/*" element={<WebsitesMoved />} />

      <Route path="/groups/:id/:tab/:subtab" element={<GroupsRead />} />
      <Route path="/groups/:id/:tab" element={<GroupsRead />} />
      <Route path="/groups/:id" element={<GroupsRead />} />

      {/* Custom feeds: a feed's own page, read without signing in
    when it is public. Made, changed and listed in its owner's
    Feeds tab (roadmap row 207); where the Feeds page and its
    pages were leads there. Static paths before the parameterized
    one. */}
      <Route
        path="/feeds"
        element={
          <AuthenticatedRoute>
            <FeedsMoved />
          </AuthenticatedRoute>
  }
      />
      {['/feeds/add', '/feeds/new'].map((path) => {
        return (
          <Route
            key={path}
            path={path}
            element={
              <AuthenticatedRoute>
                <FeedsMoved adding />
              </AuthenticatedRoute>
            }
          />
        );
      })}
      <Route path="/feeds/:id/edit" element={<FeedsMoved />} />
      <Route path="/feeds/:id" element={<CustomFeedRead />} />

      {/* People and groups the viewer might follow. Reached from the
    card on the home page. */}
      <Route
        path="/recommendations"
        element={
          <AuthenticatedRoute>
            <RecommendationsPage />
          </AuthenticatedRoute>
  }
      />
      {/* What the page was called first. The tab asked for goes
    with it. */}
      <Route path="/suggestions" element={<SuggestionsMoved />} />

      {/* What the viewer saved. Reached from the left menu. */}
      <Route
        path="/saved"
        element={
          <AuthenticatedRoute>
            <SavedPage />
          </AuthenticatedRoute>
  }
      />
      <Route
        path="/notifications"
        element={
          <AuthenticatedRoute>
            <Notifications />
          </AuthenticatedRoute>
  }
      />
      {/* Messages (roadmap row 123): the chats, the requests, one chat,
          an invite link, and a chat's steps to become a group. */}
      <Route path="/messages" element={<AuthenticatedRoute><Messages /></AuthenticatedRoute>} />
      <Route path="/messages/requests" element={<AuthenticatedRoute><Messages requests /></AuthenticatedRoute>} />
      <Route path="/messages/new" element={<AuthenticatedRoute><Messages draft /></AuthenticatedRoute>} />
      <Route path="/messages/invites/:code" element={<AuthenticatedRoute><MessagesInvite /></AuthenticatedRoute>} />
      <Route path="/messages/:id/group" element={<AuthenticatedRoute><MessagesGroup /></AuthenticatedRoute>} />
      <Route path="/messages/:id" element={<AuthenticatedRoute><Messages /></AuthenticatedRoute>} />
      {/* The administration area. One page, with the tab in the address
    so an email can link to the tab it is about. Which tabs appear,
    and whether the page opens at all, is decided by who is looking:
    see containers/admin/tabs. AuthenticatedRoute only establishes
    that somebody is signed in. */}
      <Route
        path="/admin"
        element={
          <AuthenticatedRoute>
            <Admin />
          </AuthenticatedRoute>
  }
      />
      <Route
        path="/admin/:tab"
        element={
          <AuthenticatedRoute>
            <Admin />
          </AuthenticatedRoute>
  }
      />
      {/* One thing inside a tab: a reported case, /admin/reports/12. */}
      <Route
        path="/admin/:tab/:id"
        element={
          <AuthenticatedRoute>
            <Admin />
          </AuthenticatedRoute>
  }
      />

      {/* Site settings: super administrators only, and a page of its own
    for that reason. The administration area is what every
    administrator shares. The page checks the permission itself. */}
      <Route
        path="/settings"
        element={
          <AuthenticatedRoute>
            <Settings />
          </AuthenticatedRoute>
  }
      />

      {/* Where the signup queue used to live, kept so bookmarks and
    links in mail already sent still arrive.
    /settings/signup-requests never existed as a page: it is the
    address the signup-request email carried by mistake. */}
      <Route
        path="/settings/signup-requests"
        element={<Navigate to="/admin/signup-requests" replace />}
      />
      <Route
        path="/signup-requests"
        element={<Navigate to="/admin/signup-requests" replace />}
      />

      {/* Still a page of its own for a member who may invite; a tab in
    the administration area for an administrator. */}
      <Route
        path="/invites"
        element={
          <AuthenticatedRoute>
            <InvitesRedirect />
          </AuthenticatedRoute>
  }
      />

      {/*
    Media types. A post has a page; a type does not. There is no list
    of every note or photo on the site: posts are found through feeds,
    search, hashtags and profiles. The bare paths used to be such
    lists, so they send an old bookmark home instead of to Not Found.
  */}
      <Route path="/articles" element={<Navigate to="/" replace />} />
      <Route path="/articles/:id" element={<ArticlesRead />} />

      <Route path="/notes" element={<Navigate to="/" replace />} />
      <Route path="/notes/:id" element={<NotesRead />} />

      <Route path="/photos" element={<Navigate to="/" replace />} />
      <Route path="/photos/:id" element={<PhotosRead />} />

      <Route path="/videos" element={<Navigate to="/" replace />} />
      <Route path="/videos/:id" element={<VideosRead />} />

      <Route path="/audio" element={<Navigate to="/" replace />} />
      <Route path="/audio/:id" element={<AudioRead />} />

      <Route path="/topics" element={<Navigate to="/" replace />} />
      <Route path="/topics/:id" element={<TopicsRead />} />

      <Route path="/collections" element={<Navigate to="/" replace />} />
      <Route path="/collections/:id" element={<CollectionsRead />} />
      <Route path="/timelines" element={<Navigate to="/" replace />} />
      <Route path="/timelines/:id" element={<TimelinesRead />} />

      <Route path="/hashtags" element={<Hashtags />} />
      <Route path="/hashtags/:alias" element={<HashtagsRead />} />
      {/* What other servers are given for a hashtag's page, the address
    Mastodon has one at. See HashtagMoved. */}
      <Route path="/tags/:alias" element={<HashtagMoved />} />

      <Route path="/locations" element={<Locations />} />
      <Route path="/locations/:id" element={<LocationsRead />} />

      {/* Legal documents. Public — people read the terms before they have an
    account, which is why the signup form links to them.

    The two /pages URLs redirect because every document anybody has
    accepted so far was linked from there, and a link in a sent email
    cannot be updated after the fact. */}
      {/* Where somebody behind on either legal document is sent. Signed-in
    only — there is nobody to record an acceptance for otherwise. */}
      <Route
        path="/agreements"
        element={
          <AuthenticatedRoute>
            <AgreementsPage />
          </AuthenticatedRoute>
  }
      />
      {/* The site's rules (roadmap row 102): where somebody behind on them
    is sent, after the agreements, to tick each; for anybody else, the
    rules to read. */}
      <Route path="/rules" element={<RulesPage />} />
      {/* Where somebody with an incomplete profile is sent, once. */}
      <Route
        path="/onboarding"
        element={
          <AuthenticatedRoute>
            <OnboardingPage />
          </AuthenticatedRoute>
  }
      />
      <Route path="/legal" element={<Navigate to="/legal/tos" replace />} />
      <Route path="/legal/:tab" element={<LegalPage />} />
      <Route path="/pages/tos" element={<Navigate to="/legal/tos" replace />} />
      <Route path="/pages/privacy" element={<Navigate to="/legal/privacy" replace />} />
      <Route path="/pages/:alias" element={<StaticPage />} />

      {/* A profile of any kind at its alias: /@ana, /@ana/photos.
        Anything else of one word is not found there. */}
      <Route path="/:handle/*" element={<ActorByHandle />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </>
  );
};

// The page an address leads to, its code fetched now: at start-up, while
// the language, the session and NodeInfo are still coming, not once the
// gate has let the page in (src/index.jsx). A visitor's routes: somebody
// signed in has the same pages but the home feed at /, which is in the
// first script.
const preloadIn = (element) => {
  if (!React.isValidElement(element)) {
    return;
  }
  if (element.type && element.type.preload) {
    element.type.preload();
    return;
  }
  React.Children.forEach(element.props.children, preloadIn);
};

export const preloadPage = (pathname) => {
  const routes = createRoutesFromChildren(pageRoutes(false));
  (matchRoutes(routes, pathname) || []).forEach((match) => {
    preloadIn(match.route.element);
  });
};

const AppRoutes = () => {
  const isAuthenticated = useSelector((state) => {
    return state.session.isAuthenticated;
  });
  const location = useLocation();

  // Analytics is off unless the build configures it; see utils/analytics.js.
  // start runs once, and hands back the function that records a page view.
  const pageview = useRef(null);
  if (pageview.current === null) {
    pageview.current = analytics.start();
  }

  // A post opened over a list (PostDialog): the list is what the routes go on
  // showing, and it keeps its place while the post is open, and after.
  const background = location.state && location.state.background;
  const lastBackground = useRef(null);
  const lastPage = useRef(null);

  useEffect(() => {
    pageview.current(location.pathname + location.search);

    const returned = lastBackground.current &&
      lastBackground.current.pathname === location.pathname &&
      lastBackground.current.search === location.search;
    lastBackground.current = background || null;

    // A tab has its own address, and moves nothing: the list that opens is
    // in the same place on the page.
    const stays = location.state && location.state.keepPlace;

    // The same page still, with the light box opened, stepped or closed
    // over it, or Back from its step in the history: the list stays where
    // the reader left it.
    const page = pageOf(location.pathname, location.search);
    const samePage = lastPage.current === page;
    lastPage.current = page;

    if (!background && !returned && !stays && !samePage) {
      window.scrollTo(0, 0);
    }
  }, [location]);

  // The search page's code, fetched once the first page is drawn and the
  // browser is idle. A page's code is otherwise fetched when it is first
  // opened, and a move to another page is a transition, so the page before
  // stays as it is meanwhile, with no sign of waiting: on the first search
  // this was a moment of nothing before the results (the user, 2026-12-23).
  useEffect(() => {
    const whenIdle = window.requestIdleCallback ||
      ((then) => { return window.setTimeout(then, 2000); });
    whenIdle(() => { SearchPage.preload(); });
  }, []);

  // Above the gates, so that it is already on the page when they let the
  // page in: React then keeps the gate's progress showing until the
  // page's code has come, where a boundary new at that moment showed its
  // fallback and held the page back behind it (MembersOnlyGate.jsx).
  return (
    <Suspense fallback={<Progress />}>
      <MembersOnlyGate>
        <AgreementsGate>
          <OnboardingGate>
            {/* The one share dialog, opened from any share button. */}
            <ShareDialog />
            <Routes location={background || location}>
              {pageRoutes(isAuthenticated)}
            </Routes>
            {background &&
            <Routes>
              <Route path="/articles/:id" element={<PostDialog><ArticlesRead /></PostDialog>} />
              <Route path="/notes/:id" element={<PostDialog><NotesRead /></PostDialog>} />
              <Route path="/photos/:id" element={<PostDialog><PhotosRead /></PostDialog>} />
              <Route path="/videos/:id" element={<PostDialog><VideosRead /></PostDialog>} />
              <Route path="/audio/:id" element={<PostDialog><AudioRead /></PostDialog>} />
              <Route path="/topics/:id" element={<PostDialog><TopicsRead /></PostDialog>} />
              <Route path="/collections/:id" element={<PostDialog><CollectionsRead /></PostDialog>} />
              <Route path="/timelines/:id" element={<PostDialog><TimelinesRead /></PostDialog>} />
            </Routes>}
          </OnboardingGate>
        </AgreementsGate>
      </MembersOnlyGate>
    </Suspense>
  );
};

export default AppRoutes;
