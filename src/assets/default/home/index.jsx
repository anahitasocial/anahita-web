import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { alpha } from '@mui/material/styles';

import ChevronRightIcon from '@mui/icons-material/ChevronRight';

import FollowIcon from '@mui/icons-material/Diversity3Outlined';
import FeedsIcon from '@mui/icons-material/TuneOutlined';
import YoursIcon from '@mui/icons-material/LockPersonOutlined';
import NetworksIcon from '@mui/icons-material/Hub';
import ExploreIcon from '@mui/icons-material/TravelExplore';
import AboutIcon from '@mui/icons-material/InfoOutlined';
import SupportIcon from '@mui/icons-material/ContactSupportOutlined';
import TermsIcon from '@mui/icons-material/MenuBookOutlined';
import PrivacyIcon from '@mui/icons-material/PrivacyTipOutlined';

import BlueskyIcon from '../../../components/BlueskyIcon';
import HeaderMeta from '../../../components/HeaderMeta';
import i18n from '../../../languages';
import siteLogo from '../../../utils/siteLogo';
import rounder from '../../../utils/corners';
import Hero from './Hero';
import Numbers, { numberLines } from './Numbers';
import Welcome from './Welcome';

// What there is to do here, said in three cards. Each is true of any
// installation, whatever it is for.
const REASONS = [
  { key: 'follow', Icon: FollowIcon },
  { key: 'feeds', Icon: FeedsIcon },
  { key: 'yours', Icon: YoursIcon },
];

// The other networks an installation can take part in, as it names them
// in NodeInfo, and which words say so: one, the other, or both.
const networksKey = (networks) => {
  const mastodon = networks.includes('activitypub');
  const bluesky = networks.includes('atproto');

  if (mastodon && bluesky) {
    return 'both';
  }
  if (mastodon) {
    return 'activitypub';
  }
  return bluesky ? 'atproto' : '';
};

// What somebody who is not signed in may look at (the user, 2026-11-30):
// Explore, which holds the people, groups, channels, hashtags and
// locations, and About this server, a half each; then Support, Terms and
// Privacy, a third each. One under another on a mobile.
const PLACES = [
  {
    key: 'explore', to: '/explore', Icon: ExploreIcon, md: 6,
  },
  {
    key: 'about', to: '/about', Icon: AboutIcon, md: 6,
  },
  {
    key: 'support', to: '/support', Icon: SupportIcon, md: 4,
  },
  {
    key: 'terms', to: '/legal/tos', Icon: TermsIcon, md: 4,
  },
  {
    key: 'privacy', to: '/legal/privacy', Icon: PrivacyIcon, md: 4,
  },
];

// Anahita's own parts of the home page: what can be done here, the server
// in numbers, and what may be looked at without a profile. `ruled` is a
// hairline over them, which a theme's own words, under one of their own,
// have no need of.
const AnahitasOwn = ({ reasons, ruled, stats = null }) => {
  return (
    <>
      {/* What can be done here: side by side under a hairline, each a small
      icon, a title and a line, with no card around it. */}
      <Grid
        container
        component="section"
        columnSpacing={4}
        rowSpacing={5}
        sx={{
          mt: { xs: 8, md: 12 },
          ...(ruled && {
            pt: { xs: 5, md: 6 },
            borderTop: 1,
            borderColor: 'divider',
          }),
        }}
      >
        {reasons.map(({ key, Icon, icons = [Icon] }) => {
          return (
            <Grid
              key={key}
              size={{ xs: 12, sm: 6, md: 12 / reasons.length }}
            >
              <Stack direction="row" spacing={1} sx={{ color: 'primary.main', mb: 2 }}>
                {icons.map((Each, index) => {
                  // eslint-disable-next-line react/no-array-index-key
                  return <Each key={index} />;
                })}
              </Stack>
              <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 500 }}>
                {i18n.t(`home:guest.reasons.${key}.title`)}
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                {i18n.t(`home:guest.reasons.${key}.body`)}
              </Typography>
            </Grid>
          );
        })}
      </Grid>

      <Numbers stats={stats} />

      {/* What may be looked at without a profile: quiet tiles, each where
      it leads and a chevron. */}
      <Box component="section" sx={{ mt: { xs: 8, md: 12 } }}>
        <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
          {i18n.t('home:guest.lookAround')}
        </Typography>
        <Grid container spacing={2}>
          {PLACES.map(({
            key, to, Icon, md,
          }) => {
            return (
              <Grid key={key} size={{ xs: 12, md }}>
                <ButtonBase
                  component={RouterLink}
                  to={to}
                  sx={{
                    width: '100%',
                    justifyContent: 'flex-start',
                    gap: 2,
                    px: 2,
                    py: 2,
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: rounder(3),
                    color: 'text.primary',
                    transition: 'border-color 150ms',
                    '&:hover': { borderColor: 'text.secondary' },
                    '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
                  }}
                >
                  <Icon sx={{ color: 'text.secondary' }} />
                  <Typography variant="body1" component="span" noWrap sx={{ flexGrow: 1, textAlign: 'left' }}>
                    {i18n.t(`home:guest.places.${key}`)}
                  </Typography>
                  <ChevronRightIcon sx={{ color: 'text.secondary' }} />
                </ButtonBase>
              </Grid>
            );
          })}
        </Grid>
      </Box>
    </>
  );
};

AnahitasOwn.propTypes = {
  reasons: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired,
  })).isRequired,
  ruled: PropTypes.bool.isRequired,
  // NodeInfo's metadata.stats (roadmap row 233).
  stats: PropTypes.object,
};

// The home page of somebody who is not signed in: calm, with room around
// each part, in one column that is never wider than it is read.
//
// It is about this installation and not about Anahita: its name, what its
// operator says it is, how many are on it, and the ways in. Then what can
// be done on it, and what may be looked at without a profile. That it runs
// on Anahita is one line at the foot.
//
// A theme with a home page of its own in Markdown (`pages/home.md`) has it
// here, between the ways in and those parts: a site
// says what it is for in its own words, and keeps the rest.
//
// A members-only installation never draws this: routes/MembersOnlyGate
// answers for every page there.
const Home = ({
  nodeInfo = null,
  themeLogo = null,
  homeMarkdown = null,
}) => {
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  const [ownPage, setOwnPage] = useState('');

  useEffect(() => {
    if (!homeMarkdown) {
      return undefined;
    }
    let current = true;
    fetch(homeMarkdown).then((response) => {
      return response.text();
    }).then((text) => {
      if (current) {
        setOwnPage(text);
      }
    }).catch(() => {
      // Anahita's own parts stay in its place.
    });
    return () => {
      current = false;
    };
  }, [homeMarkdown]);

  const {
    usage = {},
    metadata = {},
    protocols = [],
    openRegistrations = false,
  } = nodeInfo || {};

  const name = metadata.nodeName || process.env.REACT_APP_NAME || '';
  const description = metadata.nodeDescription || process.env.REACT_APP_DESCRIPTION || '';

  // What the installation says it is part of. An older server says only
  // `protocols`.
  const networks = Array.isArray(metadata.networks) ? metadata.networks : (protocols || []);
  const partOf = networksKey(networks);

  // The server in numbers, a section of its own (roadmap row 233). Where it
  // is, the top says only the networks, so that no count is said twice;
  // where the server said none, the top keeps its people and posts.
  const counted = numberLines(metadata.stats).length > 0;

  // A fourth card, on an installation that is part of other networks:
  // which, by the names people know them by, and by what they speak.
  // The hub stands for the fediverse, and the butterfly for Bluesky: one,
  // the other, or both side by side.
  const networkIcons = [
    networks.includes('activitypub') && NetworksIcon,
    networks.includes('atproto') && BlueskyIcon,
  ].filter(Boolean);
  const reasons = partOf ?
    [...REASONS, { key: `networks.${partOf}`, icons: networkIcons }] :
    REASONS;

  // The page's column, the band's content and everything under it.
  const column = {
    maxWidth: 960,
    mx: 'auto',
    px: { xs: 2, md: 3 },
  };

  return (
    <>
      <HeaderMeta />
      {/* The top of the page on a band across its whole width: a light
          tint of the theme's main colour under the top bar, fading into
          the page's own background, as anahita.io's hero is. The tint is
          drawn wider than the page, both ways, and the page's main area
          (containers/App.jsx) clips it at its own edges, so that it meets
          the menu and the window's edge at any width. It goes on up under
          the top bar, in its first colour, so that pulling the page down
          shows the band and not what is under it. */}
      <Box
        sx={(theme) => {
          const tint = theme.palette.primary.main;
          const top = alpha(tint, theme.palette.mode === 'dark' ? 0.2 : 0.18);
          const layer = {
            content: '""',
            position: 'absolute',
            left: '-100vw',
            right: '-100vw',
            zIndex: -1,
          };
          return {
            position: 'relative',
            isolation: 'isolate',
            py: { xs: 6, md: 10 },
            '&::before': {
              ...layer,
              top: 0,
              bottom: 0,
              background: `linear-gradient(to bottom, ${top}, ${alpha(tint, 0.06)} 60%, transparent)`,
            },
            '&::after': {
              ...layer,
              bottom: '100%',
              height: 64,
              background: top,
            },
          };
        }}
      >
        <Box sx={column}>
          <Hero
            logo={siteLogo(nodeInfo, themeLogo, prefersDarkMode)}
            name={name}
            description={description}
            people={counted ? 0 : Number((usage.users || {}).total) || 0}
            posts={counted ? 0 : Number(usage.localPosts) || 0}
            federated={networks.includes('activitypub')}
            onBluesky={networks.includes('atproto')}
            canJoin={Boolean(openRegistrations)}
          />
        </Box>
      </Box>

      <Box sx={{ ...column, pb: 4 }}>
        {ownPage && <Welcome markdown={ownPage} />}

        <AnahitasOwn reasons={reasons} ruled={!ownPage} stats={metadata.stats || null} />

        <Typography
          variant="body2"
          color="textSecondary"
          align="center"
          sx={{ mt: { xs: 8, md: 12 } }}
        >
          {i18n.t('home:guest.runsOn')}
          {' '}
          <Link href="https://www.anahita.io" target="_blank" rel="noopener" underline="hover">
            Anahita
          </Link>
          {i18n.t('home:guest.runsOnAfter')}
        </Typography>
      </Box>
    </>
  );
};

Home.propTypes = {
  // The installation's own account of itself. Empty until it has answered.
  nodeInfo: PropTypes.object,
  // The active theme's logo, { color, white }, and its own home page in
  // Markdown, if it has one (containers/home).
  themeLogo: PropTypes.shape({
    color: PropTypes.string,
    white: PropTypes.string,
  }),
  homeMarkdown: PropTypes.string,
};

const mapStateToProps = (state) => {
  return {
    nodeInfo: state.app.nodeInfo,
  };
};

export default connect(
  mapStateToProps,
)(Home);
