/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import CaptionFiles from '../CaptionFiles';

const file = (name, size) => {
  const made = new File(['WEBVTT'], name);
  Object.defineProperty(made, 'size', { value: size });
  return made;
};

// Roadmap row 231: each caption file with its language and a way to take
// it off; one larger than where the post goes takes says so before it is
// sent, Bluesky's 20,000 bytes where it goes there.
describe('CaptionFiles', () => {
  let box;
  let root;
  const captions = [
    { key: 'a', file: file('holden.en.vtt', 30000), lang: 'en' },
    { key: 'b', file: file('naomi.fr.srt', 4000), lang: 'fr' },
  ];

  const draw = (props) => {
    act(() => {
      root.render(
        <CaptionFiles captions={captions} onLanguage={vi.fn()} onRemove={vi.fn()} {...props} />,
      );
    });
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
  });

  it('shows each with its language, and one too large for Bluesky', () => {
    draw({ maxBytes: 20000 });
    expect(box.textContent).toContain('holden.en.vtt');
    expect(box.textContent).toContain('FR');
    const alerts = box.querySelectorAll('[role="alert"]');
    expect(alerts).toHaveLength(1);
    expect(alerts[0].textContent).toContain('Bluesky');
  });

  it('says nothing where the post goes nowhere that takes less', () => {
    draw({ maxBytes: 1024 * 1024 });
    expect(box.querySelectorAll('[role="alert"]')).toHaveLength(0);
  });

  it('takes one off', () => {
    const onRemove = vi.fn();
    draw({ maxBytes: 20000, onRemove });
    act(() => { box.querySelector('[aria-label="Remove naomi.fr.srt"]').click(); });
    expect(onRemove).toHaveBeenCalledWith(1);
  });
});
