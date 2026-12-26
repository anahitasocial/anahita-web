import {
  useEffect, useMemo, useRef, useState,
} from 'react';

import api from '../../../api';
import i18n from '../../../languages';
import {
  typedTag, putHashtag, putHandle, isFull, caretRect,
} from '../../../utils/hashtagTyping';
import { Medium as MEDIUM } from '../../../constants';

// What was offered for what was typed, kept while the page is open: typing
// back and forth asks once.
const offered = new Map();

// The hashtags in use that begin with `prefix`, asked for a moment after
// typing stops. Those offered for what was typed before stay while they
// still fit, so that the list does not flicker.
const useBegun = (prefix) => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!prefix) {
      setItems([]);
      return undefined;
    }
    const key = prefix.toLowerCase();
    if (offered.has(key)) {
      setItems(offered.get(key));
      return undefined;
    }
    setItems((before) => {
      return before.filter((item) => { return item.alias.startsWith(key); });
    });
    let current = true;
    const timer = setTimeout(() => {
      api.hashtags.suggest(prefix).then((result) => {
        const found = (result.data && result.data.data) || [];
        offered.set(key, found);
        if (current) {
          setItems(found);
        }
      }).catch(() => {
        if (current) {
          setItems([]);
        }
      });
    }, 150);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [prefix]);

  return items;
};

// How many profiles are offered for a handle being typed.
const PROFILES = 6;

// A whole handle on another server, as far as can be told while it is
// typed: a name, a second @ and a server with a dot in it, ending in two
// letters or more; or a Bluesky handle, a name and a domain after a dot
// (row 199). Only then is it looked up there, and only after a longer
// pause: a lookup reaches the other server and keeps whom it finds, and
// each person has thirty in ten minutes.
const ELSEWHERE = /^[\w-]+(?:@|\.)[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i;
const WAIT = 150;
const WAIT_ELSEWHERE = 700;

// What was offered for a handle typed, and what a lookup found for one
// (null for nobody), kept while the page is open.
const offeredProfiles = new Map();
const lookedUp = new Map();

// Whether a profile can be named in a post by its handle: anybody with
// one, here, on the fediverse or on Bluesky (row 199).
const mentionable = (node) => {
  return Boolean(node && node.alias);
};

// Somebody on another server, by their whole handle, from their server
// (`api.federation.lookup` asks the fediverse or Bluesky, as the handle
// says): once for each handle, whatever it answers.
const lookUp = (handle) => {
  const key = handle.toLowerCase();
  if (lookedUp.has(key)) {
    return Promise.resolve(lookedUp.get(key));
  }
  return api.federation.lookup(`@${handle}`).then((result) => {
    const person = mentionable(result.data) ? result.data : null;
    lookedUp.set(key, person);
    return person;
  }).catch(() => {
    lookedUp.set(key, null);
    return null;
  });
};

// Whether what was typed is in a profile's handle or its name: what search
// found only in somebody's bio is not offered.
const named = (node, key) => {
  return node.alias.toLowerCase().includes(key) ||
    (node.name || '').toLowerCase().includes(key);
};

// The profiles a handle being typed may be: those search finds, here and
// from elsewhere, the most relevant first, which is where the letters are
// (the handle, then the name as it begins) and, between those alike, whom
// the writer follows (the services' docs/search.md); or, for a whole
// handle on another server that search does not know, whom its server says
// it is. Search's own "Profiles I follow first" is not asked for: it puts
// whoever is followed first however it matches, a word in their bio too.
const findProfiles = (typed) => {
  const key = typed.toLowerCase();
  const searched = api.search.browse({
    term: typed,
    scope: 'actors',
    sort: 'relevant',
    limit: PROFILES * 2,
  }).then((result) => {
    const found = (result.data && result.data.data) || [];
    return found.filter((node) => {
      return mentionable(node) && named(node, key);
    }).slice(0, PROFILES);
  }).catch(() => {
    return [];
  });
  return searched.then((profiles) => {
    const known = profiles.some((node) => {
      return node.alias.toLowerCase() === key;
    });
    if (known || !ELSEWHERE.test(typed)) {
      return profiles;
    }
    return lookUp(typed).then((person) => {
      return person ? [person] : profiles;
    });
  });
};

// The profiles whose handle or name has what was typed after an @, asked
// for a moment after typing stops (row 198): from the server's search,
// which has everybody here and whoever from elsewhere is kept here
// (findProfiles).
const useProfiles = (typed) => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!typed) {
      setItems([]);
      return undefined;
    }
    const key = typed.toLowerCase();
    if (offeredProfiles.has(key)) {
      setItems(offeredProfiles.get(key));
      return undefined;
    }
    // Those offered before stay while they still fit, so that the list
    // does not flicker.
    setItems((before) => {
      return before.filter((item) => {
        return item.alias.toLowerCase().startsWith(key) ||
          (item.name || '').toLowerCase().includes(key);
      });
    });
    let current = true;
    const elsewhere = ELSEWHERE.test(typed);
    const timer = setTimeout(() => {
      findProfiles(typed).then((profiles) => {
        offeredProfiles.set(key, profiles);
        if (current) {
          setItems(profiles);
        }
      });
    }, elsewhere ? WAIT_ELSEWHERE : WAIT);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [typed]);

  return items;
};

// Those of `people` whose handle or name has what was typed after an @,
// all of them for a bare @: a chat's own people, offered there and nobody
// else (row 123). None when nothing is being typed.
const chosenFrom = (people, typed) => {
  if (typed === null) {
    return [];
  }
  const key = typed.toLowerCase();
  return people.filter((node) => {
    return mentionable(node) && named(node, key);
  }).slice(0, PROFILES);
};

// What a hashtag or a handle being typed is offered, and what the keys do
// with it, for any text: the textarea of the short box and the reply form
// here (useTextareaHashtags), the long editor in its own way. `typed` is
// what follows the # or the @ being typed, or null, and `kind` which it is,
// 'hashtag' or 'profile'; `full` that the post has as many hashtags as
// count.
const useOffer = ({
  typed,
  kind = 'hashtag',
  full,
  mobile,
  onPick,
  people,
}) => {
  // Escape puts it away until somebody types on.
  const [dismissed, setDismissed] = useState(null);
  const [active, setActive] = useState(0);
  // What is being typed, with what it is: #ana and @ana are not the same.
  const tag = typed === null ? null : `${kind}:${typed}`;
  const asked = tag === dismissed ? '' : typed;
  const hashtags = useBegun(kind === 'hashtag' && !full ? asked : '');
  const profiles = useProfiles(kind === 'profile' && !people ? asked : '');
  // From `people` alone, when given: no search.
  const chosen = useMemo(() => {
    return people && kind === 'profile' ? chosenFrom(people, tag === dismissed ? null : typed) : null;
  }, [people, kind, typed, tag, dismissed]);
  const items = kind === 'profile' ? chosen || profiles : hashtags;

  useEffect(() => {
    setActive(0);
  }, [items]);
  useEffect(() => {
    if (typed === null) {
      setDismissed(null);
    }
  }, [typed]);

  const notice = kind === 'hashtag' && full && tag !== null && tag !== dismissed ?
    i18n.t('composer:hashtags.full', { count: MEDIUM.MAX_HASHTAGS }) :
    '';
  const isOpen = typed !== null && (items.length > 0 || notice !== '');

  // A key pressed in the text: true when it was the list's.
  const onKey = (event) => {
    if (!isOpen) {
      return false;
    }
    if (event.key === 'Escape') {
      setDismissed(tag);
      return true;
    }
    if (mobile || items.length === 0) {
      return false;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((active + step + items.length) % items.length);
      return true;
    }
    if (event.key === 'Enter' || event.key === 'Tab') {
      onPick(items[active]);
      return true;
    }
    return false;
  };

  return {
    kind,
    items: notice ? [] : items,
    notice,
    active,
    isOpen,
    onKey,
  };
};

// The place before when it is where the caret still is, so that nothing is
// drawn again for it.
const samePlace = (was, now) => {
  const same = was && was.top === now.top && was.bottom === now.bottom && was.left === now.left;
  return same ? was : now;
};

// Hashtags and profiles offered as one is typed in a textarea (a
// TextField's), after a # or an @: give the
// TextField `inputRef` and the handlers, and draw `overlay`'s props with
// components/HashtagSuggestions. Given `people`, only they are offered,
// after an @, and no hashtags: a chat's mentions (row 123).
const useTextareaHashtags = ({
  value, onChange, mobile, people,
}) => {
  const input = useRef(null);
  const [caret, setCaret] = useState(0);
  const [focused, setFocused] = useState(false);
  const [rect, setRect] = useState(null);

  const before = value.slice(0, caret);
  const found = focused ? typedTag(before) : null;
  const tag = people && found && found.kind !== 'profile' ? null : found;
  const typed = tag ? tag.typed : null;
  const kind = tag ? tag.kind : 'hashtag';
  const full = kind === 'hashtag' && typed !== null && isFull(value, caret, typed);

  // A hashtag by its name, a profile by its whole handle.
  const pick = (item) => {
    const put = kind === 'profile' ?
      putHandle(value, caret, item.alias) :
      putHashtag(value, caret, item.name);
    onChange(put.text);
    setCaret(put.caret);
    window.requestAnimationFrame(() => {
      if (input.current) {
        input.current.focus();
        input.current.setSelectionRange(put.caret, put.caret);
      }
    });
  };

  const offer = useOffer({
    typed, kind, full, mobile, onPick: pick, people,
  });

  // Where the caret is, while there is something to show by it, and again
  // as the page or the text scrolls under it.
  useEffect(() => {
    if (!offer.isOpen || !input.current) {
      setRect(null);
      return undefined;
    }
    // Kept only when it moved: drawing it again, and the text growing to
    // fit, scroll the page, which would measure it again without end.
    const measure = () => {
      if (input.current) {
        setRect((was) => {
          return samePlace(was, caretRect(input.current, caret));
        });
      }
    };
    measure();
    const view = window.visualViewport;
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    if (view) {
      view.addEventListener('resize', measure);
      view.addEventListener('scroll', measure);
    }
    return () => {
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
      if (view) {
        view.removeEventListener('resize', measure);
        view.removeEventListener('scroll', measure);
      }
    };
  }, [offer.isOpen, caret, value]);

  // Where the caret is, as the text changes and as it is moved by a key or
  // a click. Not on every select event: React sends those for anything
  // that touches the selection, and setting the caret on each made renders
  // follow one another without end while somebody typed fast.
  const track = (event) => {
    setCaret(event.target.selectionStart || 0);
  };

  return {
    inputRef: input,
    handlers: {
      onChange: track,
      onKeyUp: track,
      onClick: track,
      onFocus: (event) => {
        setFocused(true);
        track(event);
      },
      onBlur: () => {
        setFocused(false);
      },
      onKeyDown: (event) => {
        if (offer.onKey(event)) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
    },
    overlay: {
      rect,
      kind,
      items: offer.items,
      notice: offer.notice,
      active: offer.active,
      mobile,
      onPick: pick,
    },
  };
};

export { useOffer, samePlace };
export default useTextareaHashtags;
