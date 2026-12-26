/* global globalThis, Element */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import PhotoSlideshow, { slidesOf } from '../PhotoSlideshow';

// THE RULE THIS GUARDS (the user, 2026-12-13): a size the API lists is not
// always one it stored. A photo from 2009 has no 'large', and the slide
// show, as the light box, shows the next size down, not a broken image.
describe('a photo with no large copy, in the slide show', () => {
  let box;
  let root;
  let RealImage;
  // What the server has: no large of the old photo.
  const missing = new Set(['/old-l.jpg']);

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    RealImage = window.Image;
    // An Image that loads, or fails, a moment after its address is set.
    window.Image = class {
      set src(url) {
        this.url = url;
        setTimeout(() => {
          const path = new URL(url).pathname;
          if (missing.has(path)) {
            if (this.onerror) this.onerror();
          } else if (this.onload) {
            this.onload();
          }
        }, 0);
      }

      get src() { return this.url; }
    };
    // jsdom has no scrolling; the slide show's row is scrolled to its photo.
    Element.prototype.scrollTo = Element.prototype.scrollTo || (() => {});
    window.matchMedia = window.matchMedia || vi.fn(() => {
      return { matches: false, addEventListener: () => {}, removeEventListener: () => {} };
    });
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
    window.Image = RealImage;
    document.body.innerHTML = '';
  });

  const post = {
    id: 2880,
    title: '',
    files: [{
      id: 'old.jpg',
      urls: {
        large: { url: '/old-l.jpg' },
        medium: { url: '/old-m.jpg' },
        original: { url: '/old-o.jpg' },
      },
    }],
  };

  it('lists its sizes from large down', () => {
    const [slide] = slidesOf(post);
    expect(slide.srcs.map((url) => { return new URL(url).pathname; }))
      .toEqual(['/old-l.jpg', '/old-m.jpg', '/old-o.jpg']);
  });

  it('shows the medium where the large is missing', async () => {
    await act(async () => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <PhotoSlideshow medium={post} onClose={() => {}} />
        </ThemeProvider>,
      );
    });
    await act(async () => {
      await new Promise((done) => { setTimeout(done, 20); });
    });
    const shown = [...document.querySelectorAll('img')].map((img) => {
      return new URL(img.src).pathname;
    });
    expect(shown).toContain('/old-m.jpg');
    expect(shown).not.toContain('/old-l.jpg');
  });
});
