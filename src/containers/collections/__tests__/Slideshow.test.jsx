import { slidesOf } from '../Slideshow';

const picture = (name, camera = null) => {
  return {
    altText: name,
    width: 800,
    height: 600,
    camera,
    urls: {
      medium: { url: `https://example.org/${name}-medium.jpg` },
      large: { url: `https://example.org/${name}-large.jpg` },
    },
  };
};

describe('an album’s slides', () => {
  const tycho = {
    id: 4,
    title: 'Tycho Station',
    content: 'The **ring** from the docks',
    createdAt: '2026-11-20T18:00:00Z',
    files: [picture('ring', { takenAt: '2026-11-02T09:30:00' }), picture('docks')],
  };
  const ganymede = { id: 5, createdAt: '2026-11-21T18:00:00Z', files: [picture('greenhouse')] };

  it('are every picture, large, in order', () => {
    expect(slidesOf([tycho, ganymede]).map((slide) => { return [slide.key, slide.src]; })).toEqual([
      ['4-0', 'https://example.org/ring-large.jpg'],
      ['4-1', 'https://example.org/docks-large.jpg'],
      ['5-0', 'https://example.org/greenhouse-large.jpg'],
    ]);
  });

  it('say the post’s title and words, plain, with each picture', () => {
    const [ring, docks] = slidesOf([tycho]);
    expect(ring).toMatchObject({ title: 'Tycho Station', description: 'The ring from the docks', alt: 'ring' });
    expect(docks).toMatchObject({ title: 'Tycho Station', description: 'The ring from the docks', alt: 'docks' });
  });

  it('date a photo by when it was taken, else when it was posted', () => {
    const [ring, docks] = slidesOf([tycho]);
    expect(ring.date).toMatch(/2026/);
    expect(ring.date).toMatch(/2/);
    expect(ring.date).not.toEqual(docks.date);
    expect(slidesOf([{ ...ganymede, createdAt: undefined }])[0].date).toBe('');
  });

  it('are none for nothing', () => {
    expect(slidesOf(null)).toEqual([]);
  });
});
