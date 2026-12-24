/* global globalThis, HTMLTextAreaElement */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';

import api from '../../../../api';
import ActorDecisions, { sentence, lines } from '../Decisions';
import { decisionsLink } from '../../../notifications/Browse/Actions';

const day = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString();
};

const disabled = {
  id: 40,
  action: 'profile-disabled',
  targetType: 'node.actor.person-service.person.v1',
  targetId: 21,
  targetName: 'worf',
  rule: 'Be kind',
  reason: 'Insults in replies.',
  createdAt: day(-1),
  appealEndsAt: day(19),
  canAppeal: true,
};

// THE RULE THIS GUARDS: each decision is one sentence, the reason and the
// appeal under it, and Appeal only while it can be (roadmap row 158 of
// anahita-services).
describe('a decision, said', () => {
  it('says what was decided, about the reader or a group', () => {
    expect(sentence(disabled)).toBe('Your account was disabled');
    expect(sentence({ ...disabled, action: 'post-deleted', targetName: 'Qapla' }))
      .toBe('Your post “Qapla” was deleted');
    expect(sentence({
      ...disabled, action: 'profile-archived', targetType: 'node.actor.group-service.group.v1', targetName: 'Ten Forward',
    })).toBe('Ten Forward was archived');
    expect(sentence({
      ...disabled,
      action: 'profile-archived',
      targetType: 'node.actor.group-service.group.v1',
      targetName: 'ten-forward',
      target: { name: 'Ten Forward' },
    })).toBe('Ten Forward was archived');
  });

  it('says why, and until when it can be appealed', () => {
    const said = lines(disabled);
    expect(said[0]).toBe('Reason: Be kind — Insults in replies.');
    expect(said[2]).toMatch(/^You can appeal until /);
    expect(lines({ ...disabled, canAppeal: false })[2]).toMatch(/^The time to appeal ended on /);
  });

  it('says the appeal and the answer, and a post back here only', () => {
    const said = lines({
      ...disabled,
      action: 'post-deleted',
      canAppeal: false,
      appeal: {
        id: 1, status: 'accepted', text: 'It was a quote.', note: 'You were right.',
      },
    });
    expect(said.slice(2)).toEqual([
      'Your appeal: It was a quote.',
      'Their answer: You were right.',
      'It is back on this server only. Other servers were told it was deleted.',
    ]);
  });
});

describe('the Decisions tab', () => {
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

  it('appeals a decision, and shows it appealed', async () => {
    const browse = vi.spyOn(api.abuseReports, 'browseDecisions').mockResolvedValue({
      data: { data: [disabled], pagination: { total: 1 } },
    });
    const appeal = vi.spyOn(api.abuseReports, 'appeal').mockResolvedValue({
      data: { id: 3, status: 'open', text: 'I quoted them.' },
    });

    act(() => {
      root.render(<MemoryRouter><ActorDecisions profileId={7} /></MemoryRouter>);
    });
    await flush();
    expect(browse).toHaveBeenCalledWith({ profileId: 7, limit: 20, offset: 0 });
    expect(box.textContent).toContain('Your account was disabled');

    const button = Array.from(box.querySelectorAll('button')).find((each) => {
      return each.textContent === 'Appeal';
    });
    act(() => { button.click(); });
    const field = document.querySelector('textarea[name="text"]');
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    act(() => {
      setValue.call(field, 'I quoted them.');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      document.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await flush();

    expect(appeal).toHaveBeenCalledWith(40, 'I quoted them.');
    expect(box.textContent).toContain('Appealed');
    expect(box.textContent).toContain('Your appeal: I quoted them.');
    expect(Array.from(box.querySelectorAll('button')).some((each) => {
      return each.textContent === 'Appeal';
    })).toBe(false);
  });
});

describe('View, in the bell', () => {
  const viewer = { id: 21, alias: 'worf' };

  it('leads to the reader\'s Decisions, or the group\'s', () => {
    expect(decisionsLink({ type: 'moderated', decision: disabled }, viewer))
      .toEqual({ to: '/people/worf/settings/decisions', state: undefined });
    expect(decisionsLink({
      type: 'appeal_answered',
      decision: disabled,
      target: { id: 7, type: 'node.actor.group-service.group.v1', alias: 'ten-forward' },
    }, viewer)).toEqual({ to: '/groups/7-ten-forward/settings', state: { tab: 'decisions' } });
    expect(decisionsLink({ type: 'reply_add' }, viewer)).toBe(null);
  });
});
