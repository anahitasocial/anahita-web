import { useEffect, useState } from 'react';

import apis from '../../api';
import customFeeds from '../../utils/customFeeds';

// How long the terms rest before they are counted again, in milliseconds.
const COUNT_AFTER = 500;

const DAY = 24 * 60 * 60 * 1000;

// A wall time from a `datetime-local` field, as the server takes it: RFC
// 3339, in UTC, read in the browser's own zone. '' for one that is not.
export const toServer = (wall) => {
  if (!wall) {
    return '';
  }
  const instant = new Date(wall);
  return Number.isNaN(instant.getTime()) ? '' : instant.toISOString().replace(/\.\d{3}Z$/, 'Z');
};

// Why the times cannot be sent, or '': a start, now when it is left empty,
// not still to come, and no further back than the server allows; an end,
// if any, after it.
export const timesProblem = (start, end, backDays = 0, now = new Date()) => {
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
  if (backDays && now - new Date(from) > backDays * DAY) {
    return 'too_far_back';
  }
  return '';
};

// A recorded timeline (roadmap rows 203, 206 and 220): the posts a custom
// feed's terms find in its window, from a start, now or in the past, to an
// end if one is given, gathered into it at once, then again while it
// records, for its days. The terms are a custom feed's definition, made and
// checked by the feeds' own code (utils/customFeeds), so that what a feed
// may ask for and what a timeline may gather are one and the same:
// hashtags and locations, any of them matching, and kinds of post. With
// none, the timeline is made empty, to be filled by hand. While the terms
// are sound, how many posts its window holds so far is asked of the server,
// once they rest.
//
//   const generate = useGenerate(ns, on);
//   generate.given   // a hashtag or a location: it is to be recorded
//   generate.sent    // what Record sends as `generate`, or null
const useGenerate = (ns, on) => {
  const [hashtags, setHashtags] = useState([]);
  const [locations, setLocations] = useState([]);
  const [mediaTypes, setMediaTypes] = useState([]);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [days, setDays] = useState(0);
  // { count, tooMany }, or null while it is counted or cannot be.
  const [found, setFound] = useState(null);
  const [counting, setCounting] = useState(false);
  // What the server allows a recording, { every, days, backDays }, read once.
  const [limits, setLimits] = useState(null);

  const given = hashtags.length > 0 || locations.length > 0;
  const definition = customFeeds.complete({
    filters: {
      hashtagsAny: hashtags,
      locationsAny: locations.map((node) => { return node.id; }),
      mediaTypes,
    },
    match: customFeeds.MATCH_ANY,
  });
  const most = limits ? limits.days : 0;
  const chosen = days || most;
  const problem = !given ? '' :
    customFeeds.problem(definition) || timesProblem(start, end, limits ? limits.backDays : 0) ||
    (limits && limits.every.length === 0 ? 'not_recorded' : '');
  // Counted by its terms and its window: the days are not counted.
  const terms = given && !problem ? {
    definition,
    start: start ? toServer(start) : '',
    ...(end ? { end: toServer(end) } : {}),
  } : null;
  const key = terms ? JSON.stringify(terms) : '';

  useEffect(() => {
    if (!on || limits) {
      return undefined;
    }
    let current = true;
    apis[ns].recordingLimits().then(({ data }) => {
      if (current) {
        setLimits({ every: data.every || [], days: data.days || 0, backDays: data.backDays || 0 });
      }
    }).catch(() => {
      if (current) {
        setLimits({ every: [], days: 0, backDays: 0 });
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
      // A start left empty is now, as it is sent.
      const asked = JSON.parse(key);
      apis[ns].previewGenerate({ ...asked, start: asked.start || new Date().toISOString() })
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
    // How many days it records, of 1 to the server's most.
    days: chosen,
    most,
    setDays,
    backDays: limits ? limits.backDays : 0,
    given,
    problem,
    found,
    counting,
    // Ready to record: sound terms and times, counted, and not too many.
    ready: Boolean(terms) && chosen > 0 && !counting && Boolean(found) && !found.tooMany,
    // What Record sends: the start left empty is now, as it is pressed.
    sent: terms && chosen > 0 ? () => {
      return { ...terms, start: terms.start || new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'), days: chosen };
    } : null,
  };
};

export default useGenerate;
