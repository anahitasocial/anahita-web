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
import AddCollection, { RecordOnDialog, mayMake } from '../AddCollection';
import { forgetLimits } from '../useGenerate';
import PublishDraft, { DraftChip } from '../PublishDraft';
import Recorder, { span, useRecording } from '../Recorder';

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
          return Promise.resolve({ data: { every: ['hourly', 'daily'], days: 10 } });
        }),
        readRecording: vi.fn(),
        startRecording: vi.fn(),
        stopRecording: vi.fn(),
        runningRecordings: vi.fn(),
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

  // A field by its label, as somebody finds it.
  const inputLabelled = (within, label) => {
    const found = [...within.querySelectorAll('label')].find((each) => {
      return each.textContent.replace(/\s*\*$/, '').trim() === label;
    });
    return found ? document.getElementById(found.htmlFor) : null;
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
    forgetLimits();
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

  // THE RULE THIS GUARDS (roadmap row 220, the user, 2026-12-16): the
  // header's + makes an empty timeline in one step, to be filled by hand;
  // its red dot, beside it, records one.
  it('makes an empty timeline with the +, in one step', async () => {
    draw(<AddCollection ns="timelines" owner={naomi} viewer={naomi} />);
    await settle();

    expect(buttonNamed(i18n.t('timelines:add.record'))).toBeDefined();
    act(() => { buttonNamed(i18n.t('timelines:add.button')).click(); });
    await settle();
    const dialog = document.querySelector('[role=dialog]');
    type(dialog.querySelector('input[type=text]'), 'Ceres Station 2026');
    expect(buttonNamed(i18n.t('timelines:add.make')).disabled).toBe(false);
    expect(buttonNamed(i18n.t('actions:next'))).toBeUndefined();
    expect(dialog.textContent).not.toContain(i18n.t('timelines:generate.steps.terms'));
    expect(apis.timelines.previewGenerate).not.toHaveBeenCalled();
  });

  it('has no red dot on a server that records nothing, nor for collections', async () => {
    apis.timelines.recordingLimits.mockResolvedValueOnce({ data: { every: [], days: 0 } });
    draw(<AddCollection ns="timelines" owner={naomi} viewer={naomi} />);
    await settle();
    expect(buttonNamed(i18n.t('timelines:add.button'))).toBeDefined();
    expect(buttonNamed(i18n.t('timelines:add.record'))).toBeUndefined();

    act(() => { root.unmount(); });
    root = createRoot(box);
    draw(<AddCollection ns="collections" owner={naomi} viewer={naomi} />);
    await settle();
    expect(buttonNamed(i18n.t('timelines:add.record'))).toBeUndefined();
  });

  const toRecord = async () => {
    draw(<AddCollection ns="timelines" owner={naomi} viewer={naomi} />);
    await settle();
    act(() => { buttonNamed(i18n.t('timelines:add.record')).click(); });
    await settle();
    let dialog = document.querySelector('[role=dialog]');
    expect(dialog.querySelectorAll('.MuiStep-root')).toHaveLength(3);
    type(dialog.querySelector('input[type=text]'), 'Ceres');
    act(() => { buttonNamed(i18n.t('actions:next')).click(); });

    // The posts: Next only once there is a hashtag or a location.
    expect(buttonNamed(i18n.t('actions:next')).disabled).toBe(true);
    dialog = document.querySelector('[role=dialog]');
    const hashtags = inputLabelled(dialog, i18n.t('customFeeds:form.hashtags'));
    type(hashtags, 'ceres');
    act(() => {
      hashtags.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(buttonNamed(i18n.t('actions:next')).disabled).toBe(false);
    act(() => { buttonNamed(i18n.t('actions:next')).click(); });
  };

  // THE RULE THIS GUARDS (roadmap row 220, the user, 2026-12-16): a
  // recorded timeline is made in three steps under a stepper, what it is,
  // the posts it gathers, then when: Record, from now, for its days, and
  // published when done if asked. Back returns with everything kept.
  it('records a timeline in three steps', async () => {
    apis.timelines.addGenerated.mockResolvedValue({
      data: { id: 31, type: 'node.medium.curation-service.timeline.v1', title: 'Ceres' },
    });
    await toRecord();

    const dialog = document.querySelector('[role=dialog]');
    expect(dialog.textContent).toContain(i18n.t('timelines:generate.daysCount', { count: 10 }));
    // Back, and the hashtag is still there.
    act(() => { buttonNamed(i18n.t('actions:back')).click(); });
    expect(document.querySelector('[role=dialog]').textContent).toContain('ceres');
    act(() => { buttonNamed(i18n.t('actions:next')).click(); });

    const publish = [...document.querySelectorAll('[role=dialog] input[type=checkbox]')].find((each) => {
      return each.closest('label').textContent === i18n.t('timelines:generate.publishWhenDone');
    });
    act(() => { publish.click(); });
    const make = document.querySelector('[role=dialog] button[type=submit]');
    expect(make.textContent).toBe(i18n.t('timelines:generate.make'));
    act(() => { make.click(); });
    await settle();

    const sent = apis.timelines.addGenerated.mock.calls[0][0];
    expect(sent.title).toBe('Ceres');
    expect(sent.generate.days).toBe(10);
    expect(sent.generate.publishWhenDone).toBe(true);
    expect(sent.generate.definition.filters.hashtagsAny).toEqual(['ceres']);
    expect(Date.now() - new Date(sent.generate.start).getTime()).toBeLessThan(60 * 1000);
    expect(apis.timelines.previewGenerate).not.toHaveBeenCalled();
  });

  // THE RULE THIS GUARDS (roadmap row 220): Capture is a time that has
  // passed, its start asked for, its posts counted before it is made, and
  // gathered once: no days.
  it('captures a time that has passed', async () => {
    apis.timelines.previewGenerate.mockResolvedValue({ data: { count: 2 } });
    apis.timelines.addGenerated.mockResolvedValue({
      data: { id: 32, type: 'node.medium.curation-service.timeline.v1', title: 'Ceres' },
    });
    await toRecord();

    const capture = [...document.querySelectorAll('[role=dialog] button')].find((each) => {
      return each.textContent === i18n.t('timelines:generate.capture') && each.getAttribute('aria-pressed');
    });
    act(() => { capture.click(); });
    const make = document.querySelector('[role=dialog] button[type=submit]');
    expect(make.textContent).toBe(i18n.t('timelines:generate.capture'));
    expect(make.disabled).toBe(true);
    expect(document.querySelector('[role=dialog] [role=status]').textContent)
      .toBe(i18n.t('timelines:generate.startNeeded'));

    // Two days ago, in the browser's own zone, as the field takes it.
    const began = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    began.setMinutes(0, 0, 0);
    const wall = new Date(began.getTime() - began.getTimezoneOffset() * 60 * 1000)
      .toISOString().slice(0, 16);
    type(document.querySelector('[role=dialog] input[type=datetime-local]'), wall);
    await act(async () => {
      await new Promise((resolve) => { setTimeout(resolve, 600); });
    });
    expect(document.querySelector('[role=dialog] [role=status]').textContent)
      .toBe(i18n.t('timelines:generate.count', { count: 2 }));
    // Counted for the profile it is on: its own posts, whoever may see them.
    expect(apis.timelines.previewGenerate.mock.calls[0][1]).toBe(naomi.id);
    expect(make.disabled).toBe(false);
    act(() => { make.click(); });
    await settle();

    const sent = apis.timelines.addGenerated.mock.calls[0][0].generate;
    expect(sent.start).toBe(began.toISOString().replace(/\.\d{3}Z$/, 'Z'));
    expect(sent).not.toHaveProperty('days');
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
    // The recorder, as a timeline's page has it, with its recording.
    /* eslint-disable react/prop-types */
    const Recorded = ({ medium }) => {
      const [recording, setRecording] = useRecording(medium.id, true);
      return <Recorder medium={medium} recording={recording} setRecording={setRecording} />;
    };
    /* eslint-enable react/prop-types */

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
      draw(<Recorded medium={timeline} />);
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

    // THE RULE THIS GUARDS (row 220, the user, 2026-12-16): Change what
    // it gathers starts from what it gathers now, the people who wrote
    // the posts too; a published timeline is not offered Publish when
    // done; Record sends the terms, for its days from now.
    it('changes what a published one gathers', async () => {
      const onDone = vi.fn();
      apis.timelines.startRecording.mockResolvedValue({ data: running });
      draw(
        <RecordOnDialog
          ns="timelines"
          timeline={{ ...timeline, draft: false }}
          recording={{
            ...running,
            publishWhenDone: true,
            definition: { filters: { hashtagsAny: ['ceres'], authors: [5] } },
            references: [{ ...naomi, name: 'Naomi Nagata' }],
          }}
          onClose={() => {}}
          onDone={onDone}
        />,
      );
      await settle();
      const dialog = document.querySelector('[role=dialog]');
      expect(dialog.textContent).toContain(i18n.t('timelines:recorder.change'));
      expect(dialog.textContent).toContain('Naomi Nagata');
      expect(dialog.textContent).toContain(i18n.t('timelines:generate.termsHelpBy'));
      act(() => { buttonNamed(i18n.t('actions:next')).click(); });
      await settle();
      expect(dialog.textContent).not.toContain(i18n.t('timelines:generate.publishWhenDone'));
      act(() => { dialog.querySelector('button[type=submit]').click(); });
      await settle();
      const [id, sent] = apis.timelines.startRecording.mock.calls[0];
      expect(id).toBe(30);
      expect(sent.definition.filters.hashtagsAny).toEqual(['ceres']);
      expect(sent.definition.filters.authors).toEqual([5]);
      expect(sent.days).toBe(3);
      expect(sent.publishWhenDone).toBe(false);
      expect(onDone).toHaveBeenCalledWith(running);
    });

    it('is not there on a timeline made by hand', async () => {
      apis.timelines.readRecording.mockRejectedValue(new Error('404'));
      draw(<Recorded medium={timeline} />);
      await settle();
      expect(buttonNamed(i18n.t('timelines:recorder.record'))).toBeUndefined();
    });
  });
});
