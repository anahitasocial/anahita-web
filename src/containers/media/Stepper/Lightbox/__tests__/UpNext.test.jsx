/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import PlaylistContext from '../../playlistContext';
import UpNext, { UpNextLine, UpNextPanel, nameOf } from '../UpNext';

const amos = { id: 9, name: 'Amos Burton', alias: 'amos' };
const video = {
  id: 1, title: 'Ceres at dawn', author: amos, video: { duration: 65, poster: 'poster.jpg' },
};
const sound = {
  id: 2, content: 'The drive humming on the Rocinante', author: amos, audio: { url: 'a.m4a', duration: 30 },
};
const album = {
  id: 3,
  author: amos,
  audio: {
    url: 'b.m4a',
    duration: 60,
    recordings: [{ name: 'Tycho', duration: 60, url: 'b1' }, { name: 'Eros', duration: 40, url: 'b2' }],
  },
};

// THE RULE THIS GUARDS (the user, 2026-12-24, roadmap row 245): Up next
// lists a collection's audio and video posts, numbered, the one playing
// marked; each plays when chosen; Shuffle, folding to one line and ✕.
describe('Up next', () => {
  let box;
  let root;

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

  const draw = (overrides = {}) => {
    const value = {
      title: 'Belt songs',
      ids: [1, 2, 3],
      byId: { 1: video, 2: sound, 3: album },
      currentId: 2,
      shuffled: false,
      folded: false,
      ended: vi.fn(),
      playAt: vi.fn(),
      shuffle: vi.fn(),
      fold: vi.fn(),
      stop: vi.fn(),
      ...overrides,
    };
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <PlaylistContext.Provider value={value}>
            <UpNext />
          </PlaylistContext.Provider>
        </ThemeProvider>,
      );
    });
    return value;
  };
  const rows = () => { return [...box.querySelectorAll('.MuiListItemButton-root')]; };

  it('shows nothing outside a playlist', () => {
    act(() => {
      root.render(<ThemeProvider theme={createTheme()}><UpNext /></ThemeProvider>);
    });
    expect(box.textContent).toBe('');
  });

  it('lists them numbered, the one playing marked, with how long each plays', () => {
    draw();
    expect(box.textContent).toContain('Belt songs');
    expect(rows().length).toBe(3);
    expect(rows()[0].textContent).toContain('1');
    expect(rows()[0].textContent).toContain('Ceres at dawn');
    expect(rows()[0].textContent).toContain('1:05');
    expect(rows()[1].getAttribute('aria-current')).toBe('true');
    expect(rows()[2].textContent).toContain('1:40');
  });

  it('names a post by its title, its words, its first recording', () => {
    expect(nameOf(video)).toBe('Ceres at dawn');
    expect(nameOf(sound)).toBe('The drive humming on the Rocinante');
    expect(nameOf(album)).toBe('Tycho');
  });

  it('plays the one chosen', () => {
    const value = draw();
    act(() => { rows()[2].click(); });
    expect(value.playAt).toHaveBeenCalledWith(3);
  });

  it('shuffles, folds and stops', () => {
    const value = draw();
    act(() => { box.querySelector('button[aria-label="Shuffle"]').click(); });
    expect(value.shuffle).toHaveBeenCalledWith(true);
    act(() => { box.querySelector('button[aria-label="Hide the list"]').click(); });
    expect(value.fold).toHaveBeenCalledWith(true);
    act(() => { box.querySelector('button[aria-label="Stop playing"]').click(); });
    expect(value.stop).toHaveBeenCalled();
  });

  it('folded, says what comes next in one line', () => {
    draw({ folded: true });
    expect(rows().length).toBe(0);
    expect(box.textContent).toContain('Up next: Tycho');
    draw({ folded: true, currentId: 3 });
    expect(box.textContent).toContain('Last in the list');
  });

  // On a mobile, the list open under the video until ✕ folds it to a line,
  // which opens it again.
  const drawMobile = (part, extra = {}) => {
    const value = {
      title: 'Belt songs', ids: [1, 2, 3], byId: { 1: video, 2: sound, 3: album }, currentId: 1, folded: false, fold: vi.fn(), shuffle: vi.fn(), playAt: vi.fn(), stop: vi.fn(), ...extra,
    };
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <PlaylistContext.Provider value={value}>
            {part}
          </PlaylistContext.Provider>
        </ThemeProvider>,
      );
    });
    return value;
  };

  it('on a mobile, folds the open list with ✕, not stopping', () => {
    const value = drawMobile(<UpNextPanel fill />);
    expect(box.querySelectorAll('.MuiListItemButton-root').length).toBe(3);
    // Where it is in the list, the full-screen bar not saying it.
    expect(box.querySelector('h2').parentNode.textContent).toContain('1 / 3');
    expect(box.querySelector('img').getAttribute('loading')).toBe('lazy');
    act(() => { box.querySelector('button[aria-label="Close"]').click(); });
    expect(value.fold).toHaveBeenCalledWith(true);
    expect(value.stop).not.toHaveBeenCalled();
  });

  it('above the post, says no position: the bar says it', () => {
    drawMobile(<UpNextPanel />, { currentId: 2 });
    expect(box.querySelector('h2').parentNode.textContent).not.toContain('2 / 3');
  });

  it('on a mobile, folded, says what comes next in a line that opens the list', () => {
    const value = drawMobile(<UpNextLine />, { folded: true });
    const line = box.querySelector('button[aria-expanded="false"]');
    expect(line.textContent).toBe('Up next: The drive humming on the Rocinante');
    act(() => { line.click(); });
    expect(value.fold).toHaveBeenCalledWith(false);
  });
});
