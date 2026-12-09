/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import TimelineList from '../TimelineList';
import { canTurnOrder } from '../TimelineOrder';

const amos = {
  id: 5, alias: 'amos', type: 'node.actor.person-service.person.v1', name: 'Amos Burton',
};
const belt = {
  id: 41,
  type: 'node.medium.curation-service.timeline.v1',
  owner: amos,
  author: amos,
  authorized: { edit: true },
};
const posts = [
  { id: 1, title: 'Ceres', dated: { date: '2340', precision: 'year', label: 'Before' } },
  { id: 2, title: 'Tycho', dated: { date: '2345-06', precision: 'month' } },
];

describe('who may turn a timeline over', () => {
  it('is whoever may change a timeline, never a collection', () => {
    expect(canTurnOrder(amos, belt)).toBe(true);
    expect(canTurnOrder(null, belt)).toBe(false);
    expect(canTurnOrder(amos, { ...belt, type: 'node.medium.curation-service.collection.v1' })).toBe(false);
  });
});

describe('a timeline in one column', () => {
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

  it('shows each date and label above a small card that opens the post', () => {
    const onOpen = vi.fn();
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <TimelineList posts={posts} onOpen={onOpen} />
        </ThemeProvider>,
      );
    });

    const items = [...box.querySelectorAll('.MuiTimelineItem-root')];
    expect(items.length).toBe(2);
    expect(items[0].textContent).toBe('2340BeforeCeres');
    expect(items[1].textContent).toBe('June 2345Tycho');

    act(() => { items[1].querySelector('button').click(); });
    expect(onOpen).toHaveBeenCalledWith(2);
  });
});
