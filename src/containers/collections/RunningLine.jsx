import React, { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';

import StopIcon from '@mui/icons-material/Stop';

import i18n from '../../languages';
import { RecordingClock } from './Recorder';
import { useRunning } from './RunningRecordings';

// A recorded timeline's card in a list, while it records (roadmap row
// 220): its clock, the red record icon and the time passed or, tapped, left, and
// Stop beside it. Record again is on its page. Nothing for one that does
// not record, nor for anybody who may not change it.
const RunningLine = ({ medium }) => {
  const run = useRunning(medium.id);
  const [waiting, setWaiting] = useState(false);
  if (!run) {
    return null;
  }
  const label = i18n.t('timelines:recorder.stop');
  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: 1, px: 2, pb: 1,
    }}
    >
      <RecordingClock runFrom={run.runFrom} runUntil={run.runUntil} />
      <Box sx={{ flexGrow: 1 }} />
      <Tooltip title={label}>
        <span>
          <IconButton
            aria-label={label}
            disabled={waiting}
            onClick={() => {
              setWaiting(true);
              run.stop().finally(() => { setWaiting(false); });
            }}
          >
            <StopIcon />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  );
};

RunningLine.propTypes = {
  medium: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }).isRequired,
};

export default RunningLine;
