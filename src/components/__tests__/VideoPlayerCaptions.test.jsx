/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';

import api from '../../api/videos';
import VideoPlayer from '../VideoPlayer';
import { captionLabel } from '../useCaptionTracks';

vi.mock('../../api/videos', () => {
  return {
    default: {
      captions: vi.fn(),
    },
  };
});

// A video's captions or subtitles (roadmap row 231): each read by the app,
// given to the player at an address of the page's own, and offered by the
// browser's CC button. One that cannot be read is left out.
describe('VideoPlayer captions', () => {
  let box;
  let root;
  const made = [];

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    let n = 0;
    URL.createObjectURL = vi.fn(() => {
      n += 1;
      return `blob:here/${n}`;
    });
    URL.revokeObjectURL = vi.fn((src) => { made.push(src); });
    api.captions.mockImplementation((url) => {
      if (url.endsWith('captions-3.vtt')) {
        return Promise.reject(new Error('gone'));
      }
      return Promise.resolve({ data: new Blob(['WEBVTT\n'], { type: 'text/vtt' }) });
    });
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
  });

  const video = {
    width: 1280,
    height: 720,
    files: [{ height: 720, width: 1280, url: '/videos/42/files/720.mp4' }],
    captions: [
      { lang: 'en', label: 'English SDH', url: '/videos/42/files/captions-1.vtt' },
      { lang: 'fr', url: '/videos/42/files/captions-2.vtt' },
      { url: '/videos/42/files/captions-3.vtt' },
    ],
  };

  it('gives the player a track for each that could be read', async () => {
    await act(async () => {
      root.render(<VideoPlayer video={video} title="Sunset" />);
    });
    const tracks = [...box.querySelectorAll('video track')];
    expect(tracks.map((track) => { return track.getAttribute('src'); })).toEqual(['blob:here/1', 'blob:here/2']);
    expect(tracks[0].getAttribute('kind')).toBe('subtitles');
    expect(tracks[0].getAttribute('label')).toBe('English SDH');
    expect(tracks[1].getAttribute('srclang')).toBe('fr');
    expect(box.querySelector('video').hasAttribute('crossorigin')).toBe(false);
  });

  it('lets the addresses go when the video goes', async () => {
    await act(async () => {
      root.render(<VideoPlayer video={video} title="Sunset" />);
    });
    act(() => { root.unmount(); });
    expect(made).toEqual(expect.arrayContaining(['blob:here/1', 'blob:here/2']));
    root = createRoot(box);
  });

  it('names a track by its language, or as captions when nobody said', () => {
    expect(captionLabel({ label: 'Director' }, 'en')).toBe('Director');
    expect(captionLabel({ lang: 'fr' }, 'en')).toBe('French');
    expect(captionLabel({ lang: 'fr' }, 'fr')).toBe('Français');
    expect(captionLabel({}, 'en')).toBe('Captions');
  });
});
