import React from 'react';

import Tooltip from '@mui/material/Tooltip';
import VerifiedIcon from '@mui/icons-material/Verified';

import ActorType from '../proptypes/Actor';
import i18n from '../languages';

// The mark beside a verified profile's name (anahita-services roadmap row
// 63): the profile proved it holds a domain, which its tooltip and
// accessible name say. Nothing for a profile that has not.
const VerifiedMark = ({ actor }) => {
  if (!actor || !actor.verified || !actor.verifiedDomain) {
    return null;
  }
  const label = i18n.t('actor:domain.mark', { domain: actor.verifiedDomain });
  return (
    <Tooltip title={label}>
      <VerifiedIcon
        color="primary"
        titleAccess={label}
        sx={{
          fontSize: '0.9em', ml: 1, verticalAlign: '-0.1em', flexShrink: 0,
        }}
      />
    </Tooltip>
  );
};

VerifiedMark.propTypes = {
  actor: ActorType,
};

export default VerifiedMark;
