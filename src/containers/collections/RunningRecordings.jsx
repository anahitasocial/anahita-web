import React, {
  createContext, useContext, useEffect, useMemo, useRef, useState,
} from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';

const NS = 'timelines';
// How many timelines the server is asked about at once.
const AT_ONCE = 50;

const Running = createContext(null);

// Which timelines of a list record now (roadmap row 220), for whoever may
// change them: asked of the server once for each page of the list, not
// once for each timeline, and kept for the list's cards, which show the
// clock of those that record, and Stop. `ids` are the list's timelines,
// those read so far.
export const RunningRecordings = ({ ids, on, children }) => {
  const dispatch = useDispatch();
  // { [id]: { runFrom, runUntil } }
  const [running, setRunning] = useState({});
  const asked = useRef(new Set());

  const key = on ? ids.join(',') : '';
  useEffect(() => {
    if (!key) {
      return;
    }
    const fresh = ids.filter((id) => { return !asked.current.has(id); });
    for (let at = 0; at < fresh.length; at += AT_ONCE) {
      const some = fresh.slice(at, at + AT_ONCE);
      some.forEach((id) => { asked.current.add(id); });
      apis[NS].runningRecordings(some).then(({ data }) => {
        const found = {};
        (data.recordings || []).forEach((each) => {
          found[each.id] = { runFrom: each.runFrom, runUntil: each.runUntil };
        });
        setRunning((before) => { return { ...before, ...found }; });
      }).catch(() => {
        some.forEach((id) => { asked.current.delete(id); });
      });
    }
  }, [key]);

  const stop = (id) => {
    return apis[NS].stopRecording(id).then(() => {
      setRunning((before) => {
        const after = { ...before };
        delete after[id];
        return after;
      });
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${NS}:recorder.failed`)));
    });
  };

  const value = useMemo(() => { return on ? { running, stop } : null; }, [on, running]);
  return (
    <Running.Provider value={value}>
      {children}
    </Running.Provider>
  );
};

RunningRecordings.propTypes = {
  ids: PropTypes.arrayOf(PropTypes.number).isRequired,
  on: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired,
};

// A timeline's run, { runFrom, runUntil, stop }, while it records and its
// run is not over; null otherwise, and outside a list that asks.
export const useRunning = (id) => {
  const list = useContext(Running);
  if (!list || !list.running[id]) {
    return null;
  }
  const run = list.running[id];
  if (new Date(run.runUntil).getTime() <= Date.now()) {
    return null;
  }
  return { ...run, stop: () => { return list.stop(id); } };
};
