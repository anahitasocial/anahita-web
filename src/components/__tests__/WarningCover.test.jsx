/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import { useWarning } from '../WarningCover';

// The reader's own choices for content warnings: Show for every kind.
vi.mock('../../utils/contentChoices', async (importOriginal) => {
  const real = await importOriginal();
  return {
    default: { ...real.default, useContentChoices: () => { return {}; } },
  };
});

const blur = [{
  id: 1, name: 'Orange Idiot', action: 'blur', words: ['Trump'],
}];
const preview = {
  url: 'https://news.example/story', title: 'A story', image: '/link-previews/1.jpg',
};
const photo = { files: [{ id: 9, filename: 'tycho.jpg' }] };

describe('useWarning, a Blur filter', () => {
  let box;
  let root;
  let state;

  // eslint-disable-next-line react/prop-types
  const Probe = ({ post }) => {
    state = useWarning(post);
    return null;
  };

  const read = (post) => {
    act(() => { root.render(<Probe post={post} />); });
    return state;
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    root = createRoot(box);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
  });

  // THE RULE THIS GUARDS: Blur on a post whose only picture is its link
  // preview covers the preview, not nothing (banu.io, 2026-12-14).
  it('covers a link preview alone when the post has no photos', () => {
    const got = read({ id: 1, filtered: blur, linkPreview: preview });
    expect(got.hidden).toBe(true);
    expect(got.byFilter).toBe(true);
    expect(got.previewOnly).toBe(true);
  });

  it('blurs the photos, and the preview with them, when it has some', () => {
    const got = read({
      id: 2, filtered: blur, linkPreview: preview, ...photo,
    });
    expect(got.hidden).toBe(true);
    expect(got.previewOnly).toBe(false);
  });

  it('leaves a post with no picture at all as it is', () => {
    const got = read({ id: 3, filtered: blur, linkPreview: { ...preview, image: '' } });
    expect(got.hidden).toBe(false);
    expect(got.previewOnly).toBe(false);
  });
});
