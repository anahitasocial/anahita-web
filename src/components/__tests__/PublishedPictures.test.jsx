/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import { vi } from 'vitest';

import create from '../../api/create';
import photoFiles from '../../utils/photoFiles';
import PhotoFilesEditor from '../PhotoFilesEditor';

vi.mock('axios', () => {
  return { default: { patch: vi.fn(() => { return Promise.resolve({ data: {} }); }) } };
});

vi.mock('../../api', () => {
  return { default: { photos: { upload: vi.fn() } } };
});

// A published photo post's pictures are final (the user, 2026-12-07): what
// each shows and where its subject is change, not which there are nor their
// order.
describe('a published post’s pictures', () => {
  const post = {
    id: 40,
    files: [
      { id: 'ops.jpg', altText: 'Ops', urls: { small: { url: 'ops-s.jpg' } } },
      { id: 'promenade.jpg', altText: '', urls: { small: { url: 'promenade-s.jpg' } } },
    ],
  };

  it('go with an edit as files, in JSON, when they changed', () => {
    const pictures = photoFiles.toRequest(photoFiles.fromMedium(post));
    create('photos').edit({ id: 40, title: 'Ops', pictures });
    const [url, body] = axios.patch.mock.calls.at(-1);
    expect(url).toBe('/photos/40');
    expect(body.files.map((each) => { return each.id; })).toEqual(['ops.jpg', 'promenade.jpg']);
    expect(body.title).toBe('Ops');
    expect(body.pictures).toBeUndefined();
  });

  it('are left out, and the edit is a form, when they did not', () => {
    create('photos').edit({ id: 40, title: 'Ops', pictures: null });
    const [, body] = axios.patch.mock.calls.at(-1);
    expect(body).toBeInstanceOf(FormData);
    expect(body.has('pictures')).toBe(false);
  });

  it('are shown without adding, taking out or moving', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const box = document.createElement('div');
    document.body.appendChild(box);
    const root = createRoot(box);
    act(() => {
      root.render(
        <PhotoFilesEditor
          owner={{ id: 7 }}
          items={photoFiles.fromMedium(post)}
          onChange={() => {}}
          fixed
        />,
      );
    });
    const labels = [...box.querySelectorAll('button')].map((b) => {
      return b.getAttribute('aria-label') || b.textContent;
    });
    expect(labels.some((l) => { return /Remove this photo/.test(l); })).toBe(false);
    expect(labels.some((l) => { return /Move (earlier|later)/.test(l); })).toBe(false);
    expect(labels.some((l) => { return /Add/.test(l) && !/alt text/i.test(l); })).toBe(false);
    act(() => { root.unmount(); });
    box.remove();
  });
});
