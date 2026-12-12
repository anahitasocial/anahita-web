import { useEffect, useState } from 'react';

import apis from '../../api';
import audience from '../../utils/audience';
import collectionKinds from '../../utils/collectionKinds';

// The longest title a collection may have (anahita-services).
export const TITLE_MAX = 100;
// The longest description (anahita-services, `content`).
export const DESCRIPTION_MAX = 8000;

// A new collection on a profile, `place`, as a draft (roadmap row 66,
// decision 49): its title, and who can see it, chosen as a post's audience
// is, starting where the composer would. Made a draft, seen by whoever made
// it alone until Publish, and sent nowhere until then.
//
//   const fresh = useNewCollection(ns, place, viewer);
//   fresh.make().then((made) => { … });
//   fresh.make(generate.sent)   // a timeline, auto-generated
const useNewCollection = (ns, place, viewer) => {
  const [title, setTitle] = useState('');
  // What it gathers, if it says, as Markdown: asked for where it is made
  // from a profile's tab, not in Add to collection.
  const [description, setDescription] = useState('');
  const [access, setAccess] = useState(() => {
    return place ? audience.defaultFor(place, viewer) : '';
  });
  // A timeline's order: what happened last first, as in a feed, unless
  // it is told as a story is, from its start (the user, 2026-12-11). Turned
  // over later on its page (TimelineOrder.jsx).
  const dated = Boolean(collectionKinds.byNamespace(ns)?.dated);
  const [newestFirst, setNewestFirst] = useState(true);
  const [making, setMaking] = useState(false);
  const placeKey = place ? place.id : null;

  // Another profile, another start.
  useEffect(() => {
    if (place) {
      setAccess(audience.defaultFor(place, viewer));
    }
  }, [placeKey]);

  const reset = () => {
    setTitle('');
    setDescription('');
    setNewestFirst(true);
  };

  // The draft made, as the server answers it; refused, the promise is too.
  // A timeline given `generate` (useGenerate's `sent`) gathers its posts as
  // it is made (roadmap row 203).
  const make = (generate = null) => {
    const words = title.trim();
    if (!words || making || !place) {
      return Promise.resolve(null);
    }
    setMaking(true);
    const fields = { title: words, access, draft: true };
    if (description.trim()) {
      fields.content = description.trim();
    }
    if (dated) {
      fields.newestFirst = newestFirst;
    }
    const call = generate ?
      apis[ns].addGenerated({ ...fields, generate }, place) :
      apis[ns].add(fields, place);
    return call
      .then(({ data }) => {
        return data;
      })
      .finally(() => {
        setMaking(false);
      });
  };

  return {
    title,
    setTitle,
    description,
    setDescription,
    access,
    setAccess,
    dated,
    newestFirst,
    setNewestFirst,
    options: place ? audience.optionsFor(place, viewer) : [],
    making,
    canMake: Boolean(title.trim()) && !making && Boolean(place),
    make,
    reset,
  };
};

export default useNewCollection;
