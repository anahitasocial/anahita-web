/* global globalThis, KeyboardEvent */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { combineReducers, legacy_createStore as createStore } from 'redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import apis from '../../../api';
import i18n from '../../../languages';
import AddToCollectionDialog, { failureOf } from '../AddToCollectionDialog';
import { canCollect } from '../useAddToCollection';

// The server, played by the test.
vi.mock('../../../api', () => {
  return {
    default: {
      collections: {
        browse: vi.fn(),
        holders: vi.fn(),
        putItem: vi.fn(),
        deleteItemFrom: vi.fn(),
        add: vi.fn(),
      },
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
    expect(canCollect(naomi, { id: 9, type: 'node.medium.anthology-service.collection.v1' }, withCollections)).toBe(false);
    expect(canCollect(naomi, naomi, withCollections)).toBe(false);
  });

  it('is nobody on a server without collections', () => {
    expect(canCollect(naomi, note, { offers: { posts: ['note'] } })).toBe(false);
  });
});

describe('who may add a photo to an album', () => {
  const photo = { id: 71, type: 'node.medium.photo-service.photo.v1' };
  const album = { id: 12, type: 'node.medium.anthology-service.album.v1' };
  const withAlbums = { offers: { posts: ['note', 'photo', 'album'] } };

  it('is somebody signed in, with a photo, on a server with albums', () => {
    expect(canCollect(naomi, photo, withAlbums, 'album')).toBe(true);
    expect(canCollect(naomi, photo, withCollections, 'album')).toBe(false);
  });

  it('is nobody with a note, a reply or an album', () => {
    expect(canCollect(naomi, note, withAlbums, 'album')).toBe(false);
    expect(canCollect(naomi, { ...photo, rootId: 3 }, withAlbums, 'album')).toBe(false);
    expect(canCollect(naomi, album, withAlbums, 'album')).toBe(false);
    expect(canCollect(naomi, album, { offers: { posts: ['album', 'collection'] } })).toBe(false);
  });
});

describe('a refusal', () => {
  it('says why, where the server said', () => {
    expect(failureOf({ response: { status: 429 } })).toBe('collections:add.tooMany');
    expect(failureOf({ response: { status: 422, data: { error: 'collection_full' } } })).toBe('collections:add.full');
    expect(failureOf({ response: { status: 500 } })).toBe('collections:add.failed');
    expect(failureOf({ response: { status: 422, data: { error: 'collection_full' } } }, 'albums')).toBe('albums:add.full');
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
    apis.collections.browse.mockResolvedValue({
      data: { data: [{ id: 11, title: 'Walks' }, { id: 12, title: 'Books' }] },
    });
    apis.collections.holders.mockResolvedValue({ data: { data: [12] } });
    apis.collections.putItem.mockResolvedValue({});
    apis.collections.deleteItemFrom.mockResolvedValue({});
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

    expect(apis.collections.add).toHaveBeenCalledWith(expect.objectContaining({ title: 'Ships' }), naomi);
    expect(apis.collections.putItem).toHaveBeenCalledWith(13, 70);
    const titles = [...document.querySelectorAll('.MuiListItemText-primary')].map((each) => { return each.textContent; });
    expect(titles).toEqual([i18n.t('collections:add.new'), 'Ships', 'Walks', 'Books']);
  });
});
