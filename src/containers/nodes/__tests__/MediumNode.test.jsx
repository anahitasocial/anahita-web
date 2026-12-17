/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider, useSelector } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { combineReducers, legacy_createStore as createStore } from 'redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import apis from '../../../api';
import i18n from '../../../languages';
import MediumNode from '../MediumNode';
import search from '../../../reducers/search';

// The server, played by the test: likes answer, anything else waits.
vi.mock('../../../api', async (importOriginal) => {
  const real = (await importOriginal()).default;
  return {
    default: {
      ...real,
      likes: {
        add: vi.fn(),
        deleteItem: vi.fn(),
        browse: vi.fn(() => { return new Promise(() => {}); }),
      },
    },
  };
});

// Words measured in a canvas, which the test's document has not.
vi.mock('../../../components/ReadMore', () => {
  return {
    default: ({ children }) => { return <div>{children}</div>; },
  };
});
vi.mock('react-truncate', () => {
  return {
    default: ({ children }) => { return <span>{children}</span>; },
  };
});

const amos = {
  id: 7, alias: 'amos', name: 'Amos Burton', type: 'node.actor.person-service.person.v1',
};
const bobbie = {
  id: 8, alias: 'bobbie', name: 'Bobbie Draper', type: 'node.actor.person-service.person.v1', usertype: 'registered',
};
const note = {
  id: 41,
  type: 'node.medium.text-service.note.v1',
  content: 'Rocinante is fuelled and ready on Ceres.',
  author: amos,
  owner: amos,
  createdAt: '2026-12-01T10:00:00Z',
  access: 'public',
  likesCount: 2,
  isLikedByViewer: false,
  authorized: { like: true, reply: true, repost: true },
};

const settle = () => {
  return act(async () => {
    await new Promise((resolve) => { setTimeout(resolve, 0); });
  });
};

// The post in the search results, as the store has them: a like is told to
// every list on the page, and the card is drawn again from the list.
const storeWith = (isAuthenticated) => {
  const found = search(undefined, { type: '@@INIT' });
  return createStore(combineReducers({
    app: (state = {}) => { return state; },
    session: (state = { viewer: isAuthenticated ? bobbie : {}, isAuthenticated }) => {
      return state;
    },
    search,
  }), {
    search: { ...found, search: { ...found.search, byId: { [note.id]: note }, allIds: [note.id] } },
  });
};

const Found = () => {
  const medium = useSelector((state) => { return state.search.search.byId[note.id]; });
  return <MediumNode medium={medium} />;
};

// THE RULE THIS GUARDS (the user, 2026-12-08): a post found by search, or
// tagged with a hashtag or a location, has the same row under it as in any
// other list of posts, Like, Reply, Repost, Share and Interactions, and a
// like shows on it at once, though the list is not its kind's.
describe('a post in a list of found or tagged things', () => {
  let box;
  let root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    apis.likes.add.mockReset();
    apis.likes.deleteItem.mockReset();
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
  });

  const draw = async (isAuthenticated = true) => {
    await act(async () => {
      root.render(
        <Provider store={storeWith(isAuthenticated)}>
          <ThemeProvider theme={createTheme()}>
            <MemoryRouter>
              <Found />
            </MemoryRouter>
          </ThemeProvider>
        </Provider>,
      );
    });
    await settle();
  };

  const button = (label) => {
    return box.querySelector(`[aria-label="${label}"]`);
  };

  it('has Like, Reply, Repost, Share and Interactions', async () => {
    await draw();
    const row = box.querySelector('.MuiCardActions-root');
    const labels = [...row.querySelectorAll('button, a')].map((each) => {
      return each.getAttribute('aria-label');
    });
    expect(labels).toEqual([
      i18n.t('actions:like'),
      i18n.t('replies:reply'),
      i18n.t('replies:quote.menu'),
      i18n.t('share:action'),
      i18n.t('media:activity.title'),
    ]);
  });

  it('is liked and unliked where it is', async () => {
    apis.likes.add.mockResolvedValue({ data: { likesCount: 3 } });
    apis.likes.deleteItem.mockResolvedValue({ data: { likesCount: 2 } });
    await draw();

    await act(async () => { button(i18n.t('actions:like')).click(); });
    await settle();
    expect(apis.likes.add).toHaveBeenCalledWith(expect.objectContaining({ id: 41 }));
    const unlike = button(i18n.t('actions:unlike'));
    expect(unlike).not.toBeNull();
    expect(unlike.textContent).toContain('3');

    await act(async () => { unlike.click(); });
    await settle();
    expect(apis.likes.deleteItem).toHaveBeenCalled();
    expect(button(i18n.t('actions:like')).textContent).toContain('2');
  });
});
