/* global globalThis, Element */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { MemoryRouter, useLocation } from 'react-router-dom';

import EmptyList from '../EmptyList';
import Masonry, { FixedColumns } from '../BreakpointMasonry';
import { useTabbedList } from '../SideTabs';
import useFeedView, {
  COLUMNS, STREAM, PROFILES, COLLECTIONS, EXPLORE, SUGGESTIONS,
} from '../../containers/feeds/useFeedView';
import usePhotoView, { CAROUSEL, GRID } from '../../containers/media/Read/usePhotoView';

describe('the views of a feed', () => {
  let box;
  let root;

  // At an address, `/` unless the test says; `routed` false for an element
  // that brings its own.
  const draw = (element, at = '/', routed = true) => {
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          {routed ? <MemoryRouter initialEntries={[at]}>{element}</MemoryRouter> : element}
        </ThemeProvider>,
      );
    });
  };

  // Drawn anew: a router keeps the address it was first given.
  const fresh = () => {
    act(() => { root.unmount(); });
    root = createRoot(box);
  };

  // Where the page is now.
  let where;
  const Where = () => {
    where = useLocation();
    return null;
  };

  // A window as wide as the test asks.
  const wide = (isWide) => {
    window.matchMedia = () => {
      return {
        matches: isWide,
        media: '',
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
      };
    };
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.localStorage.clear();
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

  describe('useFeedView', () => {
    let seen;
    const Probe = () => {
      seen = useFeedView();
      return null;
    };

    it('reads one post under another, with the tabs beside them, at first', () => {
      wide(true);
      draw(<Probe />);
      expect(seen.view).toBe(STREAM);
      expect(seen.sideTabs).toBe(true);
      expect(seen.columns).toBe(false);
    });

    it('starts in columns where the site chose them', () => {
      vi.stubEnv('REACT_APP_FEED_VIEW', 'columns');
      wide(true);
      draw(<Probe />);
      expect(seen.columns).toBe(true);
      vi.unstubAllEnvs();
    });

    it('keeps the viewer\'s one column over the site\'s columns', () => {
      vi.stubEnv('REACT_APP_FEED_VIEW', 'columns');
      window.localStorage.setItem('home.feedView', STREAM);
      wide(true);
      draw(<Probe />);
      expect(seen.view).toBe(STREAM);
      vi.unstubAllEnvs();
    });

    it('keeps the choice for next time', () => {
      wide(true);
      draw(<Probe />);
      act(() => { seen.chooseView(COLUMNS); });
      expect(seen.columns).toBe(true);
      expect(seen.sideTabs).toBe(false);

      act(() => { root.unmount(); });
      root = createRoot(box);
      draw(<Probe />);
      expect(seen.columns).toBe(true);
    });

    it('keeps the feeds\' choice apart from the profiles\'', () => {
      wide(true);
      let profile;
      const Profile = () => {
        profile = useFeedView(PROFILES);
        return null;
      };
      // Each on a page of its own, as they are.
      const both = (
        <>
          <MemoryRouter><Probe /></MemoryRouter>
          <MemoryRouter><Profile /></MemoryRouter>
        </>
      );
      draw(both, '/', false);
      act(() => { seen.chooseView(COLUMNS); });
      expect(seen.columns).toBe(true);
      expect(profile.columns).toBe(false);

      act(() => { root.unmount(); });
      root = createRoot(box);
      draw(both, '/', false);
      expect(seen.columns).toBe(true);
      expect(profile.view).toBe(STREAM);
    });

    it('opens a profile in the view its address asks for, and keeps the viewer\'s own', () => {
      wide(true);
      let profile;
      const Profile = () => {
        profile = useFeedView(PROFILES);
        return null;
      };
      window.localStorage.setItem('profile.feedView', STREAM);
      draw(<Profile />, '/?view=columns');
      expect(profile.columns).toBe(true);
      expect(window.localStorage.getItem('profile.feedView')).toBe(STREAM);
    });

    it('puts a profile\'s view chosen in the address, to be sent on', () => {
      wide(true);
      let profile;
      const Profile = () => {
        profile = useFeedView(PROFILES);
        return null;
      };
      draw(
        <>
          <Profile />
          <Where />
        </>,
        '/?tab=feed',
      );
      act(() => { profile.chooseView(COLUMNS); });
      expect(where.search).toBe('?tab=feed&view=columns');
      act(() => { profile.chooseView(STREAM); });
      expect(where.search).toBe('?tab=feed&view=one-column');
    });

    it('keeps Home\'s view out of the address: nobody else sees Home', () => {
      wide(true);
      window.localStorage.setItem('home.feedView', STREAM);
      draw(
        <>
          <Probe />
          <Where />
        </>,
        '/?feed=12&view=columns',
      );
      expect(seen.columns).toBe(false);
      act(() => { seen.chooseView(COLUMNS); });
      expect(seen.columns).toBe(true);
      expect(where.search).toBe('?feed=12&view=columns');
      act(() => { seen.chooseView(STREAM); });
      expect(where.search).toBe('?feed=12&view=columns');
      expect(window.localStorage.getItem('home.feedView')).toBe(STREAM);
    });

    it('reads a collection\'s and a timeline\'s own words, not a feed\'s', () => {
      wide(true);
      let view;
      const Collection = () => {
        view = useFeedView(COLLECTIONS).view;
        return null;
      };
      const Timeline = () => {
        view = useFeedView(COLLECTIONS, { dated: true }).view;
        return null;
      };
      draw(<Collection />, '/?view=masonry');
      expect(view).toBe(COLUMNS);
      fresh();
      draw(<Timeline />, '/?view=timeline');
      expect(view).toBe(COLUMNS);
      fresh();
      draw(<Collection />, '/?view=columns');
      expect(view).toBe(STREAM);
    });

    it('keeps Explore\'s and Recommendations\' apart from Home\'s, in columns first', () => {
      wide(true);
      window.localStorage.setItem('home.feedView', STREAM);
      let seenHere;
      const Explore = () => {
        seenHere = useFeedView(EXPLORE);
        return null;
      };
      const Suggestions = () => {
        seenHere = useFeedView(SUGGESTIONS);
        return null;
      };
      draw(
        <>
          <Explore />
          <Where />
        </>,
      );
      expect(seenHere.columns).toBe(true);
      act(() => { seenHere.chooseView(STREAM); });
      expect(seenHere.sideTabs).toBe(true);
      expect(where.search).toBe('?view=one-column');
      expect(window.localStorage.getItem('explore.feedView')).toBe(STREAM);
      fresh();
      draw(<Suggestions />);
      expect(seenHere.columns).toBe(true);
      expect(window.localStorage.getItem('suggestions.feedView')).toBe(null);
      fresh();
      draw(<Suggestions />, '/?view=one-column');
      expect(seenHere.sideTabs).toBe(true);
    });

    it('leaves the address alone in a dialog over a page', () => {
      wide(true);
      let view;
      const InDialog = () => {
        view = useFeedView(COLLECTIONS, { inAddress: false }).view;
        return null;
      };
      draw(<InDialog />, '/?view=masonry');
      expect(view).toBe(STREAM);
    });

    it('has neither on a narrow screen, whatever was chosen', () => {
      wide(false);
      window.localStorage.setItem('home.feedView', COLUMNS);
      draw(<Probe />);
      expect(seen.columns).toBe(false);
      expect(seen.sideTabs).toBe(false);
    });
  });

  describe('usePhotoView', () => {
    let photo;
    const Photo = () => {
      photo = usePhotoView();
      return null;
    };

    it('opens a photo post in the view its address asks for', () => {
      draw(<Photo />, '/?view=grid');
      expect(photo.view).toBe(GRID);
      expect(window.localStorage.getItem('photo.view')).toBe(null);
    });

    it('puts the view chosen in the address', () => {
      draw(
        <>
          <Photo />
          <Where />
        </>,
      );
      expect(photo.view).toBe(CAROUSEL);
      act(() => { photo.chooseView(GRID); });
      expect(where.search).toBe('?view=grid');
      expect(window.localStorage.getItem('photo.view')).toBe(GRID);
    });
  });

  describe('FixedColumns', () => {
    const cards = ['Picard', 'Riker', 'Troi', 'Data'].map((name) => {
      return <div key={name}>{name}</div>;
    });

    const columns = () => {
      return box.firstChild.children.length;
    };

    it('holds a list to the columns it is given, however wide the window', () => {
      draw(<FixedColumns count={2}><Masonry>{cards}</Masonry></FixedColumns>);
      expect(columns()).toBe(2);
    });

    it('holds a list to one', () => {
      draw(<FixedColumns count={1}><Masonry>{cards}</Masonry></FixedColumns>);
      expect(columns()).toBe(1);
      expect(box.textContent).toBe('PicardRikerTroiData');
    });
  });

  describe('useTabbedList', () => {
    let startList;
    const Probe = () => {
      const [listRef, start] = useTabbedList();
      startList = start;
      return <div ref={listRef} />;
    };

    // The list at `top` in the window, with the page scrolled by `scrollY`.
    const placed = (top, scrollY) => {
      vi.spyOn(window, 'scrollY', 'get').mockReturnValue(scrollY);
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top });
      window.scrollTo = vi.fn();
    };

    it('moves nothing while the list starts on the screen', () => {
      draw(<Probe />);
      placed(300, 200);
      startList();
      expect(window.scrollTo).not.toHaveBeenCalled();
    });

    it('starts the next list under the top bar from further down', () => {
      draw(<Probe />);
      placed(-1000, 1600);
      startList();
      expect(window.scrollTo).toHaveBeenCalledWith(0, 520);
    });
  });

  describe('EmptyList', () => {
    it('says there is nothing to show', () => {
      draw(<EmptyList />);
      expect(box.textContent).toBe('Nothing to show yet');
    });

    it('says what it is told to instead', () => {
      draw(<EmptyList>No events</EmptyList>);
      expect(box.textContent).toBe('No events');
    });

    it('draws the list\'s icon', () => {
      draw(<EmptyList icon={<svg data-testid="icon" />} />);
      expect(box.querySelector('[data-testid="icon"]')).not.toBeNull();
    });
  });
});
