import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import PeopleIcon from '@mui/icons-material/PeopleOutlined';
import PostsIcon from '@mui/icons-material/ForumOutlined';
import FediverseIcon from '@mui/icons-material/Hub';

import BlueskyIcon from '../../../components/BlueskyIcon';
import api from '../../../api';
import i18n from '../../../languages';

// One fact about the site, under the buttons: a small icon and
// a few words, in the colour of what explains.
const Fact = ({ Icon, children }) => {
  return (
    <Box
      component="li"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        color: 'text.secondary',
        whiteSpace: 'nowrap',
      }}
    >
      <Icon sx={{ fontSize: 18 }} />
      <Typography variant="body2" component="span">
        {children}
      </Typography>
    </Box>
  );
};

Fact.propTypes = {
  Icon: PropTypes.elementType.isRequired,
  children: PropTypes.node.isRequired,
};

// The top of the page somebody sees before they sign in: what this site is
// called, what it says of itself, and the two ways in. Nothing behind it:
// the page's own background, and room. Laid out as the server's link card
// is (web-shell's cards): the logo on the left, the name and the
// description beside it, and under all three the buttons, as wide as them,
// and the facts. The page puts it on a faint band across its whole width
// (home/index.jsx). On a mobile the logo is small, beside the name, and the
// rest is under both.
//
// All of it is the installation's own, from NodeInfo: its logo, name and
// description as its operator set them, how many people are on it, and
// whether a profile can be made at all. The build's name and description
// stand in until that answer has arrived, or where it never does.
const HomeHero = ({
  logo = '',
  name,
  description,
  people = 0,
  posts = 0,
  federated = false,
  onBluesky = false,
  canJoin = false,
}) => {
  const format = (n) => {
    return n.toLocaleString(i18n.language);
  };

  const hasFacts = people > 0 || posts > 0 || federated || onBluesky;

  // The logo's column, where there is a logo: beside the name on a mobile,
  // beside the name and the description from a tablet up.
  const areas = logo ?
    {
      xs: '"logo name" "description description" "actions actions" "facts facts"',
      sm: '"logo name" "logo description" "actions actions" "facts facts"',
    } :
    '"name" "description" "actions" "facts"';
  const columns = logo ? { xs: '64px 1fr', sm: '128px 1fr' } : '1fr';

  return (
    <Box
      component="section"
      sx={{
        display: 'grid',
        gridTemplateAreas: areas,
        gridTemplateColumns: columns,
        columnGap: { xs: 2, sm: 5 },
        alignItems: 'center',
        // As wide as the logo, the name and the description need, up to
        // 720 pixels: a longer description wraps, and the buttons stay
        // within reach.
        width: { sm: 'fit-content' },
        maxWidth: { xs: '100%', sm: 720 },
      }}
    >
      {logo &&
        <Box
          component="img"
          src={logo}
          alt=""
          sx={{
            gridArea: 'logo',
            display: 'block',
            width: { xs: 64, sm: 128 },
            height: { xs: 64, sm: 128 },
          }}
        />}
      <Typography
        variant="h1"
        sx={{
          gridArea: 'name',
          alignSelf: { sm: logo ? 'end' : 'center' },
          fontSize: { xs: 40, md: 56 },
          fontWeight: 500,
          letterSpacing: '-0.02em',
          lineHeight: 1.1,
          overflowWrap: 'anywhere',
        }}
      >
        {name}
      </Typography>
      {description &&
        <Typography
          variant="body1"
          color="textSecondary"
          component="p"
          sx={{
            gridArea: 'description',
            alignSelf: 'start',
            fontSize: { xs: 18, md: 20 },
            lineHeight: 1.5,
            mt: 2,
          }}
        >
          {description}
        </Typography>}

      {/* Side by side, and as wide as each other. */}
      <Stack
        direction="row"
        spacing={2}
        sx={{
          gridArea: 'actions', mt: 5,
        }}
      >
        <Button
          variant="contained"
          size="large"
          fullWidth
          disableElevation
          sx={{ whiteSpace: 'nowrap' }}
          onClick={() => {
            return api.session.login();
          }}
        >
          {i18n.t('home:guest.signIn')}
        </Button>
        {canJoin &&
          <Button
            variant="outlined"
            size="large"
            fullWidth
            sx={{ whiteSpace: 'nowrap' }}
            onClick={() => {
              return api.session.signup();
            }}
          >
            {i18n.t('home:guest.join')}
          </Button>}
      </Stack>

      {hasFacts &&
        <Box
          component="ul"
          sx={{
            gridArea: 'facts',
            listStyle: 'none',
            p: 0,
            m: 0,
            mt: 4,
            display: 'grid',
            gridTemplateColumns: { xs: 'max-content', sm: 'repeat(2, max-content)' },
            justifyContent: 'start',
            columnGap: 5,
            rowGap: 1,
          }}
        >
          {people > 0 &&
            <Fact Icon={PeopleIcon}>
              {i18n.t('home:guest.people', { count: people, formatted: format(people) })}
            </Fact>}
          {posts > 0 &&
            <Fact Icon={PostsIcon}>
              {i18n.t('home:guest.posts', { count: posts, formatted: format(posts) })}
            </Fact>}
          {federated &&
            <Fact Icon={FediverseIcon}>
              {i18n.t('home:guest.federated')}
            </Fact>}
          {onBluesky &&
            <Fact Icon={BlueskyIcon}>
              {i18n.t('home:guest.bluesky')}
            </Fact>}
        </Box>}
    </Box>
  );
};

HomeHero.propTypes = {
  // The site's logo, from the server or the active theme (utils/siteLogo).
  logo: PropTypes.string,
  name: PropTypes.string.isRequired,
  description: PropTypes.string,
  people: PropTypes.number,
  posts: PropTypes.number,
  // Whether people here can be followed from other servers.
  federated: PropTypes.bool,
  onBluesky: PropTypes.bool,
  // Whether somebody may make a profile without being invited.
  canJoin: PropTypes.bool,
};

export default HomeHero;
