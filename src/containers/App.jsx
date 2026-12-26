import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';
import { makeStyles } from 'tss-react/mui';
import CssBaseline from '@mui/material/CssBaseline';
import { connect, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';

import AppBar from '@mui/material/AppBar';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import MenuIcon from '@mui/icons-material/Menu';
import BackIcon from '@mui/icons-material/ArrowBack';
import SearchIcon from '@mui/icons-material/Search';
import useMediaQuery from '@mui/material/useMediaQuery';
import Toolbar from '@mui/material/Toolbar';

import IconButton from '@mui/material/IconButton';
import SearchBox from '../components/SearchBox';
import recentSearches from '../utils/recentSearches';

import Viewer from '../components/AuthViewer';
import ViewerType from '../proptypes/Viewer';
import NodeInfoType from '../proptypes/NodeInfo';
import assets from '../assets';
import Alerts from './Alerts';
import CookieNotice from '../components/CookieNotice';
import SkipLink from '../components/SkipLink';
import PasskeyOffer from './auth/WebAuthn/PasskeyOffer';
import MenuLogo from '../components/Logo';
import actions from '../actions';
import NotificationButton from './notifications/Button';
import MessagesButton from './messages/Button';
import offers from '../utils/offers';
import ComposeButton from './media/Composer/ComposeButton';
import VideoOnItsWay from './media/Composer/VideoOnItsWay';
import MobileBar, { MOBILE_BAR_HEIGHT } from './MobileBar';
import NowPlaying from '../components/player/NowPlaying';
import adminTabs from './admin/tabs';
import visitor from '../utils/visitor';
import { Admin as ADMIN } from '../constants';
import i18n from '../languages';

const drawerWidth = 240;
const { LeftMenu } = assets.navs;

// The card at the very top of a page: its first child, or its first
// child's first child, down to four levels. `:not(* + *)` is the first
// child, said in a way Emotion does not warn of. A page that stands apart
// from the app bar, with every corner round, marks its top with
// `data-apart` (a post's page; the user, 2026-12-11).
const FIRST = ':not(* + *):not([data-apart])';
const FIRST_CARD = [0, 1, 2, 3, 4].map((depth) => {
  return `&${` > ${FIRST}`.repeat(depth)} > .MuiPaper-root${FIRST}`;
}).join(', ');

// Apply some reset
const useStyles = makeStyles()((theme) => {
  return {
    root: {
      display: 'flex',
    },
    // The top bar in the primary colour (the user, 2026-10-26: better than
    // the page's own colour, with the palettes of the colour picker).
    appBar: {
      [theme.breakpoints.up('lg')]: {
        width: `calc(100% - ${drawerWidth}px)`,
        marginLeft: drawerWidth,
      },
    },
    grow: {
      flex: '1 1 auto',
    },
    menuButton: {
      marginRight: theme.spacing(2),
      [theme.breakpoints.up('lg')]: {
        display: 'none',
      },
    },
    drawer: {
      [theme.breakpoints.up('lg')]: {
        width: drawerWidth,
        flexShrink: 0,
      },
    },
    drawerPaper: {
      width: drawerWidth,
    },
    drawerHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      padding: `0 ${theme.spacing(2)}`,
      ...theme.mixins.toolbar,
    },
    viewer: {
      display: 'flex',
    },
    appBarSpacer: theme.mixins.toolbar,
    content: {
      flexGrow: 1,
      // Neither `auto` nor `clip`: the window scrolls, and a box that
      // scrolls here would hold back whatever sticks to the top of it;
      // clipped, Safari lets it jump on a fast scroll (WebKit bug 280316;
      // the user, 2026-12-24). Nothing is wider than the page.
      minWidth: 0,
      // And room for what plays, at the bottom of the screen, while it
      // shows (roadmap row 226).
      paddingBottom: `calc(${theme.spacing(2)} + var(--now-playing-height, 0px))`,
    },
    // Room for the + button at the bottom right, where it is, so that
    // nothing at the foot of the page is under it.
    contentUnderButton: {
      paddingBottom: `calc(${theme.spacing(12)} + var(--now-playing-height, 0px))`,
    },
    // Room for the bar at the foot of a mobile's screen, and the phone's
    // home bar under it.
    contentAboveBar: {
      paddingBottom: `calc(${MOBILE_BAR_HEIGHT}px + ${theme.spacing(2)} + env(safe-area-inset-bottom) + var(--now-playing-height, 0px))`,
    },
    // The site's logo in the middle of a mobile's top bar.
    centredLogo: {
      position: 'absolute',
      left: '50%',
      transform: 'translateX(-50%)',
    },
    // Below lg the page runs edge to edge; from lg up the Container's own
    // maxWidth and gutters take over.
    // The card a page begins with meets the app bar, and its top corners
    // are square, however round the corners are chosen, so the bar does
    // not cut them (the user, 2026-12-11). The card is the page's first
    // child, or the first child of its first child, a few levels down.
    container: {
      [FIRST_CARD]: {
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
      },
      [theme.breakpoints.down('lg')]: {
        paddingLeft: 0,
        paddingRight: 0,
      },
    },
  };
});

const App = ({
  children,
  isAuthenticated,
  viewer,
  nodeInfo,
  adminCounts,
  isShutOut = false,
  readAdminCounts,
  logout,
}) => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  // On a mobile, the search is a magnifying glass until it is opened, and
  // open on the search page itself.
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const onSearchPage = location.pathname.startsWith('/search');
  const [searchOpen, setSearchOpen] = useState(false);
  const searching = searchOpen || onSearchPage;
  // Gone somewhere from the search: the bar as it was.
  useEffect(() => {
    if (!onSearchPage) {
      setSearchOpen(false);
    }
  }, [location.pathname]);

  // The number on the Administration menu entry. Read once it is known
  // that the viewer has an administration area, then every few minutes
  // and whenever the window comes back into focus, which is when
  // somebody returning to the tab wants it to be right.
  const hasAdminArea = isAuthenticated && adminTabs.canBrowse(viewer);
  // On the home page and a profile the viewer may post to (roadmap row 99).
  const composeTarget = useSelector((state) => { return state.composeTarget; });
  const hasComposeButton = isAuthenticated && Boolean(composeTarget);
  // On a mobile, Home, Messages, +, the bell and the viewer are in a bar at
  // the foot of the screen (roadmap row 166), and the top bar keeps the
  // menu, the logo and the magnifying glass (the user, 2026-12-26). Not
  // for a visitor on a members-only site, who has only the way in.
  const hasBar = mobile && !isShutOut;
  const hasMessages = isAuthenticated && offers.messages(nodeInfo.metadata);

  // For what floats above the bar, such as a snackbar (styles/index.js).
  useEffect(() => {
    const root = document.documentElement.style;
    if (hasBar) {
      root.setProperty('--mobile-bar-height', `${MOBILE_BAR_HEIGHT}px`);
    } else {
      root.removeProperty('--mobile-bar-height');
    }
  }, [hasBar]);

  useEffect(() => {
    if (!hasAdminArea) {
      return undefined;
    }

    readAdminCounts();

    const timer = window.setInterval(readAdminCounts, ADMIN.COUNTS_REFRESH_MS);
    window.addEventListener('focus', readAdminCounts);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', readAdminCounts);
    };
  }, [hasAdminArea]);

  const handleDrawerToggle = () => {
    setOpen(!open);
  };

  const handleLogout = () => {
    // What this person searched for is not left for whoever uses this
    // browser next.
    recentSearches.clear(viewer.id);
    logout()
      .then(() => {
        navigate('/');
      });
  };

  const drawer = () => {
    return (
      <>
        <div className={classes.drawerHeader}>
          <MenuLogo />
        </div>
        <Divider />
        <LeftMenu
          onLogoutClick={handleLogout}
          onCloseMenu={() => { setOpen(false); }}
          viewer={viewer}
          isAuthenticated={isAuthenticated}
          nodeInfo={nodeInfo}
          isShutOut={isShutOut}
          adminWaiting={adminTabs.waitingCount(viewer, adminCounts)}
          classNames={classes}
        />
        <Divider />
      </>
    );
  };

  const container = window !== undefined ? () => {
    return window.document.body;
  } : undefined;

  return (
    <div className={classes.root}>
      <CssBaseline />
      <SkipLink />
      <Alerts />
      <CookieNotice />
      <PasskeyOffer />
      <AppBar position="fixed" className={classes.appBar}>
        <Toolbar>
          {mobile && searching ?
            <IconButton
              color="inherit"
              aria-label={i18n.t('actions:back')}
              edge="start"
              onClick={() => {
                setSearchOpen(false);
                if (onSearchPage) {
                  navigate(-1);
                }
              }}
              className={classes.menuButton}
              size="large"
            >
              <BackIcon />
            </IconButton> :
            <IconButton
              color="inherit"
              aria-label={i18n.t('commons:openMenu')}
              edge="start"
              onClick={handleDrawerToggle}
              className={classes.menuButton}
              size="large"
            >
              <MenuIcon />
            </IconButton>}
          {/* Nothing to search on a members-only site until signed in:
              the search would only be refused. On a mobile the box is a
              magnifying glass at the bar's right, which turns the bar into
              the box, at its whole width, with a way back (the user,
              2026-11-07, after Facebook); on the search page it stays so,
              for the search to be changed. */}
          {!isShutOut && (!mobile || searching) &&
            <SearchBox autoFocus={mobile && !onSearchPage} />}
          {!(mobile && searching) && <div className={classes.grow} />}
          {hasBar && !searching &&
            <div className={classes.centredLogo}>
              <MenuLogo size={40} />
            </div>}
          {!isShutOut && mobile && !searching &&
            <IconButton
              color="inherit"
              aria-label={i18n.t('search:cTitle')}
              onClick={() => { setSearchOpen(true); }}
            >
              <SearchIcon />
            </IconButton>}
          {/* Messages beside the bell; on a mobile, in the bar at the
              foot, and the magnifying glass at this bar's right (the
              user, 2026-12-26). */}
          {hasMessages && !mobile && <MessagesButton />}
          {!mobile && isAuthenticated && <NotificationButton />}
          {!(mobile && searching) && !hasBar &&
            <Viewer
              viewer={viewer}
              isAuthenticated={isAuthenticated}
            />}
        </Toolbar>
      </AppBar>
      <nav className={classes.drawer}>
        <Drawer
          container={container}
          variant="temporary"
          anchor={theme.direction === 'rtl' ? 'right' : 'left'}
          open={open}
          onClose={handleDrawerToggle}
          classes={{
            paper: classes.drawerPaper,
          }}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{ display: { xs: 'block', lg: 'none' } }}
        >
          {drawer()}
        </Drawer>
        <Drawer
          classes={{
            paper: classes.drawerPaper,
          }}
          variant="permanent"
          open
          sx={{ display: { xs: 'none', lg: 'block' } }}
        >
          {drawer()}
        </Drawer>
      </nav>
      {/* Where the skip link leads (components/SkipLink.jsx): focused by
          it, never by Tab, and with no ring of its own. */}
      <main
        id="content"
        tabIndex={-1}
        style={{ outline: 'none' }}
        className={[
          classes.content,
          hasComposeButton && !hasBar ? classes.contentUnderButton : '',
          hasBar ? classes.contentAboveBar : '',
        ].join(' ')}
      >
        <div className={classes.appBarSpacer} />
        {/*
          `children` must be rendered exactly once. Selecting the layout with
          two `Hidden implementation="css"` branches mounted the entire routed
          page twice — only hiding one copy with CSS — so every page fetched
          its data twice, each copy kept its own tab state, and every
          window-bound InfiniteScroll in the hidden copy went on paginating.
        */}
        <Container maxWidth="lg" className={classes.container}>
          {children}
        </Container>
      </main>
      <NowPlaying aboveBar={hasBar} besideDrawer={drawerWidth} />
      {hasComposeButton && !hasBar && <ComposeButton />}
      {!hasComposeButton && !hasBar && <VideoOnItsWay />}
      {hasBar &&
        <MobileBar
          isAuthenticated={isAuthenticated}
          viewer={viewer}
          hasMessages={hasMessages}
        />}
    </div>
  );
};

App.propTypes = {
  // A visitor on a members-only site: nothing to search or browse.
  isShutOut: PropTypes.bool,
  viewer: ViewerType.isRequired,
  children: PropTypes.node.isRequired,
  isAuthenticated: PropTypes.bool.isRequired,
  logout: PropTypes.func.isRequired,
  readAdminCounts: PropTypes.func.isRequired,
  nodeInfo: NodeInfoType.isRequired,
  adminCounts: PropTypes.objectOf(PropTypes.number).isRequired,
};

const mapStateToProps = (state) => {
  const {
    nodeInfo,
  } = state.app;

  const {
    isAuthenticated,
    viewer,
  } = state.session;

  return {
    nodeInfo,
    isAuthenticated,
    viewer,
    adminCounts: state.admin.counts,
    // A visitor on a members-only site, who can be shown nothing.
    isShutOut: visitor.isShutOut(state),
  };
};

function mapDispatchToProps(dispatch) {
  return {
    readAdminCounts: () => {
      return dispatch(actions.admin.readCounts());
    },
    logout: () => {
      return dispatch(actions.session.deleteItem());
    },
  };
}

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(App);
