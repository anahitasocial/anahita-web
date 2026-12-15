import utils from '../../../utils';

// The tabs of a profile, given those of its features. What a person
// posted and reposted, what they chose to put out, comes first; then the
// lists of each kind (notes, articles, photos); then the feeds they made
// (roadmap row 207), their replies, and the photos and videos they are in
// (roadmap row 103), which are other people's posts (the user,
// 2026-10-28). Only people reply, repost and are tagged, so a group or any
// other kind of actor has Posts alone. Somebody on another server has
// their reposts (roadmap row 218), and not the rest: their replies are
// kept only in threads read here, and nobody elsewhere is tagged here.
// Last, on a person's own profile, what they liked: theirs alone, as on
// Bluesky (the user, 2026-11-18).
const personTabs = (actor, featureList, withLikes = false) => {
  if (!utils.node.isPerson(actor) || !featureList.includes('feed')) {
    return featureList;
  }
  const withReposts = featureList.flatMap((tab) => {
    return tab === 'feed' ? ['feed', 'reposts'] : [tab];
  });
  if (utils.federation.isRemote(actor)) {
    return withReposts;
  }
  return [
    ...withReposts,
    'feeds',
    'replies',
    'tagged',
    ...(withLikes ? ['likes'] : []),
  ];
};

export default personTabs;
