/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { MemoryRouter } from 'react-router-dom';

import PhotoViews, { columnsOf } from '../PhotoViews';
import usePhotoView, {
  CAROUSEL, GRID, MASONRY,
} from '../usePhotoView';
import PhotoViewToggle from '../../../../components/PhotoViewToggle';
import { slidesOf } from '../../../../components/PhotoSlideshow';

// A post of several photos, on its own page (roadmap row 66; the user,
// 2026-12-07): the carousel, Masonry or Grid, one choice for all,
// and a slide show.
describe('a photo post’s views', () => {
  let box;
  let root;

  const post = {
    id: 70,
    title: 'Ceres Station',
    files: ['ceres', 'tycho', 'eros', 'ganymede', 'callisto'].map((name, at) => {
      return {
        id: `${name}.jpg`,
        altText: at === 1 ? 'Tycho Station from the dock' : '',
        width: 1200,
        height: at % 2 ? 800 : 1600,
        urls: { large: { url: `${name}-l.jpg` }, medium: { url: `${name}-m.jpg` } },
      };
    }),
  };

  const draw = (element) => {
    act(() => {
      root.render(
        <MemoryRouter>
          <ThemeProvider theme={createTheme()}>{element}</ThemeProvider>
        </MemoryRouter>,
      );
    });
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.localStorage.clear();
    window.matchMedia = () => {
      return {
        matches: true,
        media: '',
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
      };
    };
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
    delete window.matchMedia;
    vi.restoreAllMocks();
  });

  it('deals the photos into columns in turn, so they read across each row', () => {
    expect(columnsOf(5, 3)).toEqual([[0, 3], [1, 4], [2]]);
    expect(columnsOf(2, 3)).toEqual([[0], [1], []]);
  });

  it('starts in the carousel, and keeps the choice for every photo post', () => {
    let seen;
    const Probe = () => {
      seen = usePhotoView();
      return null;
    };
    draw(<Probe />);
    expect(seen.view).toBe(CAROUSEL);
    act(() => { seen.chooseView(MASONRY); });
    expect(seen.view).toBe(MASONRY);
    act(() => { root.unmount(); });
    root = createRoot(box);
    draw(<Probe />);
    expect(seen.view).toBe(MASONRY);
  });

  it('shows the carousel to somebody who chose Stacked, now gone', () => {
    let seen;
    const Probe = () => {
      seen = usePhotoView();
      return null;
    };
    window.localStorage.setItem('photo.view', 'stacked');
    draw(<Probe />);
    expect(seen.view).toBe(CAROUSEL);
  });

  it('shows every photo in its order, each opening the light box at itself', () => {
    [MASONRY, GRID].forEach((view) => {
      const onOpen = vi.fn();
      draw(<PhotoViews medium={post} view={view} onOpen={onOpen} />);
      const items = [...box.querySelectorAll('[role="listitem"]')];
      expect(items).toHaveLength(5);
      const places = items.map((item) => { return Number(item.getAttribute('aria-posinset')); });
      expect([...places].sort()).toEqual([1, 2, 3, 4, 5]);
      const fourth = items.find((item) => { return item.getAttribute('aria-posinset') === '4'; });
      act(() => { fourth.querySelector('button').click(); });
      expect(onOpen).toHaveBeenCalledWith(3);
    });
  });

  it('cuts squares in a grid, and keeps each photo’s own shape in the others', () => {
    draw(<PhotoViews medium={post} view={GRID} />);
    expect(box.querySelector('[aria-posinset="2"]').style.aspectRatio).toBe('1');
    draw(<PhotoViews medium={post} view={MASONRY} />);
    expect(box.querySelector('[aria-posinset="2"]').style.aspectRatio).toBe('1.5');
  });

  it('chooses a view, and offers the slide show apart', () => {
    const onChoose = vi.fn();
    const onSlideshow = vi.fn();
    draw(<PhotoViewToggle view={CAROUSEL} onChoose={onChoose} onSlideshow={onSlideshow} />);
    const pressed = box.querySelector('[aria-pressed="true"]');
    expect(pressed.getAttribute('aria-label')).toBe('Carousel');
    act(() => { box.querySelector('[aria-label="Grid"]').click(); });
    expect(onChoose).toHaveBeenCalledWith(GRID);
    act(() => { box.querySelector('[aria-label="Slide show"]').click(); });
    expect(onSlideshow).toHaveBeenCalled();
    expect(box.querySelectorAll('[role="group"] button')).toHaveLength(3);
  });

  it('shows each photo large in the slide show, with what it shows', () => {
    const slides = slidesOf(post);
    expect(slides).toHaveLength(5);
    expect(slides[1].src.endsWith('tycho-l.jpg')).toBe(true);
    expect(slides[1].description).toBe('Tycho Station from the dock');
    expect(slides[0].title).toBe('Ceres Station');
  });
});
