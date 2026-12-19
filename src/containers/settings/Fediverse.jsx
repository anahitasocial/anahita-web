import React, { useState } from 'react';
import { useSelector } from 'react-redux';

import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import FediverseAccounts from './FediverseAccounts';
import FediverseAllowed from './FediverseAllowed';
import FediverseProfiles from './FediverseProfiles';
import FediverseServers from './FediverseServers';
import i18n from '../../languages';
import permissions from '../../permissions';

const SERVERS = 'servers';
const ALLOWED = 'allowed';
const ACCOUNTS = 'accounts';
const PROFILES = 'profiles';

// Server settings' Federated tab: what this server has to do with other
// servers, in four lists. Servers, refused or limited for everybody on
// them, and Allowed servers, the only ones federated with when a switch
// says so (roadmap rows 209 and 210; the user, 2026-12-20), both by super
// administrators; Refused profiles, one by one, by administrators too; and
// Remote profiles, who from other servers is kept here, for administrators
// to see (the user, 2026-11-01; named 2026-12-04). On a mobile the tabs
// scroll, since four side by side would wrap.
const SettingsFediverse = () => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const lists = permissions.settings.canRefuseServers(viewer) ?
    [SERVERS, ALLOWED, ACCOUNTS, PROFILES] :
    [ACCOUNTS, PROFILES];
  const [chosen, setChosen] = useState(lists[0]);
  const list = lists.includes(chosen) ? chosen : lists[0];

  return (
    <Card>
      {lists.length > 1 &&
        <>
          <Tabs
            value={list}
            onChange={(event, value) => {
              setChosen(value);
            }}
            variant={isMobile ? 'scrollable' : 'fullWidth'}
            scrollButtons="auto"
            allowScrollButtonsMobile
            aria-label={i18n.t('settings:fediverse.mTitle')}
          >
            {lists.map((value) => {
              return (
                <Tab
                  key={value}
                  value={value}
                  label={i18n.t(`settings:fediverse.tabs.${value}`)}
                />
              );
            })}
          </Tabs>
          <Divider />
        </>}
      {list === SERVERS && <FediverseServers />}
      {list === ALLOWED && <FediverseAllowed />}
      {list === ACCOUNTS && <FediverseAccounts />}
      {list === PROFILES && <FediverseProfiles />}
    </Card>
  );
};

export default SettingsFediverse;
