import React, { useMemo } from 'react';

import MediumStepper from './Stepper';
import useLightboxParam from './useLightboxParam';
import collectionKinds from '../../utils/collectionKinds';
import utils from '../../utils';

const { isMedium, isRepost } = utils.node;

// A list's posts open in the light box, over the list, and step on to the
// next post in it; the post's own page is a step further, by its date or
// its page icon. Closing it shows the list where it was left, with
// nothing read again (the user, 2026-12-14 for a feed, 2026-12-17 for
// every list that scrolls on: search, a hashtag's, a location's, Saved, a
// profile's tabs). A repost opens the post reposted. A reply opens its
// thread on its page, and a collection or a timeline its own page, as
// before: neither is read one after another. The post open is in the
// address (`?lightbox=<id>`), so that a link sent shows what was seen.
export const postOf = (node) => {
  const post = node && isRepost(node) ? node.parent : node;
  if (!post || !isMedium(post) || post.rootId || collectionKinds.of(post)) {
    return null;
  }
  return post;
};

// `items` is the list as the store has it, `{ allIds, byId }`, of any
// kind of node. `namespace` is the list's own, for the stepper's keys;
// `like` the Like that keeps the list's posts (a feed's, LikeAnywhere).
const usePostStepper = (items, { namespace, like = null }) => {
  const lightbox = useLightboxParam();
  const Stepper = useMemo(() => { return MediumStepper(namespace); }, [namespace]);

  // Each post once, in the list's order, the first time it comes.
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

  // What a card is given to open its post here, at one of its photos:
  // nothing for what opens on its own page.
  const openerFor = (node) => {
    const post = postOf(node);
    if (!post) {
      return null;
    }
    return (at) => { lightbox.open(post.id, typeof at === 'number' ? at : 0); };
  };

  // The same, as a card in a list of posts takes it (`handleView`), with
  // the post's id.
  const viewerFor = (node) => {
    const open = openerFor(node);
    return open ? (id, at) => { open(at); } : null;
  };

  const stepper = currentId ? (
    <Stepper
      mediumId={currentId}
      startFile={lightbox.photo}
      items={given}
      like={like}
      open
      handleClose={lightbox.close}
      onStep={(postId, at) => { lightbox.open(postId, at); }}
    />
  ) : null;

  return { openerFor, viewerFor, stepper };
};

export default usePostStepper;
