import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import FediverseIcon from '@mui/icons-material/Hub';

import BlueskyIcon from '../../components/BlueskyIcon';
import messages from '../../utils/messages';
import i18n from '../../languages';

// Where a chat reaches beyond this server, beside its title: the
// fediverse's mark with people on other ActivityPub servers, Bluesky's
// with people on Bluesky, both, or nothing for a chat that stays here
// (anahita-services docs/messages.md, "The fediverse").
const NetworkMarks = ({ chat }) => {
  const { fediverse, bluesky } = messages.networksOf(chat);
  if (!fediverse && !bluesky) {
    return null;
  }
  const marks = [];
  if (fediverse) {
    marks.push({ key: 'fediverse', Icon: FediverseIcon, label: i18n.t('messages:networks.fediverse') });
  }
  if (bluesky) {
    marks.push({ key: 'bluesky', Icon: BlueskyIcon, label: i18n.t('messages:networks.bluesky') });
  }
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex', alignItems: 'center', gap: 0.5, flexShrink: 0,
      }}
    >
      {marks.map(({ key, Icon, label }) => {
        return (
          <Tooltip key={key} title={label}>
            <Icon role="img" aria-label={label} aria-hidden={false} color="action" sx={{ fontSize: 16 }} />
          </Tooltip>
        );
      })}
    </Box>
  );
};

NetworkMarks.propTypes = {
  chat: PropTypes.object.isRequired,
};

export default NetworkMarks;
