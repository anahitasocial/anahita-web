export default {
  story: {
    title: 'Stories',
    description: 'Share ephemeral updates with your followers.',
    addPermissions: {},
  },
  feed: {
    title: 'Feed',
    description: 'Receive updates from the people you follow, newest first.',
    addPermissions: {},
  },
  socialgraph: {
    title: 'Social Graph',
    description: 'See your social graph and manage your followers.',
    addPermissions: {
      title: 'Permissions',
      follower: 'Who can add a follower?',
      invite: 'Who can invite people to follow?',
      mention: 'Who can mention you?',
      tag: 'Who can tag you in photos and videos?',
    },
  },
  text: {
    title: 'Text',
    description: 'Text-based posts to share with your followers.',
    addPermissions: {
      title: 'Permissions',
      note: 'Who can post a note?',
      article: 'Who can post an article?',
      topic: 'Who can start a topic?',
      comment: 'Who can reply?',
      like: 'Who can like?',
    },
  },
  photo: {
    title: 'Photos',
    description: 'Share your photos with your followers.',
    addPermissions: {
      title: 'Permissions',
      photo: 'Who can post a photo?',
      comment: 'Who can reply?',
      like: 'Who can like?',
    },
  },
  curation: {
    title: 'Collections and timelines',
    description: 'Posts gathered and put in order.',
    addPermissions: {
      title: 'Permissions',
      collection: 'Who can make collections and add to them?',
      timeline: 'Who can make timelines and add to them?',
      comment: 'Who can reply?',
      like: 'Who can like?',
    },
  },
};
