import { useEffect, useState } from 'react';

import apis from '../../api';
import audience from '../../utils/audience';

// The longest title a collection may have (anahita-services).
export const TITLE_MAX = 100;

// A new collection on a profile, `place`, as a draft (roadmap row 66,
// decision 49): its title, and who can see it, chosen as a post's audience
// is, starting where the composer would. Made a draft, seen by whoever made
// it alone until Publish, and sent nowhere until then.
//
//   const fresh = useNewCollection(ns, place, viewer);
//   fresh.make().then((made) => { … });
const useNewCollection = (ns, place, viewer) => {
  const [title, setTitle] = useState('');
  const [access, setAccess] = useState(() => {
    return place ? audience.defaultFor(place, viewer) : '';
  });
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
  };

  // The draft made, as the server answers it; refused, the promise is too.
  const make = () => {
    const words = title.trim();
    if (!words || making || !place) {
      return Promise.resolve(null);
    }
    setMaking(true);
    return apis[ns].add({ title: words, access, draft: true }, place)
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
    access,
    setAccess,
    options: place ? audience.optionsFor(place, viewer) : [],
    making,
    canMake: Boolean(title.trim()) && !making && Boolean(place),
    make,
    reset,
  };
};

export default useNewCollection;
