/* global globalThis, KeyboardEvent, MouseEvent */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { combineReducers, legacy_createStore as createStore } from 'redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import apis from '../../../api';
import i18n from '../../../languages';
import AddToCollectionDialog, { failureOf, orderOf } from '../AddToCollectionDialog';
import { canCollect } from '../useAddToCollection';

// The server, played by the test.
vi.mock('../../../api', () => {
  return {
    default: {
      collections: {
        browse: vi.fn(),
        holders: vi.fn(),
        suggested: vi.fn(),
        putItem: vi.fn(),
        deleteItemFrom: vi.fn(),
        add: vi.fn(),
      },
      channels: { browse: vi.fn(), read: vi.fn() },
      groups: { browse: vi.fn(), read: vi.fn() },
      events: { read: vi.fn() },
      eventDetails: { mine: vi.fn() },
    },
  };
});

// An alert is an action like any other here.
vi.mock('../../../actions', () => {
  return {
    default: {
      app: { alert: { error: (message) => { return { type: 'ALERT', message }; } } },
    },
  };
});

const naomi = { id: 5, alias: 'naomi', type: 'node.actor.person-service.person.v1' };
const note = { id: 70, type: 'node.medium.text-service.note.v1' };
const withCollections = { offers: { posts: ['note', 'collection'] } };

describe('who may add a post to a collection', () => {
  it('is somebody signed in, with a post that is not a reply nor a collection', () => {
    expect(canCollect(naomi, note, withCollections)).toBe(true);
    expect(canCollect({}, note, withCollections)).toBe(false);
    expect(canCollect(naomi, { ...note, rootId: 3 }, withCollections)).toBe(false);
    expect(canCollect(naomi, { id: 9, type: 'node.medium.curation-service.collection.v1' }, withCollections)).toBe(false);
    expect(canCollect(naomi, naomi, withCollections)).toBe(false);
  });

  it('is nobody on a server without collections', () => {
    expect(canCollect(naomi, note, { offers: { posts: ['note'] } })).toBe(false);
  });
});

// THE RULE THIS GUARDS: those that suit the post first, in the server's
// order, then the drafts, then the rest; each once (decisions 49, 52).
describe('the order of the list', () => {
  it('puts the suggested first, then the drafts, then the rest', () => {
    const walks = { id: 11, title: 'Walks' };
    const books = { id: 12, title: 'Books' };
    const ships = { id: 13, title: 'Ships', draft: true };
    const moons = { id: 14, title: 'Moons', draft: true };
    expect(orderOf([walks, books], [ships, moons], [12, 14]).map((each) => { return each.id; }))
      .toEqual([12, 14, 13, 11]);
    expect(orderOf([walks], [], []).map((each) => { return each.id; })).toEqual([11]);
  });
});

describe('a refusal', () => {
  it('says why, where the server said', () => {
    expect(failureOf({ response: { status: 429 } })).toBe('collections:add.tooMany');
    expect(failureOf({ response: { status: 422, data: { error: 'collection_full' } } })).toBe('collections:add.full');
    expect(failureOf({ response: { status: 500 } })).toBe('collections:add.failed');
    expect(failureOf(null)).toBe('collections:add.failed');
  });
});

const settle = () => {
  return act(async () => {
    await new Promise((resolve) => { setTimeout(resolve, 0); });
  });
};

// THE RULE THIS GUARDS: a tick is what holds the post, put in and taken
// out at once; a new collection is made with the post in it.
describe('Add to collection', () => {
  let box;
  let root;

  const store = createStore(combineReducers({
    session: () => { return { viewer: naomi, isAuthenticated: true }; },
    app: () => { return { nodeInfo: { metadata: withCollections } }; },
  }));

  const draw = () => {
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <Provider store={store}>
            <AddToCollectionDialog post={note} onClose={() => {}} />
          </Provider>
        </ThemeProvider>,
      );
    });
  };

  const rowNamed = (name) => {
    return [...document.querySelectorAll('[role=button], .MuiListItemButton-root')].find((each) => {
      return each.textContent.includes(name);
    });
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    // The published ones, then, asked with drafts=1, the drafts: none.
    apis.collections.browse.mockImplementation((params) => {
      return Promise.resolve({
        data: { data: params.drafts ? [] : [{ id: 11, title: 'Walks' }, { id: 12, title: 'Books' }] },
      });
    });
    apis.collections.suggested.mockResolvedValue({ data: { data: [] } });
    apis.collections.holders.mockResolvedValue({ data: { data: [12] } });
    apis.collections.putItem.mockResolvedValue({});
    apis.collections.deleteItemFrom.mockResolvedValue({});
    // Naomi looks after nothing, unless a test says.
    apis.channels.browse.mockResolvedValue({ data: { data: [] } });
    apis.groups.browse.mockResolvedValue({ data: { data: [] } });
    apis.eventDetails.mine.mockResolvedValue({ data: { data: [] } });
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
    vi.clearAllMocks();
  });

  it('ticks what holds the post, and puts it in or takes it out', async () => {
    draw();
    await settle();
    const boxes = () => {
      return [...document.querySelectorAll('input[type=checkbox]')].map((each) => { return each.checked; });
    };
    expect(boxes()).toEqual([false, true]);

    act(() => { rowNamed('Walks').click(); });
    await settle();
    expect(apis.collections.putItem).toHaveBeenCalledWith(11, 70);
    act(() => { rowNamed('Books').click(); });
    await settle();
    expect(apis.collections.deleteItemFrom).toHaveBeenCalledWith(12, 70);
    expect(boxes()).toEqual([true, false]);
  });

  it('makes a new one with the post in it, at the top', async () => {
    apis.collections.add.mockResolvedValue({ data: { id: 13, title: 'Ships' } });
    draw();
    await settle();

    act(() => { rowNamed(i18n.t('collections:add.new')).click(); });
    const field = document.querySelector(`input[aria-label="${i18n.t('collections:add.newLabel')}"]`);
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    act(() => {
      setValue.call(field, 'Ships');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    await settle();

    expect(apis.collections.add).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Ships', draft: true }),
      naomi,
    );
    expect(apis.collections.putItem).toHaveBeenCalledWith(13, 70);
    const titles = [...document.querySelectorAll('.MuiListItemText-primary')].map((each) => { return each.textContent; });
    expect(titles).toEqual([i18n.t('collections:add.new'), 'Ships', 'Walks', 'Books']);
  });

  // A channel Naomi looks after was out of reach, and the one list shown
  // could have been anybody's (the user, 2026-12-12): the choice is at the
  // top, each with its photo and name, and the list is the one chosen.
  it('offers the channels, groups and events the viewer looks after, and lists the one chosen', async () => {
    const tycho = {
      id: 60, name: 'Tycho Station Notices', type: 'node.actor.actor-service.channel.v1',
    };
    const ceres = {
      id: 61, name: 'Ceres Station', type: 'node.actor.group-service.group.v1',
    };
    const openDay = {
      id: 62, name: 'Open day', type: 'node.actor.actor-service.event.v1', startsAt: '2350-04-02T10:00:00Z',
    };
    apis.channels.browse.mockResolvedValue({ data: { data: [tycho] } });
    apis.channels.read.mockResolvedValue({ data: { ...tycho, authorized: { composers: ['collection'] } } });
    apis.groups.browse.mockResolvedValue({ data: { data: [ceres] } });
    apis.groups.read.mockResolvedValue({ data: { ...ceres, authorized: { composers: ['collection'] } } });
    apis.eventDetails.mine.mockResolvedValue({ data: { data: [openDay] } });
    apis.events.read.mockResolvedValue({ data: { ...openDay, authorized: { composers: ['collection'] } } });
    draw();
    await settle();

    expect(apis.channels.browse).toHaveBeenCalledWith(expect.objectContaining({ oid: 5, filter: 'administering' }));
    expect(apis.groups.browse).toHaveBeenCalledWith(expect.objectContaining({ oid: 5, filter: 'administering' }));
    expect(apis.eventDetails.mine).toHaveBeenCalledWith(expect.objectContaining({ filter: 'hosting' }));
    const choice = document.querySelector('[role=combobox]');
    expect(choice).not.toBeNull();
    act(() => {
      choice.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }));
    });
    const options = [...document.querySelectorAll('[role=option]')];
    // Naomi first, then the rest by name, each with its photo (initials
    // here), an event with its date.
    expect(options.map((each) => { return each.textContent; }).slice(1))
      .toEqual([expect.stringContaining('Ceres Station'), expect.stringContaining('Open day'), expect.stringContaining('Tycho Station Notices')]);
    expect(options[3].querySelector('.MuiAvatar-root')).not.toBeNull();
    act(() => { options[3].click(); });
    await settle();
    expect(apis.collections.browse).toHaveBeenLastCalledWith(
      expect.objectContaining({ oid: 60, drafts: 1 }),
    );
  });
});
