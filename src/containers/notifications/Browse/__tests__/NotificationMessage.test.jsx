/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';

import NotificationMessage, { decisionWhy } from '../NotificationMessage';

const worf = { id: 21, name: 'Worf', type: 'node.actor.person-service.person.v1' };
const dax = { id: 22, name: 'Jadzia Dax', type: 'node.actor.person-service.person.v1' };
const shelf = { id: 9, title: 'Mornings aboard', type: 'node.medium.curation-service.collection.v1' };
const note = { id: 7, type: 'node.medium.text-service.note.v1' };

// THE RULE THIS GUARDS: one's posts put in one collection are told as one,
// "Worf added 3 of your posts to Mornings aboard" (decision 50).
describe('a post put in a collection, told', () => {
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

  const told = (notification) => {
    act(() => {
      root.render(
        <MemoryRouter>
          <NotificationMessage
            notification={{
              type: 'collection_item_add', subject: worf, object: shelf, target: note, ...notification,
            }}
          />
        </MemoryRouter>,
      );
    });
    return box.textContent;
  };

  it('names the post, when it is one', () => {
    expect(told({ ids: [1] })).toBe('Worf added your post to Mornings aboard');
  });

  it('counts the posts, when one person put in several', () => {
    expect(told({ ids: [1, 2, 3] })).toBe('Worf added 3 of your posts to Mornings aboard');
  });

  it('counts the people, when several put them in', () => {
    expect(told({ ids: [1, 2], others: [dax] })).toBe('Worf and 1 other added your posts to Mornings aboard');
  });
});

// THE RULE THIS GUARDS (roadmap row 158 of anahita-services): a decision of
// the administrators says what was decided, about the reader or a profile
// they look after, and why, never who decided.
describe('a decision, told', () => {
  let box;
  let root;
  const rocinante = {
    id: 40, name: 'Rocinante', alias: 'rocinante', type: 'node.actor.group-service.group.v1',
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

  const decided = (decision, about = worf) => {
    const notification = {
      type: 'moderated',
      subject: about,
      object: { id: decision.id, type: 'moderation-log' },
      target: about,
      decision,
    };
    act(() => {
      root.render(
        <MemoryRouter>
          <NotificationMessage notification={notification} />
        </MemoryRouter>,
      );
    });
    return [box.textContent, decisionWhy(notification), box.querySelectorAll('a').length];
  };

  it('names a post taken down by its words, with no link', () => {
    expect(decided({
      id: 5, action: 'post-deleted', targetName: 'Today is a good day', reason: 'Off topic.', rule: 'Be kind',
    })).toEqual(['The administrators deleted your post “Today is a good day”', 'Reason: Be kind — Off topic.', 0]);
  });

  it('links a post given a warning', () => {
    const [said, , links] = decided({
      id: 6, action: 'warning-set', targetId: 7, targetType: note.type, targetName: 'Battle scenes',
    });
    expect(said).toBe('The administrators gave a content warning to your post “Battle scenes”');
    expect(links).toBe(1);
  });

  it('says a group, not the reader, when it is about a group', () => {
    expect(decided({ id: 8, action: 'profile-deleted', targetName: 'rocinante' }, rocinante)[0])
      .toBe('The administrators deleted Rocinante');
    expect(decided({ id: 9, action: 'profile-disabled' })[0]).toBe('The administrators disabled your account');
  });

  it('says nothing of why when no reason was given', () => {
    expect(decided({ id: 10, action: 'profile-archived' }, rocinante)[1]).toBe('');
  });

  // An appeal answered comes with the decision and the answer.
  const answered = (decision) => {
    const notification = {
      type: 'appeal_answered',
      object: { id: decision.id, type: 'moderation-log' },
      decision,
    };
    act(() => {
      root.render(
        <MemoryRouter>
          <NotificationMessage notification={notification} />
        </MemoryRouter>,
      );
    });
    return [box.textContent, decisionWhy(notification)];
  };

  it('says whether an appeal was accepted, and the answer', () => {
    expect(answered({
      id: 11, action: 'profile-disabled', appeal: 'rejected', appealNote: 'The replies were yours.',
    })).toEqual(['The administrators did not accept your appeal', 'Their answer: The replies were yours.']);
    expect(answered({ id: 12, action: 'profile-archived', appeal: 'accepted' }))
      .toEqual(['The administrators accepted your appeal and undid their decision', '']);
  });

  it('names the post an answer is about', () => {
    expect(answered({
      id: 14, action: 'post-deleted', appeal: 'rejected', targetName: 'Qapla',
    })[0]).toBe('The administrators did not accept your appeal about your post “Qapla”');
    expect(answered({
      id: 15, action: 'warning-set', appeal: 'accepted', targetName: 'Qapla',
    })[0]).toBe('The administrators accepted your appeal: the content warning on your post “Qapla” is gone');
  });

  it('says a post brought back is back on this server only', () => {
    expect(answered({
      id: 13, action: 'post-deleted', appeal: 'accepted', targetName: 'Qapla',
    })[0]).toBe('The administrators accepted your appeal: your post “Qapla” is back, on this server only');
  });

  // A group's removal (row 158, item 9): the group, the post's words, and
  // why, when a group of another server said.
  const removed = (removal) => {
    const notification = {
      type: 'removed_by_group',
      subject: rocinante,
      object: { id: removal.id, type: 'group-removal' },
      target: rocinante,
      removal,
    };
    act(() => {
      root.render(
        <MemoryRouter>
          <NotificationMessage notification={notification} />
        </MemoryRouter>,
      );
    });
    return [box.textContent, decisionWhy(notification), box.querySelectorAll('a').length];
  };

  it('says which group removed a post, and why', () => {
    expect(removed({ id: 16, targetName: 'Burn the Ring', reason: 'Off topic' }))
      .toEqual(['Rocinante removed your post “Burn the Ring”', 'Reason: Off topic', 1]);
    expect(removed({ id: 17 })).toEqual(['Rocinante removed your post', '', 1]);
  });
});
