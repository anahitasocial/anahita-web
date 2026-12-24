/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import AudioPlayer from '../../AudioPlayer';
import NowPlaying from '../NowPlaying';
import SharedPlayer, { useSharedPlayer } from '../SharedPlayer';

const post = {
  id: 7,
  type: 'node.medium.video-service.audio.v1',
  title: 'Night sounds',
  author: { id: 5, name: 'Naomi Nagata', alias: 'naomi' },
  audio: {
    url: '/videos/7/files/audio.m4a',
    duration: 60,
    recordings: [
      { name: 'Dawn', duration: 60, url: '/videos/7/files/audio-1.m4a' },
      { name: 'Dusk', duration: 30, url: '/videos/7/files/audio-2.m4a' },
    ],
  },
};

// THE RULE THIS GUARDS (the user, 2026-12-19, roadmap row 226): a post's
// sound plays in one player for the whole app, shown in a bar at the
// bottom of the screen that stays from page to page; the post's own player
// shows it while it is the one playing; and ✕ stops it and closes the bar.
describe('the app\'s one player', () => {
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

  const draw = () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <ThemeProvider theme={createTheme()}>
            <SharedPlayer>
              <AudioPlayer audio={post.audio} post={post} title={post.title} />
              <NowPlaying />
            </SharedPlayer>
          </ThemeProvider>
        </MemoryRouter>,
      );
    });
  };
  const bar = () => { return box.querySelector('section[aria-label="Now playing"]'); };
  const audios = () => { return box.querySelectorAll('audio'); };

  it('shows nothing until something plays', () => {
    draw();
    expect(bar()).toBe(null);
    expect(audios().length).toBe(0);
  });

  it('plays a post in the bar, and the post shows it', () => {
    draw();
    act(() => { box.querySelector('button[aria-label^="Play"]').click(); });
    expect(audios().length).toBe(1);
    expect(audios()[0].getAttribute('src')).toContain('audio-1.m4a');
    expect(window.HTMLMediaElement.prototype.play).toHaveBeenCalled();
    act(() => { audios()[0].dispatchEvent(new Event('play')); });
    expect(bar().textContent).toContain('Dawn');
    expect(bar().textContent).toContain('Naomi Nagata');
    expect(box.querySelector('button[aria-label="Pause: Dawn"]')).not.toBe(null);
  });

  it('goes on to the next from the bar, the post marking it', () => {
    draw();
    act(() => { box.querySelector('button[aria-label^="Play"]').click(); });
    act(() => { bar().querySelector('button[aria-label="Next"]').click(); });
    expect(audios()[0].getAttribute('src')).toContain('audio-2.m4a');
    expect(bar().textContent).toContain('Dusk');
    expect(box.querySelectorAll('li')[1].className).toContain('Mui-selected');
  });

  it('stops and closes with ✕', () => {
    draw();
    act(() => { box.querySelector('button[aria-label^="Play"]').click(); });
    act(() => { bar().querySelector('button[aria-label="Stop and close"]').click(); });
    expect(bar()).toBe(null);
    expect(audios().length).toBe(0);
    expect(document.documentElement.style.getPropertyValue('--now-playing-height')).toBe('0px');
  });

  // Never a blank square: a recording with no picture of its own shows the
  // album's cover image in the bar.
  it('shows the album\'s cover image for a recording with none', () => {
    const withCover = { ...post, audio: { ...post.audio, cover: '/videos/7/files/cover.jpg' } };
    act(() => {
      root.render(
        <MemoryRouter>
          <ThemeProvider theme={createTheme()}>
            <SharedPlayer>
              <AudioPlayer audio={withCover.audio} post={withCover} title={withCover.title} />
              <NowPlaying />
            </SharedPlayer>
          </ThemeProvider>
        </MemoryRouter>,
      );
    });
    act(() => { box.querySelector('button[aria-label^="Play"]').click(); });
    expect(bar().querySelector('img').getAttribute('src')).toContain('/videos/7/files/cover.jpg');
  });

  // A playlist (roadmap row 245) goes on when a post has played to its
  // end: an album after its last recording, not after each one.
  it('tells when a post has played to its end', () => {
    const ended = vi.fn();
    const Listener = () => {
      const shared = useSharedPlayer();
      React.useEffect(() => { return shared.whenPostEnds(ended); }, []);
      return null;
    };
    act(() => {
      root.render(
        <MemoryRouter>
          <ThemeProvider theme={createTheme()}>
            <SharedPlayer>
              <AudioPlayer audio={post.audio} post={post} title={post.title} />
              <Listener />
            </SharedPlayer>
          </ThemeProvider>
        </MemoryRouter>,
      );
    });
    act(() => { box.querySelector('button[aria-label^="Play"]').click(); });
    act(() => { audios()[0].dispatchEvent(new Event('ended')); });
    expect(ended).not.toHaveBeenCalled();
    expect(audios()[0].getAttribute('src')).toContain('audio-2.m4a');
    act(() => { audios()[0].dispatchEvent(new Event('ended')); });
    expect(ended).toHaveBeenCalledTimes(1);
    expect(ended.mock.calls[0][0].id).toBe(7);
  });
});
