/* global globalThis, HTMLTextAreaElement */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore } from 'redux';

import api from '../../../../api';
import ReportsAppeals, { title, lines } from '../Appeals';

// The alerts and the admin counts, as the store is told them.
vi.mock('../../../../actions', () => {
  return {
    default: {
      app: { alert: { error: (body) => { return { type: 'ALERT', body }; } } },
      admin: { readCounts: () => { return { type: 'COUNTS' }; } },
    },
  };
});

const worf = { id: 21, name: 'Worf', alias: 'worf' };
const picard = { id: 3, name: 'Jean-Luc Picard', alias: 'jeanluc' };
const janeway = { id: 4, name: 'Kathryn Janeway', alias: 'kathryn' };

const open = {
  id: 9,
  status: 'open',
  text: 'It was about the menu in Ten Forward.',
  createdAt: '2026-12-24T10:00:00Z',
  person: worf,
  decidedBy: picard,
  canAnswer: true,
  decision: {
    id: 40,
    action: 'post-deleted',
    targetType: 'node.medium.text-service.note.v1',
    targetId: 500,
    targetName: 'Prune juice is a warrior\'s drink',
    rule: 'Be kind',
    reason: 'Off topic',
    createdAt: '2026-12-23T10:00:00Z',
  },
};

// THE RULE THIS GUARDS: an appeal is a few words naming what was decided,
// who appealed and who decided, the reason, the person's words, and the
// answer once there is one (roadmap row 158 of anahita-services, item 8).
describe('an appeal, said', () => {
  it('names the decision, its post or its profile', () => {
    expect(title(open)).toBe('The deletion of the post “Prune juice is a warrior\'s drink”');
    expect(title({
      ...open,
      decision: {
        ...open.decision,
        action: 'profile-archived',
        targetType: 'node.actor.group-service.group.v1',
        targetName: 'ten-forward',
        target: { name: 'Ten Forward' },
      },
    })).toBe('Archiving Ten Forward');
    expect(title({ ...open, decision: { action: 'something-else' } })).toBe('A decision');
  });

  it('says who, why, their words, and the answer', () => {
    const said = lines(open);
    expect(said[0]).toMatch(/^Appealed by Worf on /);
    expect(said[1]).toMatch(/^Decided by Jean-Luc Picard on /);
    expect(said[2]).toBe('Reason: Be kind — Off topic');
    expect(said[3]).toBe('“It was about the menu in Ten Forward.”');
    expect(said).toHaveLength(4);

    const done = lines({
      ...open, status: 'rejected', answeredBy: janeway, answeredAt: '2026-12-24T12:00:00Z', note: 'Off topic all the same.',
    });
    expect(done[4]).toMatch(/^Rejected by Kathryn Janeway on /);
    expect(done[5]).toBe('Their note: Off topic all the same.');
  });

  it('says an administrator\'s own decision waits for another', () => {
    expect(lines({ ...open, canAnswer: false }, true)).toContain(
      'Another administrator answers this: the decision was yours.',
    );
  });
});

describe('answering an appeal', () => {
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
    vi.restoreAllMocks();
  });

  const flush = () => {
    return act(() => { return new Promise((done) => { setTimeout(done, 0); }); });
  };

  const draw = (dispatched) => {
    const state = { session: { viewer: janeway } };
    const store = createStore((current = state, action) => {
      dispatched.push(action);
      return current;
    });
    act(() => {
      root.render(<Provider store={store}><ReportsAppeals status="open" /></Provider>);
    });
  };

  const press = (label, within = box) => {
    const button = Array.from(within.querySelectorAll('button')).find((each) => {
      return each.textContent === label;
    });
    act(() => { button.click(); });
  };

  it('accepts with a note, takes it off the list, and counts again', async () => {
    const browse = vi.spyOn(api.abuseReports, 'browseAppeals').mockResolvedValue({
      data: { data: [open], pagination: { total: 1 } },
    });
    const accept = vi.spyOn(api.abuseReports, 'acceptAppeal').mockResolvedValue({ data: '' });
    const dispatched = [];
    draw(dispatched);
    await flush();
    expect(browse).toHaveBeenCalledWith({ status: 'open', limit: 20, offset: 0 });
    expect(box.textContent).toContain('Reject');

    press('Accept');
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog.textContent).toContain('The post comes back, on this server only. Worf is told');
    const field = dialog.querySelector('textarea[name="note"]');
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    act(() => {
      setValue.call(field, ' Ten Forward does serve it. ');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      dialog.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await flush();

    expect(accept).toHaveBeenCalledWith(9, 'Ten Forward does serve it.');
    expect(box.textContent).toContain('Nothing is waiting. No open appeals.');
    expect(dispatched.some((action) => { return action.type === 'COUNTS'; })).toBe(true);
  });

  it('keeps the appeal open when what it was about is gone', async () => {
    vi.spyOn(api.abuseReports, 'browseAppeals').mockResolvedValue({
      data: { data: [open], pagination: { total: 1 } },
    });
    vi.spyOn(api.abuseReports, 'acceptAppeal').mockRejectedValue({
      response: { status: 409, data: { error: 'gone' } },
    });
    draw([]);
    await flush();
    press('Accept');
    const dialog = document.querySelector('[role="dialog"]');
    act(() => {
      dialog.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await flush();
    expect(document.querySelector('[role="dialog"]').textContent)
      .toContain('The appeal stays open.');
  });

  it('offers no answer on an appeal the viewer may not answer', async () => {
    vi.spyOn(api.abuseReports, 'browseAppeals').mockResolvedValue({
      data: { data: [{ ...open, canAnswer: false, decidedBy: janeway }], pagination: { total: 1 } },
    });
    draw([]);
    await flush();
    expect(Array.from(box.querySelectorAll('button')).map((each) => { return each.textContent; }))
      .not.toContain('Accept');
    expect(box.textContent).toContain('the decision was yours');
  });
});
