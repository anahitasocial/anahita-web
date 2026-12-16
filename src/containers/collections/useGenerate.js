import { useEffect, useState } from 'react';

import apis from '../../api';
import customFeeds from '../../utils/customFeeds';

// How long the terms rest before they are counted again, in milliseconds.
const COUNT_AFTER = 500;

// A wall time from a `datetime-local` field, as the server takes it: RFC
// 3339, in UTC, read in the browser's own zone. '' for one that is not.
export const toServer = (wall) => {
  if (!wall) {
    return '';
  }
  const instant = new Date(wall);
  return Number.isNaN(instant.getTime()) ? '' : instant.toISOString().replace(/\.\d{3}Z$/, 'Z');
};

// An instant from the server as a `datetime-local` field holds it, in the
// browser's own zone, to the minute. '' for none.
export const toWall = (instant) => {
  const at = instant ? new Date(instant) : null;
  if (!at || Number.isNaN(at.getTime())) {
    return '';
  }
  const two = (n) => { return String(n).padStart(2, '0'); };
  return `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}` +
    `T${two(at.getHours())}:${two(at.getMinutes())}`;
};

// The nodes a recording's terms name, from what the server sent with them;
// one the viewer may no longer see kept by its id.
const nodesOf = (ids, references) => {
  return (ids || []).map((id) => {
    return (references || []).find((node) => { return node.id === id; }) ||
      { id, name: `#${id}` };
  });
};

// Why the times cannot be sent, or '': a start, now when it is left empty,
// not still to come, as far back as one likes (the user, 2026-12-16); an
// end, if any, after it.
export const timesProblem = (start, end, now = new Date()) => {
  const from = start ? toServer(start) : now.toISOString();
  const until = end ? toServer(end) : '';
  if (!from || (end && !until)) {
    return 'times_needed';
  }
  if (new Date(from) > now) {
    return 'start_ahead';
  }
  if (until && from >= until) {
    return 'end_first';
  }
  return '';
};

// What the server allows a recording, { every, days }, read once
// for each kind and kept: the header's Record and the dialog ask alike.
const limitsRead = {};

export const readLimits = (ns) => {
  if (!limitsRead[ns]) {
    limitsRead[ns] = apis[ns].recordingLimits().then(({ data }) => {
      return { every: data.every || [], days: data.days || 0 };
    }).catch(() => {
      delete limitsRead[ns];
      return { every: [], days: 0 };
    });
  }
  return limitsRead[ns];
};

// Forgets what was read, for a test.
export const forgetLimits = () => {
  Object.keys(limitsRead).forEach((ns) => { delete limitsRead[ns]; });
};

// What the server allows a recording, or null while it is read.
export const useRecordingLimits = (ns, on) => {
  const [limits, setLimits] = useState(null);
  useEffect(() => {
    if (!on) {
      return undefined;
    }
    let current = true;
    readLimits(ns).then((read) => {
      if (current) {
        setLimits(read);
      }
    });
    return () => {
      current = false;
    };
  }, [ns, on]);
  return limits;
};

// The two ways of making a recorded timeline's (roadmap row 220): Record,
// from now, for its days; Capture, a window that has passed, from its
// start to its end, or to now, gathered once.
export const RECORD = 'record';
export const CAPTURE = 'capture';

// A recorded timeline (roadmap rows 203, 206 and 220): the posts a custom
// feed's terms find. The terms are a custom feed's definition, made and
// checked by the feeds' own code (utils/customFeeds), so that what a feed
// may ask for and what a timeline may gather are one and the same:
// hashtags and locations, any of them matching, kinds of post, and the
// people who wrote them, which narrows whatever else is asked.
// Recorded, it starts now and gathers them as they arrive, for its days,
// and is published when done if its maker says. Captured, what its window
// holds is counted, once the fields rest, and gathered as it is made.
//
// `from` is a timeline's recording, GET /timelines/:id/recording, to
// change what it gathers: its terms and times are where the fields start.
// `ownerId` is the profile the timeline is on: its own posts are gathered
// whoever may see them, others' only when public (the user, 2026-12-16).
//
//   const generate = useGenerate(ns, on, { from, ownerId });
//   generate.termsReady // a hashtag, a location or a person, narrow enough
//   generate.ready      // ready to Record, or to Capture
//   generate.sent()     // what is sent as `generate`
const useGenerate = (ns, on, { from = null, ownerId = 0 } = {}) => {
  const was = customFeeds.complete(from && from.definition);
  const refs = from && from.references;
  const [hashtags, setHashtags] = useState(was.filters.hashtagsAny);
  const [locations, setLocations] = useState(() => {
    return nodesOf(was.filters.locationsAny, refs);
  });
  const [authors, setAuthors] = useState(() => {
    return nodesOf(was.filters.authors, refs);
  });
  const [mediaTypes, setMediaTypes] = useState(was.filters.mediaTypes);
  const [mode, setMode] = useState(RECORD);
  const [start, setStart] = useState(() => { return toWall(from && from.start); });
  const [end, setEnd] = useState(() => { return toWall(from && from.end); });
  const [days, setDays] = useState((from && from.days) || 0);
  const [publishWhenDone, setPublishWhenDone] = useState(Boolean(from && from.publishWhenDone));
  // { count, tooMany }, or null while it is counted or cannot be.
  const [found, setFound] = useState(null);
  const [counting, setCounting] = useState(false);
  const limits = useRecordingLimits(ns, on);

  const given = hashtags.length > 0 || locations.length > 0 || authors.length > 0;
  const definition = customFeeds.complete({
    filters: {
      hashtagsAny: hashtags,
      locationsAny: locations.map((node) => { return node.id; }),
      authors: authors.map((node) => { return node.id; }),
      mediaTypes,
    },
    match: customFeeds.MATCH_ANY,
  });
  const termsReady = given && !customFeeds.problem(definition);
  const most = limits ? limits.days : 0;
  const chosen = Math.min(days || most, most);
  const capturing = mode === CAPTURE;
  // A capture's start is asked for: its window has passed.
  let problem = '';
  if (capturing) {
    problem = !start ? 'start_needed' : timesProblem(start, end);
  }
  // Counted by its terms and its window, a capture's alone.
  const terms = on && termsReady && capturing && !problem ? {
    definition,
    start: toServer(start),
    ...(end ? { end: toServer(end) } : {}),
  } : null;
  const key = terms ? JSON.stringify(terms) : '';

  useEffect(() => {
    setFound(null);
    if (!key) {
      setCounting(false);
      return undefined;
    }
    setCounting(true);
    let current = true;
    const timer = setTimeout(() => {
      apis[ns].previewGenerate(JSON.parse(key), ownerId)
        .then(({ data }) => {
          if (current) {
            setFound({ count: data.count, tooMany: Boolean(data.tooMany) });
          }
        }).catch(() => {
          if (current) {
            setFound(null);
          }
        }).finally(() => {
          if (current) {
            setCounting(false);
          }
        });
    }, COUNT_AFTER);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [ns, key, ownerId]);

  const now = () => { return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'); };

  return {
    hashtags,
    setHashtags,
    locations,
    setLocations,
    authors,
    setAuthors,
    mediaTypes,
    tickMediaType: (kind, isOn) => {
      setMediaTypes((before) => {
        const without = before.filter((each) => { return each !== kind; });
        return isOn ? [...without, kind] : without;
      });
    },
    mode,
    setMode,
    start,
    setStart,
    end,
    setEnd,
    // How many days it records, of 1 to the server's most.
    days: chosen,
    most,
    setDays,
    publishWhenDone,
    setPublishWhenDone,
    // Until the server's limits are read, it is taken that it records.
    canRecord: !limits || limits.every.length > 0,
    given,
    termsReady,
    problem,
    found,
    counting,
    ready: termsReady && (capturing ?
      Boolean(terms) && !counting && Boolean(found) && !found.tooMany :
      chosen > 0),
    // What Record or Capture sends: Record from now, for its days.
    sent: () => {
      if (capturing) {
        return terms;
      }
      return {
        definition, start: now(), days: chosen, publishWhenDone,
      };
    },
  };
};

export default useGenerate;
