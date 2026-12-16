import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import moment from 'moment';

import Chip from '@mui/material/Chip';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import DialogConfirm from '../../components/DialogConfirm';

// "Recording", beside a timeline's time on its page, for whoever may
// change it, while it keeps gathering until its end (roadmap row 206).
// Nobody else is told. Pressed, it says how often and until when, and
// stops it; what it gathered stays.
const Recording = ({ medium }) => {
  const dispatch = useDispatch();
  // { every, end, next }, or null when it is not recording.
  const [recording, setRecording] = useState(null);
  const [asking, setAsking] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const ns = 'timelines';

  useEffect(() => {
    let current = true;
    setRecording(null);
    apis[ns].readRecording(medium.id).then(({ data }) => {
      if (current) {
        setRecording(data);
      }
    }).catch(() => {
      // Not recording: 404.
    });
    return () => {
      current = false;
    };
  }, [medium.id]);

  if (!recording) {
    return null;
  }

  const stop = () => {
    setWaiting(true);
    apis[ns].stopRecording(medium.id).then(() => {
      setAsking(false);
      setRecording(null);
      dispatch(actions.app.alert.success(i18n.t(`${ns}:recording.stopped`)));
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${ns}:recording.failed`)));
    }).finally(() => {
      setWaiting(false);
    });
  };

  const end = moment.utc(recording.end).local().locale(i18n.language).format('LLL');
  return (
    <>
      <Chip
        size="small"
        color="info"
        label={i18n.t(`${ns}:recording.chip`)}
        onClick={() => { setAsking(true); }}
      />
      <DialogConfirm
        open={asking}
        onClose={() => { if (!waiting) { setAsking(false); } }}
        onConfirm={stop}
        title={i18n.t(`${ns}:recording.title`)}
        message={`${i18n.t(`${ns}:recording.${recording.every}`, { end })} ${i18n.t(`${ns}:recording.kept`)}`}
        confirm={i18n.t(`${ns}:recording.stop`)}
      />
    </>
  );
};

Recording.propTypes = {
  medium: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }).isRequired,
};

export default Recording;
