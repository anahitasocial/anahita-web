/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { combineReducers, legacy_createStore as createStore } from 'redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import actions from '../../../actions';
import apis from '../../../api';
import i18n from '../../../languages';
import AddCollection, { mayMake } from '../AddCollection';
import PublishDraft, { DraftChip } from '../PublishDraft';
import Recording from '../Recording';

// The server, played by the test.
vi.mock('../../../api', () => {
  return {
    default: {
      collections: {
        browse: vi.fn(),
        add: vi.fn(),
        publish: vi.fn(),
      },
      timelines: {
        add: vi.fn(),
        addGenerated: vi.fn(),
        previewGenerate: vi.fn(),
        recordingLimits: vi.fn(() => { return Promise.resolve({ data: { every: ['hourly', 'daily'], days: 10 } }); }),
        readRecording: vi.fn(),
        stopRecording: vi.fn(),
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

describe('Add collection, Add timeline and Publish', () => {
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

  const type = (field, text) => {
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    act(() => {
      setValue.call(field, text);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };

  const typeArea = (field, text) => {
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    act(() => {
      setValue.call(field, text);
      field.dispatchEvent(new Event('input', { bubbles: true }));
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

  it('draws nothing where the viewer may not make one', async () => {
    draw(<AddCollection ns="collections" owner={holden} viewer={naomi} />);
    await settle();
    expect(box.textContent).toBe('');
  });

  it('makes a new one, empty, as a draft with its audience, and opens it', async () => {
    apis.collections.add.mockResolvedValue({ data: { id: 22, type: COLLECTION, title: 'Stations' } });
    draw(
      <Routes>
        <Route path="/" element={<AddCollection ns="collections" owner={naomi} viewer={naomi} />} />
        <Route path="*" element={<p>opened</p>} />
      </Routes>,
    );
    await settle();

    act(() => { buttonNamed(i18n.t('collections:add.button')).click(); });
    // A collection is made empty: nothing is gathered into it.
    expect(document.querySelector('[role=dialog]').textContent)
      .not.toContain(i18n.t('timelines:generate.label'));
    const create = buttonNamed(i18n.t('collections:add.make'));
    expect(create.disabled).toBe(true);

    type(document.querySelector('[role=dialog] input[type=text]'), '  Stations ');
    expect(create.disabled).toBe(false);
    typeArea(document.querySelector('[role=dialog] textarea:not([aria-hidden])'), ' Every one we docked at. ');
    act(() => { create.click(); });
    await settle();

    expect(apis.collections.add).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Stations', content: 'Every one we docked at.', draft: true, access: expect.any(String),
      }),
      naomi,
    );
    expect(apis.collections.add.mock.calls[0][0].access).not.toBe('');
    // A collection has no order of dates to choose.
    expect(apis.collections.add.mock.calls[0][0]).not.toHaveProperty('newestFirst');
    expect(document.querySelector('[role=dialog]')).toBeNull();
    expect(box.textContent).toBe('opened');
  });

  it('makes a timeline newest first, unless oldest first is chosen', async () => {
    apis.timelines.add.mockResolvedValue({ data: { id: 23, type: 'com.anahita.medium.timeline', title: 'Ceres' } });
    draw(
      <Routes>
        <Route path="/" element={<AddCollection ns="timelines" owner={naomi} viewer={naomi} />} />
        <Route path="*" element={<p>opened</p>} />
      </Routes>,
    );
    await settle();

    act(() => { buttonNamed(i18n.t('timelines:add.button')).click(); });
    const dialog = document.querySelector('[role=dialog]');
    expect(dialog.textContent).toContain(i18n.t('timelines:order.label'));
    expect(dialog.textContent).toContain(i18n.t('timelines:order.newest'));
    type(dialog.querySelector('input[type=text]'), 'Ceres Station 2026');
    act(() => { buttonNamed(i18n.t('timelines:add.make')).click(); });
    await settle();
    expect(apis.timelines.add.mock.calls[0][0].newestFirst).toBe(true);

    act(() => { root.unmount(); });
    root = createRoot(box);
    draw(<AddCollection ns="timelines" owner={naomi} viewer={naomi} />);
    await settle();
    act(() => { buttonNamed(i18n.t('timelines:add.button')).click(); });
    // Oldest first, chosen from the select's list.
    const select = [...document.querySelectorAll('[role=dialog] [role=combobox]')].find((each) => {
      return each.textContent === i18n.t('timelines:order.newest');
    });
    act(() => { select.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true })); });
    const oldest = [...document.querySelectorAll('[role=option]')].find((each) => {
      return each.textContent === i18n.t('timelines:order.oldest');
    });
    act(() => { oldest.click(); });
    type(document.querySelector('[role=dialog] input[type=text]'), 'Tycho, from the start');
    act(() => { buttonNamed(i18n.t('timelines:add.make')).click(); });
    await settle();
    expect(apis.timelines.add.mock.calls[1][0].newestFirst).toBe(false);
  });

  it('auto-generates a timeline only once its terms and times are sound', async () => {
    draw(<AddCollection ns="timelines" owner={naomi} viewer={naomi} />);
    await settle();

    act(() => { buttonNamed(i18n.t('timelines:add.button')).click(); });
    type(document.querySelector('[role=dialog] input[type=text]'), 'Ceres Station 2026');
    expect(buttonNamed(i18n.t('timelines:add.make')).disabled).toBe(false);

    const auto = [...document.querySelectorAll('[role=dialog] input[type=checkbox]')][0];
    act(() => { auto.click(); });
    const generate = buttonNamed(i18n.t('timelines:generate.make'));
    expect(generate.disabled).toBe(true);
    expect(document.querySelector('[role=status]').textContent)
      .toBe(i18n.t('timelines:generate.narrow'));
    expect(apis.timelines.previewGenerate).not.toHaveBeenCalled();
    // How often it gathers, there from the start so that nothing moves, and
    // chosen once its end is still to come (roadmap row 206).
    await settle();
    const gather = [...document.querySelectorAll('[role=dialog] [role=combobox]')]
      .find((each) => { return each.getAttribute('aria-disabled') === 'true'; });
    expect(gather).toBeTruthy();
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

  // THE RULE THIS GUARDS (roadmap row 206): whoever may change a timeline that
  // keeps recording sees it, and can stop it; one that is not, shows nothing.
  describe('a recording timeline', () => {
    const timeline = { id: 30, type: 'node.medium.curation-service.timeline.v1' };

    it('says so, and stops when asked', async () => {
      apis.timelines.readRecording.mockResolvedValue({
        data: { every: 'hourly', end: '2026-12-18T05:00:00Z', next: '2026-12-16T06:00:00Z' },
      });
      apis.timelines.stopRecording.mockResolvedValue({});
      draw(<Recording medium={timeline} />);
      await settle();

      const chip = [...document.querySelectorAll('[role=button]')]
        .find((each) => { return each.textContent === i18n.t('timelines:recording.chip'); });
      expect(chip).toBeTruthy();
      act(() => { chip.click(); });
      await settle();
      act(() => { buttonNamed(i18n.t('timelines:recording.stop')).click(); });
      await settle();

      expect(apis.timelines.stopRecording).toHaveBeenCalledWith(30);
      expect(document.body.textContent).not.toContain(i18n.t('timelines:recording.chip'));
    });

    it('shows nothing when it is not recording', async () => {
      apis.timelines.readRecording.mockRejectedValue(new Error('404'));
      draw(<Recording medium={timeline} />);
      await settle();
      expect(document.body.textContent).not.toContain(i18n.t('timelines:recording.chip'));
    });
  });
});
