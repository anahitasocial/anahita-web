import { useMemo } from 'react';

import ControlLike from '../../likes/controls/LikeFeed';
import usePostStepper from '../../media/usePostStepper';

// A feed's posts in the light box (usePostStepper), with the feed's own
// Like, which marks a post liked on its card behind, and on every repost
// of it, at once.
const useFeedStepper = (items, namespace) => {
  const like = useMemo(() => { return ControlLike(namespace); }, [namespace]);
  return usePostStepper(items, { namespace, like });
};

export default useFeedStepper;
