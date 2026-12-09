/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore } from 'redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import WaitingRequests, { seesWaiting } from '../WaitingRequests';

const api = vi.hoisted(() => {
  return {
    browseRequests: vi.fn(),
    approveRequest: vi.fn(),
    deleteRequest: vi.fn(),
  };
});

vi.mock('../../../api', () => {
  return { default: { collections: api, timelines: api } };
});

vi.mock('../../../actions', () => {
  const said = () => { return { type: 'alert' }; };
  return { default: { app: { alert: { error: vi.fn(said), success: vi.fn(said) } } } };
});

const naomi = { id: 5, alias: 'naomi', type: 'node.actor.person-service.person.v1' };
const walks = {
  id: 50, type: 'node.medium.curation-service.collection.v1', authorized: { edit: true },
};
const asked = {
  id: 60,
  title: 'Tycho Station',
  addedBy: {
    id: 7, alias: 'amos', name: 'Amos Burton', type: 'node.actor.person-service.person.v1',
  },
};

const settle = async () => {
  await act(async () => { await Promise.resolve(); });
};

const buttonNamed = (words) => {
  return [...document.querySelectorAll('button')].find((each) => {
    return each.textContent.trim() === words;
  });
};

describe('what waits to go in a collection', () => {
  let box;
  let root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    api.browseRequests.mockResolvedValue({ data: { data: [asked] } });
    api.approveRequest.mockResolvedValue({});
    api.deleteRequest.mockResolvedValue({});
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
    vi.clearAllMocks();
  });

  const show = async (collection = walks) => {
    const store = createStore(() => { return { session: { viewer: naomi } }; });
    await act(async () => {
      root.render(
        <Provider store={store}>
          <ThemeProvider theme={createTheme()}>
            <WaitingRequests collection={collection} />
          </ThemeProvider>
        </Provider>,
      );
    });
    await settle();
  };

  it('is for whoever may change it, on a published one alone', () => {
    expect(seesWaiting(naomi, walks)).toBe(true);
    expect(seesWaiting(naomi, { ...walks, draft: true })).toBe(false);
    expect(seesWaiting(naomi, { ...walks, authorized: { edit: false } })).toBe(false);
  });

  it('says how many wait, lists them with who asked, and approves one', async () => {
    await show();
    const button = buttonNamed('1 waiting');
    expect(button).toBeTruthy();
    await act(async () => { button.click(); });
    expect(document.body.textContent).toContain('Tycho Station');
    expect(document.body.textContent).toContain('From Amos Burton');
    await act(async () => { buttonNamed('Approve').click(); });
    await settle();
    expect(api.approveRequest).toHaveBeenCalledWith(50, 60);
  });

  it('shows nothing while nothing waits', async () => {
    api.browseRequests.mockResolvedValue({ data: { data: [] } });
    await show();
    expect(api.browseRequests).toHaveBeenCalledWith(50);
    expect(buttonNamed('0 waiting')).toBeUndefined();
    expect(box.textContent).toBe('');
  });
});
