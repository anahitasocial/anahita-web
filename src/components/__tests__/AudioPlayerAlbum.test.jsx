/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import AudioPlayer from '../AudioPlayer';
import i18n from '../../languages';

const album = {
  url: '/videos/7/files/audio.m4a',
  duration: 60,
  name: 'Dawn',
  recordings: [
    { name: 'Dawn', duration: 60, url: '/videos/7/files/audio-1.m4a' },
    { name: 'Noon on Ceres', duration: 95, url: '/videos/7/files/audio-2.m4a' },
    { name: 'Dusk', duration: 30, url: '/videos/7/files/audio-3.m4a' },
  ],
};

// THE RULE THIS GUARDS (the user, 2026-12-19, roadmap row 205): an audio
// album is one player with its recordings listed under it, each named,
// with its length; tapped, one is what plays; and shuffle is beside the
// player's settings. A sound alone has no list.
describe('an audio album in the player', () => {
  let box;
  let root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    window.HTMLMediaElement.prototype.play = vi.fn(() => { return Promise.resolve(); });
    window.HTMLMediaElement.prototype.pause = vi.fn();
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
  });

  const draw = (audio) => {
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <AudioPlayer audio={audio} title="Night sounds" />
        </ThemeProvider>,
      );
    });
  };

  it('lists its recordings with their lengths, the first playing', () => {
    draw(album);
    const list = box.querySelector(`[aria-label="${i18n.t('audio:player.recordings')}"]`);
    const rows = [...list.querySelectorAll('li')];
    expect(rows.map((row) => { return row.textContent; })).toEqual(['Dawn1:00', 'Noon on Ceres1:35', 'Dusk0:30']);
    expect(box.querySelector('audio').getAttribute('src')).toContain('audio-1.m4a');
    expect(rows[0].className).toContain('Mui-selected');
  });

  it('plays the one tapped', () => {
    draw(album);
    const rows = box.querySelectorAll('li');
    act(() => { rows[1].click(); });
    expect(box.querySelector('audio').getAttribute('src')).toContain('audio-2.m4a');
    expect(box.querySelectorAll('li')[1].className).toContain('Mui-selected');
    expect(window.HTMLMediaElement.prototype.play).toHaveBeenCalled();
    const play = box.querySelector(`[aria-label^="${i18n.t('videos:player.play')}"], [aria-label^="${i18n.t('videos:player.pause')}"]`);
    expect(play.getAttribute('aria-label')).toContain('Noon on Ceres');
  });

  it('shuffles when asked', () => {
    draw(album);
    const shuffle = box.querySelector(`[aria-label="${i18n.t('audio:player.shuffle')}"]`);
    expect(shuffle.getAttribute('aria-pressed')).toBe('false');
    act(() => { shuffle.click(); });
    expect(shuffle.getAttribute('aria-pressed')).toBe('true');
  });

  it('has no list for a sound alone', () => {
    draw({ url: '/videos/8/files/audio.m4a', duration: 20 });
    expect(box.querySelector('li')).toBe(null);
    expect(box.querySelector(`[aria-label="${i18n.t('audio:player.shuffle')}"]`)).toBe(null);
  });

  // THE RULE THIS GUARDS (the user, 2026-12-19, roadmap row 226): an
  // album's cover image is large across the top, never its author's
  // profile photo; how many and how long is said once; each recording has
  // its own picture, behind the play button while it plays.
  it('shows the cover image, the summary and each recording\'s picture', () => {
    const withArt = {
      ...album,
      cover: '/videos/7/files/cover.jpg',
      recordings: album.recordings.map((recording, at) => {
        return { ...recording, cover: at === 1 ? '/videos/7/files/cover-2.jpg' : undefined };
      }),
    };
    draw(withArt);
    const images = () => { return [...box.querySelectorAll('img')].map((img) => { return img.getAttribute('src'); }); };
    expect(images()[0]).toContain('/videos/7/files/cover.jpg');
    expect(box.textContent).toContain('3 recordings · 3:05');
    expect(images().some((src) => { return src.includes('cover-2.jpg'); })).toBe(true);
    // A recording with no picture of its own has the album's cover image.
    const rows = box.querySelectorAll('li');
    expect(rows[0].querySelector('img').getAttribute('src')).toContain('/videos/7/files/cover.jpg');
    expect(rows[1].querySelector('img').getAttribute('src')).toContain('cover-2.jpg');

    act(() => { box.querySelectorAll('li')[1].click(); });
    const behindPlay = box.querySelector('button[aria-label^="Pause"], button[aria-label^="Play"]')
      .parentElement.querySelector('img');
    expect(behindPlay.getAttribute('src')).toContain('cover-2.jpg');
  });

  it('has no cover image when its picture is only its author\'s photo', () => {
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <AudioPlayer audio={album} post={{ author: { id: 5, imageUrl: { large: { url: '/a.jpg' } } } }} />
        </ThemeProvider>,
      );
    });
    // The author's photo behind the play button at most: no cover image
    // above it.
    expect(box.querySelectorAll('img').length).toBeLessThanOrEqual(1);
  });
});
