import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';

import RecordIcon from '@mui/icons-material/RadioButtonChecked';
import StopIcon from '@mui/icons-material/Stop';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';

const NS = 'timelines';
const MINUTE = 60 * 1000;

// A span of time as a recorder shows it: days and hours, hours and
// minutes, or minutes.
export const span = (ms) => {
  const minutes = Math.max(0, Math.floor(ms / MINUTE));
  const d = Math.floor(minutes / (24 * 60));
  const h = Math.floor((minutes % (24 * 60)) / 60);
  const m = minutes % 60;
  if (d > 0) {
    return i18n.t(`${NS}:recorder.clock.dh`, { d, h });
  }
  if (h > 0) {
    return i18n.t(`${NS}:recorder.clock.hm`, { h, m });
  }
  return i18n.t(`${NS}:recorder.clock.m`, { m });
};

// A recording's clock, the red record icon and the time passed in its run or, a
// tap away, the time left (roadmap row 220): on a recorded timeline's page
// and on its card in a list, while it records. It keeps its own time,
// every 30 seconds.
export const RecordingClock = ({ runFrom, runUntil, sx = {} }) => {
  const [showLeft, setShowLeft] = useState(false);
  const [now, setNow] = useState(() => { return Date.now(); });

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => { setNow(Date.now()); }, 30 * 1000);
    return () => { clearInterval(timer); };
  }, [runFrom]);

  const time = span(showLeft ?
    new Date(runUntil).getTime() - now :
    now - new Date(runFrom).getTime());
  return (
    <ButtonBase
      onClick={() => { setShowLeft(!showLeft); }}
      aria-label={i18n.t(showLeft ? `${NS}:recorder.showPassed` : `${NS}:recorder.showLeft`)}
      sx={{
        gap: 1, justifyContent: 'flex-start', borderRadius: 1, ...sx,
      }}
    >
      <RecordIcon color="error" fontSize="small" />
      <Typography variant="body2" color="textSecondary" role="timer">
        {i18n.t(showLeft ? `${NS}:recorder.left` : `${NS}:recorder.passed`, { time })}
      </Typography>
    </ButtonBase>
  );
};

RecordingClock.propTypes = {
  runFrom: PropTypes.string.isRequired,
  runUntil: PropTypes.string.isRequired,
  sx: PropTypes.object,
};

// A timeline's recording, GET /timelines/:id/recording, read while `on`:
// null for one made by hand. Shared by its recorder and its menu's Record,
// which changes it (roadmap row 220).
export const useRecording = (id, on) => {
  const [recording, setRecording] = useState(null);

  useEffect(() => {
    setRecording(null);
    if (!on) {
      return undefined;
    }
    let current = true;
    apis[NS].readRecording(id).then(({ data }) => {
      if (current) {
        setRecording(data);
      }
    }).catch(() => {
      // Not a recorded timeline: 404.
    });
    return () => {
      current = false;
    };
  }, [id, on]);

  return [recording, setRecording];
};

// The recorder of a recorded timeline, at the foot of its card, for
// whoever may change it (roadmap row 220): one button, Record while it is
// stopped and Stop while it records, and above it its clock, the time
// passed in this run or the time left, turned over by a tap. Record runs
// it for its days from then, its whole window gathered at once; Stop
// stops it, and what it gathered stays. A timeline made by hand has none.
const Recorder = ({ medium, recording = null, setRecording }) => {
  const dispatch = useDispatch();
  const [waiting, setWaiting] = useState(false);

  if (!recording) {
    return null;
  }
  const running = Boolean(recording.recording);

  const press = () => {
    setWaiting(true);
    const call = running ?
      apis[NS].stopRecording(medium.id).then(() => {
        setRecording({
          ...recording, recording: false, runFrom: null, runUntil: null, next: null,
        });
      }) :
      apis[NS].startRecording(medium.id).then(({ data }) => {
        setRecording({ ...recording, ...data });
        // What it gathered at once is on the page.
        return dispatch(actions[NS].read(medium.id));
      });
    call.catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${NS}:recorder.failed`)));
    }).finally(() => {
      setWaiting(false);
    });
  };

  return (
    <>
      {running ?
        <RecordingClock
          runFrom={recording.runFrom}
          runUntil={recording.runUntil}
          sx={{ mx: 2, mb: 1 }}
        /> :
        <Typography variant="body2" color="textSecondary" sx={{ px: 2, pb: 1 }}>
          {i18n.t(`${NS}:recorder.stopped`, { count: recording.days })}
        </Typography>}
      <CardActions>
        <Button
          fullWidth
          variant="outlined"
          disabled={waiting}
          onClick={press}
          startIcon={running ? <StopIcon /> : <RecordIcon color="error" />}
        >
          {i18n.t(running ? `${NS}:recorder.stop` : `${NS}:recorder.record`)}
        </Button>
      </CardActions>
    </>
  );
};

Recorder.propTypes = {
  medium: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }).isRequired,
  // useRecording's: the recording, or null, and the way to change it.
  recording: PropTypes.object,
  setRecording: PropTypes.func.isRequired,
};

export default Recorder;
