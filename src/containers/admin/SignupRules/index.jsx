import React, { useState } from 'react';

import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import RuleList from './RuleList';
import i18n from '../../../languages';

const KINDS = ['domains', 'addresses'];

// Who may sign up (roadmap row 190): the administrators' rules, email
// domains and addresses, each refused or sent to approval. The throwaway
// domains shipped with Anahita, and domains that cannot receive mail, are
// refused besides, and are not listed. Two lists in one card, as the
// Federated tab of Server settings has its own.
const SignupRules = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [kind, setKind] = useState(KINDS[0]);

  return (
    <Card>
      <Tabs
        value={kind}
        onChange={(event, value) => {
          setKind(value);
        }}
        variant={isMobile ? 'scrollable' : 'fullWidth'}
        scrollButtons="auto"
        allowScrollButtonsMobile
        aria-label={i18n.t('signupRules:mTitle')}
      >
        {KINDS.map((value) => {
          return (
            <Tab
              key={value}
              value={value}
              label={i18n.t(`signupRules:${value}.tab`)}
            />
          );
        })}
      </Tabs>
      <Divider />
      <RuleList key={kind} kind={kind} />
    </Card>
  );
};

export default SignupRules;
