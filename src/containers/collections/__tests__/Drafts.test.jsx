/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { combineReducers, legacy_createStore as createStore } from 'redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import actions from '../../../actions';
import apis from '../../../api';
import i18n from '../../../languages';
import DraftsCard, { mayMake } from '../DraftsCard';
import PublishDraft, { DraftChip } from '../PublishDraft';

// The server, played by the test.
vi.mock('../../../api', () => {
  return {
    default: {
      collections: {
        browse: vi.fn(),
        add: vi.fn(),
        publish: vi.fn(),
      },
    },
  };
});

// Alerts and reading again are actions like any other here.
vi.mock('../../../actions', () => {
  return {
    default: {
      app: {
        alert: {
          error: (message) => { return { type: 'ALERT_ERROR', message }; },
          success: (message) => { return { type: 'ALERT_SUCCESS', message }; },
        },
      },
      collections: { read: vi.fn((id) => { return { type: 'READ', id }; }) },
    },
  };
});

const COLLECTION = 'node.medium.curation-service.collection.v1';
const naomi = {
  id: 5, alias: 'naomi', type: 'node.actor.person-service.person.v1', usertype: 'registered',
};
const holden = { id: 6, alias: 'holden', type: 'node.actor.person-service.person.v1' };
const tycho = {
  id: 9,
  alias: 'tycho',
  type: 'node.actor.group-service.group.v1',
  authorized: { composers: ['note', 'collection'] },
};
const ceres = {
  id: 10, alias: 'ceres', type: 'node.actor.group-service.group.v1', authorized: { composers: ['note'] },
};

const settle = () => {
  return act(async () => {
    await new Promise((resolve) => { setTimeout(resolve, 0); });
  });
};

// THE RULE THIS GUARDS (decision 49): a collection is made where the viewer
// may make one, their own profile or a group that lets them, and nowhere
// else; signed out, nowhere.
describe('who may make a collection on a profile', () => {
  it('is its owner, or somebody a group lets', () => {
    expect(mayMake(naomi, naomi)).toBe(true);
    expect(mayMake(naomi, tycho)).toBe(true);
    expect(mayMake(naomi, holden)).toBe(false);
    expect(mayMake(naomi, ceres)).toBe(false);
    expect(mayMake(null, naomi)).toBe(false);
    expect(mayMake({}, naomi)).toBe(false);
  });
});

describe('the Draft chip', () => {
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

  it('is beside a draft, and nothing beside one published', () => {
    act(() => { root.render(<DraftChip medium={{ id: 1, type: COLLECTION, draft: true }} />); });
    expect(box.textContent).toBe(i18n.t('collections:draft.chip'));
    act(() => { root.render(<DraftChip medium={{ id: 1, type: COLLECTION, draft: false }} />); });
    expect(box.textContent).toBe('');
  });
});

describe('the Drafts card and Publish', () => {
  let box;
  let root;
  let dispatched;

  const store = () => {
    const made = createStore(combineReducers({
      session: () => { return { viewer: naomi, isAuthenticated: true }; },
      app: () => { return { nodeInfo: { metadata: {} } }; },
    }));
    const { dispatch } = made;
    made.dispatch = (action) => {
      dispatched.push(action);
      return dispatch(action);
    };
    return made;
  };

  const draw = (element) => {
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <Provider store={store()}>
            <MemoryRouter>{element}</MemoryRouter>
          </Provider>
        </ThemeProvider>,
      );
    });
  };

  const buttonNamed = (name) => {
    return [...document.querySelectorAll('button')].find((each) => {
      return each.textContent.trim() === name || each.getAttribute('aria-label') === name;
    });
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    dispatched = [];
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    apis.collections.browse.mockResolvedValue({
      data: {
        data: [{
          id: 21, type: COLLECTION, title: 'Ships we flew', draft: true,
        }],
      },
    });
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
    document.body.innerHTML = '';
    vi.clearAllMocks();
  });

  it('draws nothing, and asks nothing, where the viewer may not make one', async () => {
    draw(<DraftsCard ns="collections" owner={holden} viewer={naomi} />);
    await settle();
    expect(box.textContent).toBe('');
    expect(apis.collections.browse).not.toHaveBeenCalled();
  });

  it('lists the viewer\'s own drafts there, each leading to its page', async () => {
    draw(<DraftsCard ns="collections" owner={naomi} viewer={naomi} />);
    await settle();
    expect(apis.collections.browse).toHaveBeenCalledWith(
      expect.objectContaining({ oid: 5, drafts: 1 }),
    );
    const row = [...box.querySelectorAll('a')].find((each) => { return each.textContent === 'Ships we flew'; });
    expect(row).toBeTruthy();
    expect(row.getAttribute('href')).toContain('21');
  });

  it('makes a new one, empty, as a draft with its audience, at the top', async () => {
    apis.collections.add.mockResolvedValue({ data: { id: 22, type: COLLECTION, title: 'Stations' } });
    draw(<DraftsCard ns="collections" owner={naomi} viewer={naomi} />);
    await settle();

    act(() => { buttonNamed(i18n.t('collections:add.new')).click(); });
    const create = buttonNamed(i18n.t('collections:drafts.make'));
    expect(create.disabled).toBe(true);

    const field = document.querySelector('[role=dialog] input[type=text]');
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    act(() => {
      setValue.call(field, '  Stations ');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(create.disabled).toBe(false);
    act(() => { create.click(); });
    await settle();

    expect(apis.collections.add).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Stations', draft: true, access: expect.any(String) }),
      naomi,
    );
    expect(apis.collections.add.mock.calls[0][0].access).not.toBe('');
    expect(document.querySelector('[role=dialog]')).toBeNull();
    const titles = [...box.querySelectorAll('a')].map((each) => { return each.textContent; });
    expect(titles).toEqual(['Stations', 'Ships we flew']);
  });

  it('publishes a draft, then reads it again', async () => {
    apis.collections.publish.mockResolvedValue({});
    const draft = { id: 21, type: COLLECTION, draft: true };
    draw(<PublishDraft medium={draft} />);

    act(() => { buttonNamed(i18n.t('collections:draft.publish')).click(); });
    expect(buttonNamed(i18n.t('collections:draft.publish')).disabled).toBe(true);
    await settle();

    expect(apis.collections.publish).toHaveBeenCalledWith(draft);
    expect(actions.collections.read).toHaveBeenCalledWith(21);
    expect(dispatched.map((each) => { return each.type; })).toEqual(['ALERT_SUCCESS', 'READ']);
    expect(buttonNamed(i18n.t('collections:draft.publish')).disabled).toBe(false);
  });

  it('says so when publishing fails, and lets it be tried again', async () => {
    apis.collections.publish.mockRejectedValue(new Error('refused'));
    draw(<PublishDraft medium={{ id: 21, type: COLLECTION, draft: true }} />);

    act(() => { buttonNamed(i18n.t('collections:draft.publish')).click(); });
    await settle();

    expect(actions.collections.read).not.toHaveBeenCalled();
    expect(dispatched).toEqual([{ type: 'ALERT_ERROR', message: i18n.t('collections:draft.failed') }]);
    expect(buttonNamed(i18n.t('collections:draft.publish')).disabled).toBe(false);
  });
});
