/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { combineReducers, legacy_createStore as createStore } from 'redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import api from '../../../../api';
import i18n from '../../../../languages';
import CitedByTab, { useIsCited } from '../CitedByTab';

// The server, played by the test.
vi.mock('../../../../api', () => {
  return {
    default: {
      citations: { citedBy: vi.fn() },
      collections: { deleteItemFrom: vi.fn() },
    },
  };
});

// An alert is an action like any other here.
vi.mock('../../../../actions', () => {
  const alert = (message) => { return { type: 'ALERT', message }; };
  return { default: { app: { alert: { error: alert, success: alert } } } };
});

// What the post's Cited by list rows draw is not this test's.
/* eslint-disable react/prop-types */
vi.mock('../../../../components/Citations', () => {
  return {
    dividedRowsSx: {},
    PostRow: ({ post, menu }) => {
      return (
        <li>
          {post.title}
          {menu}
        </li>
      );
    },
  };
});
/* eslint-enable react/prop-types */

const answer = (posts) => {
  api.citations.citedBy.mockResolvedValue({
    data: { data: posts, pagination: { total: posts.length } },
  });
};

const settle = () => {
  return act(async () => {
    await new Promise((resolve) => { setTimeout(resolve, 0); });
  });
};

const naomi = { id: 5, alias: 'naomi', type: 'node.actor.person-service.person.v1' };
const store = createStore(combineReducers({
  session: () => { return { viewer: naomi, isAuthenticated: true }; },
}));

// THE RULE THIS GUARDS: Cited by is shown only where something cites the
// post, on its page and in the light box (the user, 2026-12-07); and its
// author may take it out of a collection from there (decision 54).
describe('Cited by', () => {
  let box;
  let root;
  let cited;

  const draw = (element) => {
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <Provider store={store}>{element}</Provider>
        </ThemeProvider>,
      );
    });
  };

  // eslint-disable-next-line react/prop-types
  const Tab = ({ medium }) => {
    cited = useIsCited(medium);
    return null;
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

  it('draws nothing on a page when nothing cites the post, not even while asking', async () => {
    answer([]);
    draw(<CitedByTab medium={{ id: 7 }} titled />);
    expect(box.innerHTML).toBe('');
    await settle();
    expect(box.innerHTML).toBe('');
  });

  it('lists what cites it under its title', async () => {
    answer([{ id: 9, title: 'Mornings aboard' }]);
    draw(<CitedByTab medium={{ id: 7 }} titled />);
    await settle();
    expect(box.textContent).toContain('Mornings aboard');
  });

  it('tells the light box whether to offer the tab', async () => {
    answer([]);
    draw(<Tab medium={{ id: 7 }} />);
    expect(cited).toBe(null);
    await settle();
    expect(cited).toBe(false);

    answer([{ id: 9, title: 'Mornings aboard' }]);
    draw(<Tab medium={{ id: 8 }} />);
    await settle();
    expect(cited).toBe(true);
  });

  it('lets the author of the post take it out of a collection, asked first', async () => {
    const shelf = { id: 9, title: 'Mornings aboard', type: 'node.medium.curation-service.collection.v1' };
    const note = { id: 10, title: 'A note', type: 'node.medium.text-service.note.v1' };
    answer([shelf, note]);
    api.collections.deleteItemFrom.mockResolvedValue({});
    draw(<CitedByTab medium={{ id: 7, author: { id: naomi.id } }} titled />);
    await settle();

    const more = [...box.querySelectorAll(`button[aria-label="${i18n.t('actions:more')}"]`)];
    expect(more).toHaveLength(1);
    act(() => { more[0].click(); });
    const item = [...document.querySelectorAll('[role=menuitem]')].find((each) => {
      return each.textContent.includes(i18n.t('collections:remove.menu'));
    });
    act(() => { item.click(); });
    expect(api.collections.deleteItemFrom).not.toHaveBeenCalled();
    const confirm = [...document.querySelectorAll('[role=dialog] button')].find((each) => {
      return each.textContent === i18n.t('collections:remove.confirm');
    });
    act(() => { confirm.click(); });
    await settle();
    expect(api.collections.deleteItemFrom).toHaveBeenCalledWith(9, 7);
    expect(box.textContent).not.toContain('Mornings aboard');
    expect(box.textContent).toContain('A note');
  });

  it('offers nothing to take out on somebody else\'s post', async () => {
    answer([{ id: 9, title: 'Mornings aboard', type: 'node.medium.curation-service.collection.v1' }]);
    draw(<CitedByTab medium={{ id: 7, author: { id: 6 } }} titled />);
    await settle();
    expect(box.querySelectorAll(`button[aria-label="${i18n.t('actions:more')}"]`)).toHaveLength(0);
  });
});
