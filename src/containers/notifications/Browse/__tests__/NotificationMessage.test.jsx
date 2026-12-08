/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';

import NotificationMessage from '../NotificationMessage';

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
