/* global globalThis, KeyboardEvent, Element */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore } from 'redux';
import { vi } from 'vitest';

import TimelineList from '../TimelineList';
import TimelineItemDialog from '../TimelineItemDialog';
import TimelineViewer from '../TimelineViewer';
import { canTurnOrder } from '../TimelineOrder';

const amos = {
  id: 5, alias: 'amos', type: 'node.actor.person-service.person.v1', name: 'Amos Burton',
};
const belt = {
  id: 41,
  type: 'node.medium.curation-service.timeline.v1',
  owner: amos,
  author: amos,
  authorized: { edit: true },
};
const note = 'node.medium.text-service.note.v1';
const posts = [
  {
    id: 1, type: note, alias: 'ceres', title: 'Ceres', dated: { date: '2340', precision: 'year', caption: 'Before the riots.\nWater was short.' },
  },
  {
    id: 2, type: note, alias: 'tycho', title: 'Tycho', dated: { date: '2345-06', precision: 'month' },
  },
];

describe('who may turn a timeline over', () => {
  it('is whoever may change a timeline, never a collection', () => {
    expect(canTurnOrder(amos, belt)).toBe(true);
    expect(canTurnOrder(null, belt)).toBe(false);
    expect(canTurnOrder(amos, { ...belt, type: 'node.medium.curation-service.collection.v1' })).toBe(false);
  });
});

describe('a timeline in one column', () => {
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

  it('shows each date above a small card, its caption in place of the title, that opens the post', () => {
    const onOpen = vi.fn();
    act(() => {
      root.render(
        <Provider store={createStore(() => { return { session: { viewer: null } }; })}>
          <ThemeProvider theme={createTheme()}>
            <TimelineList posts={posts} onOpen={onOpen} />
          </ThemeProvider>
        </Provider>,
      );
    });

    const items = [...box.querySelectorAll('.MuiTimelineItem-root')];
    expect(items.length).toBe(2);
    expect(items[0].textContent).toBe('2340Before the riots.\nWater was short.');
    // No ⋮ where the viewer may not change the timeline.
    expect(box.querySelector('[aria-label="More"]')).toBe(null);
    expect(items[1].textContent).toBe('June 2345Tycho');

    act(() => { items[1].querySelector('button').click(); });
    expect(onOpen).toHaveBeenCalledWith(2);
  });

  it('marks an album with the stacked-photos icon, and a single photo with none', () => {
    const photo = 'node.medium.photo-service.photo.v1';
    const portraitUrls = { medium: { url: 'https://social.example/rocinante.jpg' } };
    const shots = [
      {
        id: 3, type: photo, alias: 'eros', title: 'Eros', portraitUrls, files: [{}, {}, {}], dated: { date: '2350', precision: 'year' },
      },
      {
        id: 4, type: photo, alias: 'ganymede', title: 'Ganymede', portraitUrls, files: [{}], dated: { date: '2351', precision: 'year' },
      },
    ];
    act(() => {
      root.render(
        <Provider store={createStore(() => { return { session: { viewer: null } }; })}>
          <ThemeProvider theme={createTheme()}>
            <TimelineList posts={shots} onOpen={() => {}} />
          </ThemeProvider>
        </Provider>,
      );
    });

    const items = [...box.querySelectorAll('.MuiTimelineItem-root')];
    expect(items[0].querySelector('svg title').textContent).toBe('Several photos');
    expect(items[1].querySelector('svg title')).toBe(null);
  });
});

describe('a post in a timeline, edited', () => {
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

  it('saves its date and caption together on Enter, trimmed; Shift and Enter is a new line', () => {
    const onSave = vi.fn();
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <TimelineItemDialog
            post={{ id: 3, title: 'The Canterbury', content: '<p>An ice hauler at the rings</p>' }}
            dated={{ date: '2350-03-16', precision: 'day', caption: '  The Cant  ' }}
            onSave={onSave}
            onClose={() => {}}
          />
        </ThemeProvider>,
      );
    });
    // The post, so that one knows which it is.
    expect(document.querySelector('[role=dialog]').textContent).toContain('The CanterburyAn ice hauler at the rings');
    expect(document.querySelector('input[type="date"]').value).toBe('2350-03-16');
    const field = document.querySelector('textarea[dir="auto"]');
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true }));
    });
    expect(onSave).not.toHaveBeenCalled();
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(onSave).toHaveBeenCalledWith({ date: '2350-03-16', precision: 'day', caption: 'The Cant' });
  });
});

describe('a timeline in the light box, as a carousel', () => {
  let root;
  let box;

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

  it('scrolls one card along with the arrow keys and to a thumbnail pressed, never past either end', () => {
    // The browser scrolls the row; jsdom has none, so where it is asked to.
    const scrolled = vi.fn();
    const own = Element.prototype.scrollTo;
    Element.prototype.scrollTo = scrolled;
    act(() => {
      root.render(
        <MemoryRouter>
          <ThemeProvider theme={createTheme()}>
            <TimelineViewer
              title="The Belt"
              posts={posts}
              viewing={1}
              onView={() => {}}
              onClose={() => {}}
            />
          </ThemeProvider>
        </MemoryRouter>,
      );
    });
    const dialog = document.querySelector('[role=dialog]');
    expect(dialog.textContent).toContain('1 of 2');
    act(() => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(scrolled.mock.calls[0][0].left).toBe(0);
    act(() => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    const card = scrolled.mock.calls[1][0].left;
    expect(card).toBeGreaterThan(0);

    // Its thumbnail, named by its date and what it is called.
    act(() => { document.querySelector('[aria-label="June 2345, Tycho"]').click(); });
    expect(scrolled.mock.calls[2][0].left).toBe(card);
    expect(document.querySelector('[aria-current="true"]').getAttribute('aria-label')).toBe('2340, Ceres');
    Element.prototype.scrollTo = own;
  });

  // An album is swiped through on its card, and the keys step through its
  // photos before the next card (the user, 2026-12-24).
  it('steps through an album on show before the next card', () => {
    const scrolled = vi.fn();
    const own = Element.prototype.scrollTo;
    Element.prototype.scrollTo = scrolled;
    const portraitUrls = { medium: { url: 'https://social.example/eros.jpg' } };
    const file = (name) => { return { urls: { medium: { url: `https://social.example/${name}.jpg` } } }; };
    const album = [
      {
        id: 3, type: 'node.medium.photo-service.photo.v1', alias: 'eros', title: 'Eros', portraitUrls, files: [file('a'), file('b'), file('c')], dated: { date: '2350', precision: 'year' },
      },
      posts[1],
    ];
    act(() => {
      root.render(
        <MemoryRouter>
          <ThemeProvider theme={createTheme()}>
            <TimelineViewer title="The Belt" posts={album} viewing={3} onView={() => {}} onClose={() => {}} />
          </ThemeProvider>
        </MemoryRouter>,
      );
    });
    const slide = document.querySelector('[aria-roledescription=slide]');
    expect(slide.querySelectorAll('[data-album-row] img').length).toBe(3);
    expect(slide.textContent).toContain('1 of 3');
    const dialog = document.querySelector('[role=dialog]');
    const press = (key) => {
      act(() => { dialog.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); });
    };
    // On: the album's next photo, not the next card.
    press('ArrowRight');
    expect(scrolled.mock.contexts[0].hasAttribute('data-album-row')).toBe(true);
    // Back, at its first photo: the stage, which is at its first card.
    press('ArrowLeft');
    expect(scrolled.mock.contexts[1].hasAttribute('data-timeline-row')).toBe(true);
    Element.prototype.scrollTo = own;
  });

  // The light box had no way to the post on show (the user, 2026-12-12):
  // a link on top of each card, to the post's own page; only the card on
  // show's is reached from the keyboard. Its icon alone, View its name;
  // each card has its post's date under its words (the user, 2026-12-14).
  it('links each card to its post, on its own page', () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <ThemeProvider theme={createTheme()}>
            <TimelineViewer
              title="The Belt"
              posts={posts}
              viewing={2}
              onView={() => {}}
              onClose={() => {}}
            />
          </ThemeProvider>
        </MemoryRouter>,
      );
    });
    const links = [...document.querySelectorAll('[aria-roledescription=slide] a')]
      .filter((link) => { return link.getAttribute('aria-label') === 'View'; });
    expect(links.map((link) => { return link.getAttribute('href'); })).toEqual(['/notes/1-ceres/', '/notes/2-tycho/']);
    expect(links.map((link) => { return link.getAttribute('tabindex'); })).toEqual(['-1', '0']);
    const slides = [...document.querySelectorAll('[aria-roledescription=slide]')];
    expect(slides[0].textContent).toContain('2340');
    expect(slides[1].textContent).toContain('June 2345');
    // None in the bar any more.
    expect(document.querySelector('[role=dialog] .MuiToolbar-root a')).toBeNull();
  });
});
