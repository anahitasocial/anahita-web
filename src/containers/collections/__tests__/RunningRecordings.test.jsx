/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore } from 'redux';
import { vi } from 'vitest';

import apis from '../../../api';
import i18n from '../../../languages';
import { RunningRecordings } from '../RunningRecordings';
import RunningLine from '../RunningLine';

vi.mock('../../../api', () => {
  return {
    default: {
      timelines: {
        runningRecordings: vi.fn(),
        stopRecording: vi.fn(),
      },
    },
  };
});

vi.mock('../../../actions', () => {
  return {
    default: {
      app: { alert: { error: (message) => { return { type: 'ALERT_ERROR', message }; } } },
    },
  };
});

const settle = () => {
  return act(async () => {
    await new Promise((resolve) => { setTimeout(resolve, 0); });
  });
};

// THE RULE THIS GUARDS (roadmap row 220, the user, 2026-12-16): a list of
// timelines asks once which of them record, and each that does shows its
// clock and Stop on its card; the others show nothing.
describe('recorded timelines in a list', () => {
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
    vi.clearAllMocks();
  });

  const draw = (on) => {
    act(() => {
      root.render(
        <Provider store={createStore(() => { return {}; })}>
          <RunningRecordings ids={[30, 31]} on={on}>
            <section data-id="30"><RunningLine medium={{ id: 30 }} /></section>
            <section data-id="31"><RunningLine medium={{ id: 31 }} /></section>
          </RunningRecordings>
        </Provider>,
      );
    });
  };

  it('shows the clock and Stop of those that record, asked once', async () => {
    apis.timelines.runningRecordings.mockResolvedValue({
      data: {
        recordings: [{
          id: 30,
          runFrom: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          runUntil: new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString(),
        }],
      },
    });
    apis.timelines.stopRecording.mockResolvedValue({});
    draw(true);
    await settle();

    expect(apis.timelines.runningRecordings).toHaveBeenCalledTimes(1);
    expect(apis.timelines.runningRecordings).toHaveBeenCalledWith([30, 31]);
    const recording = box.querySelector('[data-id="30"]');
    expect(recording.querySelector('[role=timer]').textContent)
      .toBe(i18n.t('timelines:recorder.passed', { time: i18n.t('timelines:recorder.clock.hm', { h: 2, m: 0 }) }));
    expect(box.querySelector('[data-id="31"]').textContent).toBe('');

    // Turned over: the time left.
    act(() => { recording.querySelector('[role=timer]').closest('button').click(); });
    expect(recording.querySelector('[role=timer]').textContent).toContain(
      i18n.t('timelines:recorder.left', { time: '' }).trim(),
    );

    act(() => {
      recording.querySelector(`button[aria-label="${i18n.t('timelines:recorder.stop')}"]`).click();
    });
    await settle();
    expect(apis.timelines.stopRecording).toHaveBeenCalledWith(30);
    expect(recording.textContent).toBe('');
  });

  it('asks nothing where it is not on', async () => {
    draw(false);
    await settle();
    expect(apis.timelines.runningRecordings).not.toHaveBeenCalled();
    expect(box.textContent).toBe('');
  });
});
