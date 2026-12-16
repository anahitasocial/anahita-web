import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';

import RecordIcon from '@mui/icons-material/FiberManualRecord';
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

// The recorder of a recorded timeline, at the foot of its card, for
// whoever may change it (roadmap row 220): one button, Record while it is
// stopped and Stop while it records, and above it its clock, the time
// passed in this run or the time left, turned over by a tap. Record runs
// it for its days from then, its whole window gathered at once; Stop
// stops it, and what it gathered stays. A timeline made by hand has none.
const Recorder = ({ medium }) => {
  const dispatch = useDispatch();
  // GET /timelines/:id/recording, or null: not a recorded timeline.
  const [recording, setRecording] = useState(null);
  const [waiting, setWaiting] = useState(false);
  const [showLeft, setShowLeft] = useState(false);
  const [now, setNow] = useState(() => { return Date.now(); });

  useEffect(() => {
    let current = true;
    setRecording(null);
    apis[NS].readRecording(medium.id).then(({ data }) => {
      if (current) {
        setRecording(data);
      }
    }).catch(() => {
      // Not a recorded timeline: 404.
    });
    return () => {
      current = false;
    };
  }, [medium.id]);

  const running = Boolean(recording && recording.recording);
  useEffect(() => {
    if (!running) {
      return undefined;
    }
    const timer = setInterval(() => { setNow(Date.now()); }, 30 * 1000);
    return () => { clearInterval(timer); };
  }, [running]);

  if (!recording) {
    return null;
  }

  const press = () => {
    setWaiting(true);
    const call = running ?
      apis[NS].stopRecording(medium.id).then(() => {
        setRecording({ ...recording, recording: false, runFrom: null, runUntil: null, next: null });
      }) :
      apis[NS].startRecording(medium.id).then(({ data }) => {
        setNow(Date.now());
        setRecording(data);
        // What it gathered at once is on the page.
        return dispatch(actions[NS].read(medium.id));
      });
    call.catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${NS}:recorder.failed`)));
    }).finally(() => {
      setWaiting(false);
    });
  };

  const clock = running ?
    i18n.t(showLeft ? `${NS}:recorder.left` : `${NS}:recorder.passed`, {
      time: span(showLeft ?
        new Date(recording.runUntil).getTime() - now :
        now - new Date(recording.runFrom).getTime()),
    }) :
    i18n.t(`${NS}:recorder.stopped`, { count: recording.days });

  return (
    <>
      {running ?
        <ButtonBase
          onClick={() => { setShowLeft(!showLeft); }}
          aria-label={i18n.t(showLeft ? `${NS}:recorder.showPassed` : `${NS}:recorder.showLeft`)}
          sx={{ mx: 2, mb: 1, gap: 1, justifyContent: 'flex-start', borderRadius: 1 }}
        >
          <RecordIcon color="error" fontSize="small" />
          <Typography variant="body2" color="textSecondary" role="timer">
            {clock}
          </Typography>
        </ButtonBase> :
        <Typography variant="body2" color="textSecondary" sx={{ px: 2, pb: 1 }}>
          {clock}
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
};

export default Recorder;
