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

// Why the times cannot be sent, or ''.
export const timesProblem = (start, end, now = new Date()) => {
  const from = toServer(start);
  const until = toServer(end);
  if (!from || !until) {
    return 'times_needed';
  }
  if (from >= until) {
    return 'end_first';
  }
  if (new Date(from) > now) {
    return 'start_ahead';
  }
  return '';
};

// Why a recording cannot be asked for, or '': its end further ahead than
// the server's days (roadmap row 206).
export const recordingProblem = (end, days, now = new Date()) => {
  const until = toServer(end);
  if (!until || !days) {
    return '';
  }
  return new Date(until) - now > days * 24 * 60 * 60 * 1000 ? 'too_far' : '';
};

// An auto-generated timeline (roadmap row 203): the posts a custom feed's
// terms find between a start and an end, gathered into it as it is made.
// The terms are a custom feed's definition, made and checked by the feeds'
// own code (utils/customFeeds), so that what a feed may ask for and what a
// timeline may gather are one and the same (the user, 2026-12-09):
// hashtags and locations, any of them matching, and kinds of post. While
// they are sound, how many posts they would gather is asked of the server,
// once they rest. With an end still to come, it may keep recording until
// then, hourly or daily, as the server allows (roadmap row 206).
//
//   const generate = useGenerate(ns, on);
//   generate.sent   // what Add sends as `generate`, or null
//   generate.ways   // the ways the server lets it keep recording, or []
//   generate.mayRecord // an end still to come: a way may be chosen
const useGenerate = (ns, on) => {
  const [hashtags, setHashtags] = useState([]);
  const [locations, setLocations] = useState([]);
  const [mediaTypes, setMediaTypes] = useState([]);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  // { count, tooMany }, or null while it is counted or cannot be.
  const [found, setFound] = useState(null);
  const [counting, setCounting] = useState(false);
  // What the server allows a recording, { every, days }, read once.
  const [limits, setLimits] = useState(null);
  const [every, setEvery] = useState('once');

  const definition = customFeeds.complete({
    filters: {
      hashtagsAny: hashtags,
      locationsAny: locations.map((node) => { return node.id; }),
      mediaTypes,
    },
    match: customFeeds.MATCH_ANY,
  });
  // Recording is for an end still to come, in a way the server offers.
  const until = toServer(end);
  const ways = limits ? limits.every : [];
  const mayRecord = Boolean(until) && new Date(until) > new Date();
  const recording = mayRecord && ways.includes(every) ? every : '';
  // Nothing narrowing it is too broad: the server would say so too.
  const problem = customFeeds.problem(definition) || timesProblem(start, end) ||
    (recording ? recordingProblem(end, limits.days) : '');
  const terms = problem ? null : { definition, start: toServer(start), end: until };
  const sent = terms && recording ? { ...terms, every: recording } : terms;
  // Counted by its terms and times alone: how often is not counted.
  const key = terms ? JSON.stringify(terms) : '';

  useEffect(() => {
    if (!on || limits) {
      return undefined;
    }
    let current = true;
    apis[ns].recordingLimits().then(({ data }) => {
      if (current) {
        setLimits({ every: data.every || [], days: data.days || 0 });
      }
    }).catch(() => {
      if (current) {
        setLimits({ every: [], days: 0 });
      }
    });
    return () => {
      current = false;
    };
  }, [ns, on, limits]);

  useEffect(() => {
    setFound(null);
    if (!on || !key) {
      setCounting(false);
      return undefined;
    }
    setCounting(true);
    let current = true;
    const timer = setTimeout(() => {
      apis[ns].previewGenerate(JSON.parse(key)).then(({ data }) => {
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
  }, [ns, on, key]);

  return {
    hashtags,
    setHashtags,
    locations,
    setLocations,
    mediaTypes,
    tickMediaType: (kind, isOn) => {
      setMediaTypes((before) => {
        const without = before.filter((each) => { return each !== kind; });
        return isOn ? [...without, kind] : without;
      });
    },
    start,
    setStart,
    end,
    setEnd,
    ways,
    mayRecord,
    every: recording || 'once',
    setEvery,
    days: limits ? limits.days : 0,
    problem,
    found,
    counting,
    // Ready to make: sound terms, counted, and some posts, not too many.
    ready: Boolean(sent) && !counting && Boolean(found) && found.count > 0 && !found.tooMany,
    sent,
  };
};

export default useGenerate;
