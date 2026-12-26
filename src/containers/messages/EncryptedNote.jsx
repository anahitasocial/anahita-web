import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LockIcon from '@mui/icons-material/LockOutlined';

import InfoButton from '../../components/InfoButton';
import i18n from '../../languages';

// At the start of a chat, centred: how its messages are kept, and an (i)
// with exactly who could read them (anahita-services docs/messages.md,
// "Kept encrypted"). With people from other servers in it, a line more:
// their copy is their server's.
const EncryptedNote = ({ elsewhere = false }) => {
  return (
    <Box sx={{
      px: 4, pt: 3, pb: 1, textAlign: 'center',
    }}
    >
      <Typography variant="caption" color="textSecondary" component="p" sx={{ maxWidth: 360, mx: 'auto' }}>
        <LockIcon sx={{ fontSize: 16, verticalAlign: 'text-bottom', mr: 0.5 }} color="action" />
        {i18n.t('messages:chat.encrypted')}
        <Box component="span" sx={{ display: 'inline-flex', verticalAlign: 'middle', my: -1 }}>
          <InfoButton
            title={i18n.t('messages:who.title')}
            label={i18n.t('messages:who.title')}
            points={[
              i18n.t('messages:who.both'),
              i18n.t('messages:who.running'),
              i18n.t('messages:who.admins'),
              i18n.t('messages:who.backups'),
              i18n.t('messages:who.unsealed'),
            ]}
          />
        </Box>
      </Typography>
      {elsewhere &&
        <Typography variant="caption" color="textSecondary" component="p" sx={{ maxWidth: 360, mx: 'auto', mt: 1 }}>
          {i18n.t('messages:chat.elsewhere')}
        </Typography>}
    </Box>
  );
};

EncryptedNote.propTypes = {
  elsewhere: PropTypes.bool,
};

export default EncryptedNote;
