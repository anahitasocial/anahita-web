import { kindOf } from '../Citations';

describe('what kind of post a citing post is', () => {
  it('is named in a word, by its kind', () => {
    expect(kindOf({ id: 1, type: 'node.medium.anthology-service.album.v1' })).toBe('Album');
    expect(kindOf({ id: 2, type: 'node.medium.anthology-service.collection.v1' })).toBe('Collection');
    expect(kindOf({ id: 3, type: 'node.medium.text-service.article.v1' })).toBe('Article');
  });

  it('is Audio for a sound, kept as a video is', () => {
    expect(kindOf({ id: 4, type: 'node.medium.video-service.video.v1', audio: { id: 9 } })).toBe('Audio');
  });

  it('is nothing for what it cannot tell', () => {
    expect(kindOf(null)).toBe('');
    expect(kindOf({ id: 5, type: 'node.actor.person-service.person.v1' })).toBe('');
  });
});
