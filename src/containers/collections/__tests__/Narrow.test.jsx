/* global globalThis, MouseEvent */
import React, { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import Narrow, { FIRST, NarrowDialog, Narrowed } from '../Narrow';
import {
  hasTags,
  keyOf,
  narrow,
  pinsOf,
  tagsOf,
  urlOf,
} from '../narrowing';

vi.mock('../../../api', () => {
  return { default: { collections: { browseItems: vi.fn() } } };
});

vi.mock('../../../actions', () => {
  return { default: { app: { alert: { error: vi.fn(), success: vi.fn() } } } };
});

// The map is leaflet's; here it says which pins it has.
vi.mock('../../../components/Maps', () => {
  return {
    // eslint-disable-next-line react/prop-types
    AnahitaMap: ({ locations }) => {
      // eslint-disable-next-line react/prop-types
      return <div data-map={locations.map((place) => { return place.name; }).join(',')} />;
    },
  };
});

const tycho = {
  id: 20, name: 'Tycho Station', alias: 'tycho-station', latitude: 1, longitude: 2,
};
const ceres = {
  id: 21, name: 'Ceres', alias: 'ceres', latitude: 3, longitude: 4,
};
const rocinante = { id: 10, name: 'Rocinante' };
const belter = { id: 11, name: 'belter' };
const naomi = { id: 5, name: 'Naomi Nagata', handle: 'naomi' };

const photo = (id, more) => {
  return {
    id,
    type: 'node.medium.photo-service.photo.v1',
    files: [{ id: id * 10, filename: `${id}.jpg` }],
    hashtags: [],
    locations: [],
    mentions: [],
    ...more,
  };
};

const posts = [
  photo(1, { hashtags: [rocinante, belter], locations: [tycho], mentions: [naomi] }),
  photo(2, { hashtags: [belter], locations: [ceres] }),
  photo(3, { hashtags: [belter, rocinante] }),
  {
    id: 4, type: 'node.medium.text-service.note.v1', hashtags: [], locations: [], mentions: [],
  },
];

const ids = (list) => { return list.map((each) => { return each.id; }); };

describe('narrowing a collection by its tags', () => {
  it('gathers each kind once, the most carried first, then the first met', () => {
    const tags = tagsOf(posts);
    expect(ids(tags.hashtags)).toEqual([11, 10]);
    expect(ids(tags.locations)).toEqual([20, 21]);
    expect(ids(tags.mentions)).toEqual([5]);
    expect(hasTags(tagsOf([posts[3]]))).toBe(false);
    expect(hasTags(tagsOf(null))).toBe(false);
  });

  it('keeps the posts that carry every tag chosen, in their order', () => {
    expect(ids(narrow(posts, new Set()))).toEqual([1, 2, 3, 4]);
    expect(ids(narrow(posts, new Set([keyOf('hashtags', belter)])))).toEqual([1, 2, 3]);
    expect(ids(narrow(posts, new Set([keyOf('hashtags', belter), keyOf('hashtags', rocinante)])))).toEqual([1, 3]);
    expect(ids(narrow(posts, new Set([keyOf('hashtags', rocinante), keyOf('locations', ceres)])))).toEqual([]);
  });

  it('never takes a hashtag for a location with the same id', () => {
    const odd = photo(9, { locations: [{ ...tycho, id: 10 }] });
    expect(ids(narrow([odd], new Set([keyOf('hashtags', rocinante)])))).toEqual([]);
  });

  it('pins the places of the posts that stay, and the ones chosen', () => {
    const all = tagsOf(posts).locations;
    const stay = narrow(posts, new Set([keyOf('mentions', naomi)]));
    expect(ids(pinsOf(stay, new Set(), all))).toEqual([20]);
    expect(ids(pinsOf([], new Set([keyOf('locations', ceres)]), all))).toEqual([21]);
  });

  it('leads to each tag\'s own page', () => {
    expect(urlOf('hashtags', { id: 1, name: 'BookRecommendation' })).toBe('/hashtags/bookrecommendation/');
    expect(urlOf('locations', tycho)).toBe('/locations/20-tycho-station/');
    expect(urlOf('mentions', { id: 2, name: 'Worf', handle: 'worf@ds9.example' })).toBe('/@worf@ds9.example/');
  });
});

describe('the Narrow choices', () => {
  let box;
  let root;

  // eslint-disable-next-line react/prop-types
  const Harness = ({ list }) => {
    const [chosen, setChosen] = useState(() => { return new Set(); });
    const shown = narrow(list, chosen);
    const total = list.length; // eslint-disable-line react/prop-types
    return (
      <MemoryRouter>
        <Narrow
          tags={tagsOf(list)}
          chosen={chosen}
          onChange={setChosen}
          shown={shown.length}
          total={total}
          posts={shown}
        />
      </MemoryRouter>
    );
  };

  const chip = (label) => {
    return [...box.querySelectorAll('[role="button"]')].find((each) => {
      return each.textContent === label;
    });
  };
  const line = () => { return box.querySelector('p').textContent; };
  const groups = () => {
    return [...box.querySelectorAll('[role="group"]')].map((each) => { return each.getAttribute('aria-label'); });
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

  it('draws a part only when it has something, and a map for two places or more', () => {
    act(() => { root.render(<Harness list={[posts[1], posts[2]]} />); });
    expect(groups()).toEqual(['Locations', 'Hashtags']);
    expect(box.querySelector('[data-map]')).toBeNull();

    act(() => { root.render(<Harness list={posts} />); });
    expect(groups()).toEqual(['Locations', 'Hashtags', 'Mentions']);
    expect(box.querySelector('[data-map]').dataset.map).toBe('Tycho Station,Ceres');
  });

  it('narrows by several chosen together, says how many stay, and clears', () => {
    act(() => { root.render(<Harness list={posts} />); });
    expect(line()).toBe('\u00a0');

    act(() => { chip('#belter').click(); });
    expect(chip('#belter').getAttribute('aria-pressed')).toBe('true');
    expect(line()).toBe('3 of 4 posts');

    act(() => { chip('#Rocinante').click(); });
    expect(line()).toBe('2 of 4 posts');
    // The map follows the posts that stay.
    expect(box.querySelector('[data-map]').dataset.map).toBe('Tycho Station');

    act(() => { chip('Ceres').click(); });
    expect(line()).toBe('No post has all of them');

    act(() => { chip('Ceres').click(); });
    expect(line()).toBe('2 of 4 posts');
  });

  it('shows the first few of a part, then More shows the rest in place', () => {
    const many = Array.from({ length: FIRST + 3 }, (_, i) => {
      return photo(100 + i, { hashtags: [{ id: 1000 + i, name: `tag${i}` }] });
    });
    act(() => { root.render(<Harness list={many} />); });
    expect(box.querySelectorAll('[role="group"] [role="button"]').length).toBe(FIRST + 1);
    act(() => { chip('More').click(); });
    expect(box.querySelectorAll('[role="group"] [role="button"]').length).toBe(FIRST + 3);
    expect(chip('More')).toBeUndefined();
  });

  it('opens a chip\'s menu with View on its context menu, choosing nothing', () => {
    act(() => { root.render(<Harness list={posts} />); });
    act(() => {
      chip('Naomi Nagata').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
    });
    const view = [...document.querySelectorAll('[role="menuitem"]')].find((each) => { return each.textContent === 'View'; });
    expect(view).toBeDefined();
    expect(line()).toBe('\u00a0');
  });
});

describe('the Narrow dialog and what is chosen above the posts', () => {
  let box;
  let root;
  const onClose = vi.fn();

  // eslint-disable-next-line react/prop-types
  const Page = ({ list }) => {
    const [chosen, setChosen] = useState(() => {
      return new Set([keyOf('hashtags', belter), keyOf('locations', tycho)]);
    });
    const shown = narrow(list, chosen);
    const props = {
      tags: tagsOf(list),
      chosen,
      onChange: setChosen,
      shown: shown.length,
      total: list.length, // eslint-disable-line react/prop-types
    };
    return (
      <ThemeProvider theme={createTheme()}>
        <MemoryRouter>
          <Narrowed {...props} />
          <NarrowDialog open onClose={onClose} posts={shown} {...props} />
        </MemoryRouter>
      </ThemeProvider>
    );
  };

  const buttons = (text) => {
    return [...document.querySelectorAll('button')].filter((each) => { return each.textContent === text; });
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

  it('shows the tags chosen above the posts, each let go by its ✕, and Clear lets all go', () => {
    act(() => { root.render(<Page list={posts} />); });
    const above = () => {
      return [...box.querySelectorAll('.MuiChip-root')].map((each) => { return each.textContent; });
    };
    expect(above()).toEqual(['Tycho Station', '#belter']);
    // Under the dialog's title, where the tags come from.
    const about = document.getElementById('narrow-about');
    expect(about.textContent).toBe('The locations, hashtags and people named in this collection\'s posts.');
    expect(document.querySelector('[role="dialog"]').getAttribute('aria-describedby')).toBe('narrow-about');
    expect(box.querySelector('p').textContent).toBe('1 of 4 posts');

    act(() => { box.querySelector('.MuiChip-deleteIcon').dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(above()).toEqual(['#belter']);

    expect(buttons('Clear')[0].disabled).toBe(false);
    act(() => { buttons('Clear')[0].click(); });
    expect(above()).toEqual([]);
    expect(buttons('Clear')[0].disabled).toBe(true);
  });

  it('closes by its ✕ at the top, named Narrow alone', () => {
    act(() => { root.render(<Page list={posts} />); });
    const dialog = document.querySelector('[role="dialog"]');
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')).textContent).toBe('Narrow');
    onClose.mockClear();
    act(() => { document.querySelector('[role="dialog"] button[aria-label="Close"]').click(); });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
