import hasPicture from '../hasPicture';

describe('what the lightbox shows a post as', () => {
  it('has a picture pane for a photo or a video, and a card to read for words alone', () => {
    const photo = { id: 1, type: 'node.medium.photo-service.photo.v1', files: [{ id: 9, filename: 'a.jpg' }] };
    const note = { id: 2, type: 'node.medium.text-service.note.v1', content: 'Ceres' };
    const video = { id: 3, type: 'node.medium.video-service.video.v1', video: { poster: 'p.jpg' } };
    expect(hasPicture(photo)).toBe(true);
    expect(hasPicture(video)).toBe(true);
    expect(hasPicture(note)).toBe(false);
    expect(hasPicture(null)).toBe(false);
  });
});
