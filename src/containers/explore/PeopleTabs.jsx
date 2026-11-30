import React, { useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

import ActorsBrowse from '../actors/Browse';
import api from '../../api';
import i18n from '../../languages';
import explore from '../../utils/explore';

const Browse = ActorsBrowse('people');

const LOCAL = 'local';
const REMOTE = 'remote';

// People who chose to be discovered (roadmap row 185): Local, with an
// account on this site, and Remote, profiles from the fediverse this site
// has met, each labelled with its server; Remote only when there is
// somebody in it (the user named them so, 2026-11-29). On Explore and on the People page alike.
const PeopleTabs = () => {
  const [from, setFrom] = useState(LOCAL);
  const [hasRemote, setHasRemote] = useState(false);

  useEffect(() => {
    let gone = false;
    api.people.browse({ from: REMOTE, start: 0, limit: 1 }).then((response) => {
      if (!gone) {
        setHasRemote(explore.hasAny(response));
      }
    }).catch(() => {});
    return () => { gone = true; };
  }, []);

  return (
    <>
      {/* A line under them, as under Recommendations' tabs, not a bar of
          their own (the user, 2026-11-29); 16 pixels under it. */}
      {hasRemote &&
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs
            value={from}
            onChange={(event, value) => { setFrom(value); }}
            variant="fullWidth"
            aria-label={i18n.t('explore:tabs.people')}
          >
            {/* Each half the width, on a desktop too: MUI stops a tab at
                360 pixels. What each holds is said in the tab, under its
                name (the user, 2026-11-29). */}
            {[LOCAL, REMOTE].map((each) => {
              return (
                <Tab
                  key={each}
                  value={each}
                  sx={{ maxWidth: 'none' }}
                  label={
                    <Box component="span" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span>{i18n.t(`explore:people.${each}`)}</span>
                      <Typography
                        component="span"
                        variant="caption"
                        color="textSecondary"
                        noWrap
                        sx={{ textTransform: 'none', maxWidth: '100%' }}
                      >
                        {i18n.t(`explore:people.${each}Help`)}
                      </Typography>
                    </Box>
                  }
                />
              );
            })}
          </Tabs>
        </Box>}
      <Browse queryFilters={{ from }} />
    </>
  );
};

export default PeopleTabs;
