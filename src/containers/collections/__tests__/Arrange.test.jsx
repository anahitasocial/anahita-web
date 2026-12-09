/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { combineReducers, legacy_createStore as createStore } from 'redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import apis from '../../../api';
import ArrangeDialog, { failureOf, moved, nameOf } from '../ArrangeDialog';
import { canArrange } from '../useArrange';

// The server, played by the test.
vi.mock('../../../api', () => {
  return {
    default: {
      collections: {
        browseItems: vi.fn(),
        editOrder: vi.fn(),
      },
      timelines: {
        browseItems: vi.fn(),
        putItem: vi.fn(),
      },
    },
  };
});

vi.mock('../../../actions', () => {
  return {
    default: {
      app: {
        alert: {
          error: (message) => { return { type: 'ALERT', message }; },
          success: (message) => { return { type: 'ALERT', message }; },
        },
      },
    },
  };
});

const amos = {
  id: 5, alias: 'amos', type: 'node.actor.person-service.person.v1', name: 'Amos Burton',
};
const holodeck = {
  id: 40,
  type: 'node.medium.curation-service.collection.v1',
  owner: amos,
  author: amos,
  authorized: { edit: true },
};

describe('a new order', () => {
  it('moves one id to where another was, and keeps the list when it is dropped in place', () => {
    expect(moved([1, 2, 3, 4], 1, 3)).toEqual([2, 3, 1, 4]);
    expect(moved([1, 2, 3, 4], 4, 2)).toEqual([1, 4, 2, 3]);
    expect(moved([1, 2, 3], 2, 2)).toEqual([1, 2, 3]);
    expect(moved([1, 2, 3], 2, null)).toEqual([1, 2, 3]);
  });

  it('names a post by its title, else its opening', () => {
    expect(nameOf({ title: 'Rocinante', content: 'x' })).toBe('Rocinante');
    expect(nameOf({ content: 'Ceres station' })).toBe('Ceres station');
  });
});

describe('a refusal', () => {
  it('says the posts changed when the order no longer names them', () => {
    expect(failureOf({ response: { data: { error: 'order_mismatch' } } })).toBe('collections:arrange.changed');
    expect(failureOf({ response: { status: 500 } })).toBe('collections:arrange.failed');
  });
});

describe('who may arrange', () => {
  it('is whoever may change a collection made here', () => {
    expect(canArrange(amos, holodeck)).toBe(true);
    expect(canArrange(null, holodeck)).toBe(false);
    expect(canArrange(amos, { ...holodeck, type: 'node.medium.text-service.note.v1' })).toBe(false);
  });
});

describe('Arrange', () => {
  let box;
  let root;

  const store = createStore(combineReducers({
    session: () => { return { viewer: amos, isAuthenticated: true }; },
  }));

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    apis.collections.browseItems.mockResolvedValue({
      data: {
        data: [
          { id: 1, title: 'Tycho', author: amos },
          { id: 2, title: 'Eros', author: amos },
        ],
      },
    });
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
    vi.clearAllMocks();
  });

  it('lists the posts in their order, each with a handle, and saves nothing until moved', async () => {
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <Provider store={store}>
            <ArrangeDialog collection={holodeck} onClose={() => {}} />
          </Provider>
        </ThemeProvider>,
      );
    });
    await act(async () => {
      await new Promise((resolve) => { setTimeout(resolve, 0); });
    });

    const rows = [...document.querySelectorAll('li')].map((each) => { return each.textContent; });
    expect(rows[0]).toContain('Tycho');
    expect(rows[1]).toContain('Eros');
    expect(document.querySelectorAll('[aria-roledescription=sortable]').length).toBe(2);

    const save = [...document.querySelectorAll('button')].find((each) => {
      return each.textContent === 'Save';
    });
    expect(save.disabled).toBe(true);
  });
});

describe('Arrange, in a timeline', () => {
  let box;
  let root;

  const store = createStore(combineReducers({
    session: () => { return { viewer: amos, isAuthenticated: true }; },
  }));
  const belt = { ...holodeck, id: 41, type: 'node.medium.curation-service.timeline.v1' };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    apis.timelines.browseItems.mockResolvedValue({
      data: {
        data: [
          { id: 1, title: 'Ceres', author: amos, dated: { date: '2350', precision: 'year', label: 'Far ahead' } },
          { id: 2, title: 'Eros', author: amos, dated: { date: '2351-04', precision: 'month' } },
        ],
      },
    });
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
    vi.clearAllMocks();
  });

  it('shows each date and label, with no handle, and a way to change them', async () => {
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <Provider store={store}>
            <ArrangeDialog collection={belt} onClose={() => {}} />
          </Provider>
        </ThemeProvider>,
      );
    });
    await act(async () => {
      await new Promise((resolve) => { setTimeout(resolve, 0); });
    });

    const rows = [...document.querySelectorAll('li')].map((each) => { return each.textContent; });
    expect(rows[0]).toContain('2350 · Far ahead');
    expect(rows[1]).toContain('April 2351');
    expect(document.querySelectorAll('[aria-roledescription=sortable]').length).toBe(0);
    expect(document.querySelectorAll('[aria-label^="Change the date of"]').length).toBe(2);
  });
});
