import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

import PeopleIcon from '@mui/icons-material/PeopleOutlined';
import GroupsIcon from '@mui/icons-material/Diversity3Outlined';
import EventsIcon from '@mui/icons-material/EventOutlined';
import ActiveIcon from '@mui/icons-material/BoltOutlined';
import KeptIcon from '@mui/icons-material/Inventory2Outlined';

import i18n from '../../../languages';

// A count from NodeInfo's metadata.stats, a number or nothing.
const count = (value) => {
  return Number(value) || 0;
};

// The five lines (roadmap row 233; the user, 2026-12-20), each here and on
// other servers, from metadata.stats: people, of the fediverse and Bluesky
// together; groups; events coming up; people active this month; and
// everything kept.
export const numberLines = (stats) => {
  if (!stats || typeof stats !== 'object') {
    return [];
  }
  const {
    people = {}, groups = {}, eventsComingUp = {}, activeMonth = {},
  } = stats;
  return [
    {
      key: 'people',
      Icon: PeopleIcon,
      here: count(people.local),
      elsewhere: count(people.fediverse) + count(people.bluesky),
    },
    {
      key: 'groups', Icon: GroupsIcon, here: count(groups.local), elsewhere: count(groups.fediverse),
    },
    {
      key: 'events',
      Icon: EventsIcon,
      here: count(eventsComingUp.local),
      elsewhere: count(eventsComingUp.fediverse),
    },
    {
      key: 'active', Icon: ActiveIcon, here: count(activeMonth.local), elsewhere: count(activeMonth.elsewhere),
    },
    {
      key: 'kept', Icon: KeptIcon, here: count(stats.nodes), elsewhere: 0,
    },
  ].filter(({ here, elsewhere }) => {
    // A line with nothing in it says nothing.
    return here > 0 || elsewhere > 0;
  });
};

// What one line says: "68 people here, 1,240 on other servers"; the count
// elsewhere left out when it is nought.
export const numberLine = ({ key, here, elsewhere }) => {
  const format = (n) => {
    return n.toLocaleString(i18n.language);
  };
  const local = i18n.t(`home:guest.numbers.${key}`, { count: here, formatted: format(here) });
  if (elsewhere === 0) {
    return local;
  }
  return i18n.t('home:guest.numbers.pair', {
    here: local,
    elsewhere: i18n.t('home:guest.numbers.elsewhere', { count: elsewhere, formatted: format(elsewhere) }),
  });
};

// This server in numbers: a quiet section of the guest Home, after what
// can be done here, for a server with few people of its own may be busy
// with many elsewhere. Nothing at all where the server said no numbers: a
// members-only server, an older one, or one that has not counted yet.
const Numbers = ({ stats = null }) => {
  const lines = numberLines(stats);
  if (lines.length === 0) {
    return null;
  }
  return (
    <Box component="section" sx={{ mt: { xs: 8, md: 12 } }}>
      <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
        {i18n.t('home:guest.numbers.title')}
      </Typography>
      <Grid container component="ul" columnSpacing={4} rowSpacing={2} sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {lines.map((line) => {
          const { key, Icon } = line;
          return (
            <Grid
              key={key}
              component="li"
              size={{ xs: 12, md: 6 }}
              sx={{ display: 'flex', alignItems: 'center', gap: 2 }}
            >
              <Icon sx={{ color: 'text.secondary' }} />
              <Typography variant="body1" component="span">
                {numberLine(line)}
              </Typography>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

Numbers.propTypes = {
  // NodeInfo's metadata.stats.
  stats: PropTypes.object,
};

export default Numbers;
