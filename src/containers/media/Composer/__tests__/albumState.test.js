import { albumStateOf } from '../Video/useVideoUpload';

const names = ['Dawn', 'Noon', 'Dusk'];

// THE RULE THIS GUARDS (the user, 2026-12-19, roadmap row 205): an audio
// album is posted once any of its uploads is, the recordings that failed
// left out and named; it fails only when none can be posted; and it is on
// its way while any is.
describe('albumStateOf', () => {
  it('is posted with those that failed named', () => {
    const now = albumStateOf([
      { id: 'a', status: 'ready', nodeId: 7 },
      { id: 'b', status: 'failed', error: 'not_a_video' },
      { id: 'c', status: 'ready', nodeId: 7 },
    ], names);
    expect(now.phase).toBe('ready');
    expect(now.upload.nodeId).toBe(7);
    expect(now.left).toEqual(['Noon']);
  });

  it('is posted though its first failed', () => {
    const now = albumStateOf([
      { id: 'a', status: 'failed', error: 'too_long' },
      { id: 'b', status: 'ready', nodeId: 8 },
    ], names);
    expect(now.phase).toBe('ready');
    expect(now.left).toEqual(['Dawn']);
  });

  it('is on its way while any is being made or waits for the rest', () => {
    expect(albumStateOf([
      { id: 'a', status: 'made' },
      { id: 'b', status: 'processing' },
    ], names).phase).toBe('processing');
    expect(albumStateOf([
      { id: 'a', status: 'assembling' },
      { id: 'b', status: 'failed' },
    ], names).phase).toBe('processing');
  });

  it('fails when none can be posted, saying why the first did', () => {
    const now = albumStateOf([
      { id: 'a', status: 'failed', error: 'too_long' },
      { id: 'b', status: 'cancelled' },
    ], names);
    expect(now.phase).toBe('failed');
    expect(now.upload.error).toBe('too_long');
  });
});
