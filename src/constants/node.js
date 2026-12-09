export default {
  TYPES: {
    ACTOR: [
      'node.actor.group-service.group.v1',
      'node.actor.person-service.person.v1',
    ],
    // Every kind of post there is: notes, articles and topics are
    // text-service's. The PHP application's names (note-service and the
    // rest) were here, and left Get notifications and Who can reply out of
    // every post's menu but a photo's.
    MEDIUM: [
      'node.medium.text-service.note.v1',
      'node.medium.text-service.article.v1',
      'node.medium.text-service.topic.v1',
      'node.medium.photo-service.photo.v1',
      'node.medium.video-service.video.v1',
      // A sound, made by video-service as a video is (roadmap row 137).
      'node.medium.video-service.audio.v1',
      // Posts gathered, in order (roadmap row 66).
      'node.medium.curation-service.collection.v1',
      // Posts each with a date, read down a line of dates.
      'node.medium.curation-service.timeline.v1',
    ],
    FEED: [
      'node.base.feed-service.repost.v1',
    ],
  },
  SERVICES: {
    ACTOR: [
      'group-service',
      'person-service',
    ],
    MEDIUM: [
      'text-service',
      'photo-service',
      'video-service',
      'curation-service',
    ],
  },
};
