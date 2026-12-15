import React, { useMemo } from 'react';

import ControlLike from '../../likes/controls/LikeFeed';
import MediumStepper from '../../media/Stepper';
import useLightboxParam from '../../media/useLightboxParam';
import collectionKinds from '../../../utils/collectionKinds';
import utils from '../../../utils';

const { isMedium, isRepost } = utils.node;

// A feed's posts open in the light box, over the feed, as a profile's
// photos do, and step on to the next post in it; the post's own page is a
// step further, by its date or its page icon (the user, 2026-12-14). A
// repost opens the post reposted. A reply opens its thread on its page, and
// a collection or a timeline its own page, as before: neither is read one
// after another. The post open is in the address (`?lightbox=<id>`), as on a
// profile's Photos tab, so that a link sent shows what was seen.
export const postOf = (node) => {
  const post = isRepost(node) ? node.parent : node;
  if (!post || !isMedium(post) || post.rootId || collectionKinds.of(post)) {
    return null;
  }
  return post;
};

const useFeedStepper = (items, namespace) => {
  const lightbox = useLightboxParam();
  const Stepper = useMemo(() => { return MediumStepper(namespace); }, [namespace]);
  const Like = useMemo(() => { return ControlLike(namespace); }, [namespace]);

  // Each post once, in the feed's order, the first time it comes.
  const given = useMemo(() => {
    const allIds = [];
    const byId = {};
    items.allIds.forEach((id) => {
      const post = postOf(items.byId[id]);
      if (post && !byId[post.id]) {
        allIds.push(post.id);
        byId[post.id] = post;
      }
    });
    return { allIds, byId };
  }, [items]);

  const currentId = lightbox.id && given.byId[lightbox.id] ? lightbox.id : null;

  // What a card is given to open its post here: nothing for what opens on
  // its own page.
  const openerFor = (node) => {
    const post = postOf(node);
    if (!post) {
      return null;
    }
    return (at) => { lightbox.open(post.id, typeof at === 'number' ? at : 0); };
  };

  const stepper = currentId ? (
    <Stepper
      mediumId={currentId}
      startFile={lightbox.photo}
      items={given}
      like={Like}
      open
      handleClose={lightbox.close}
      onStep={(postId, at) => { lightbox.open(postId, at); }}
    />
  ) : null;

  return { openerFor, stepper };
};

export default useFeedStepper;
