import { albumStateOf, preparingOf, preparingWords } from '../Video/useVideoUpload';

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

// THE RULE THIS GUARDS (the user, 2026-12-19, roadmap row 226): while what
// was sent is made, how far it has got is said, never a wait that looks
// the same whether work goes on or not.
describe('preparingOf', () => {
  it('says the percent of one being made', () => {
    expect(preparingOf([{ status: 'processing', progress: 45 }])).toMatchObject({
      percent: 45, done: 0, count: 1, waiting: false, stalled: false,
    });
  });

  it('says one waits its turn, and one that has stopped moving', () => {
    expect(preparingOf([{ status: 'processing', progress: 0, waiting: true }]).waiting).toBe(true);
    expect(preparingOf([{ status: 'processing', progress: 30, stalled: true }]).stalled).toBe(true);
  });

  it('counts an album\'s recordings made, the whole its percent', () => {
    const now = preparingOf([
      { status: 'made' },
      { status: 'made' },
      { status: 'processing', progress: 50 },
      { status: 'processing', progress: 0, waiting: true },
    ]);
    expect(now).toMatchObject({
      done: 2, count: 4, percent: 63, waiting: false,
    });
  });
});

describe('preparingWords', () => {
  it('words each', () => {
    expect(preparingWords({ kind: 'audio', preparing: { percent: 45, count: 1 } })).toContain('45');
    expect(preparingWords({ kind: 'audio', preparing: { count: 1, waiting: true } })).toBe('Waiting its turn');
    expect(preparingWords({ kind: 'audio', preparing: { count: 7, done: 3 } })).toContain('3 of 7');
    expect(preparingWords({ kind: 'video', preparing: { count: 1, stalled: true } })).toMatch(/longer than usual/);
  });
});
