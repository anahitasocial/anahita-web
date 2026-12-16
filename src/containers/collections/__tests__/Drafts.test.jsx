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
import Recorder, { span } from '../Recorder';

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
        recordingLimits: vi.fn(() => {
          return Promise.resolve({ data: { every: ['hourly', 'daily'], days: 10, backDays: 30 } });
        }),
        readRecording: vi.fn(),
        startRecording: vi.fn(),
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
      timelines: { read: vi.fn((id) => { return { type: 'READ', id }; }) },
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

  // THE RULE THIS GUARDS (roadmap row 220): the posts to gather are
  // optional: left empty, the timeline is made to be filled by hand, its
  // button Create, and nothing is counted.
  it('makes an empty timeline when nothing is to be gathered', async () => {
    draw(<AddCollection ns="timelines" owner={naomi} viewer={naomi} />);
    await settle();

    act(() => { buttonNamed(i18n.t('timelines:add.button')).click(); });
    await settle();
    type(document.querySelector('[role=dialog] input[type=text]'), 'Ceres Station 2026');
    expect(buttonNamed(i18n.t('timelines:add.make')).disabled).toBe(false);
    expect(buttonNamed(i18n.t('timelines:generate.make'))).toBeUndefined();
    expect(document.querySelector('[role=status]').textContent)
      .toBe(i18n.t('timelines:generate.empty'));
    // There from the start, so that nothing moves: its days, of the
    // server's most.
    expect(document.body.textContent).toContain(i18n.t('timelines:generate.days'));
    expect(apis.timelines.previewGenerate).not.toHaveBeenCalled();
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

  // THE RULE THIS GUARDS (roadmap row 220): whoever may change a recorded
  // timeline has its recorder: Stop while it records, Record while it is
  // stopped, and its clock; a timeline made by hand has none.
  describe('a recorded timeline', () => {
    const timeline = { id: 30, type: 'node.medium.curation-service.timeline.v1' };
    const running = {
      recording: true,
      start: '2026-12-15T05:00:00Z',
      end: null,
      days: 3,
      every: 'hourly',
      runFrom: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      runUntil: new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString(),
      next: null,
    };

    it('stops, then records again', async () => {
      apis.timelines.readRecording.mockResolvedValue({ data: running });
      apis.timelines.stopRecording.mockResolvedValue({});
      apis.timelines.startRecording.mockResolvedValue({ data: running });
      draw(<Recorder medium={timeline} />);
      await settle();

      expect(document.querySelector('[role=timer]').textContent)
        .toBe(i18n.t('timelines:recorder.passed', { time: span(2 * 60 * 60 * 1000) }));
      // A tap turns the clock to the time left.
      act(() => { buttonNamed(i18n.t('timelines:recorder.showLeft')).click(); });
      expect(document.querySelector('[role=timer]').textContent).toContain('1 d');

      act(() => { buttonNamed(i18n.t('timelines:recorder.stop')).click(); });
      await settle();
      expect(apis.timelines.stopRecording).toHaveBeenCalledWith(30);
      expect(document.body.textContent).toContain(i18n.t('timelines:recorder.stopped', { count: 3 }));

      act(() => { buttonNamed(i18n.t('timelines:recorder.record')).click(); });
      await settle();
      expect(apis.timelines.startRecording).toHaveBeenCalledWith(30);
      expect(actions.timelines.read).toHaveBeenCalledWith(30);
      expect(buttonNamed(i18n.t('timelines:recorder.stop'))).toBeTruthy();
    });

    it('is not there on a timeline made by hand', async () => {
      apis.timelines.readRecording.mockRejectedValue(new Error('404'));
      draw(<Recorder medium={timeline} />);
      await settle();
      expect(buttonNamed(i18n.t('timelines:recorder.record'))).toBeUndefined();
    });
  });
});
