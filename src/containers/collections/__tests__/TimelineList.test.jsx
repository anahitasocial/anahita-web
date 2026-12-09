/* global globalThis, KeyboardEvent */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';

import TimelineList from '../TimelineList';
import { CaptionDialog } from '../TimelineCaption';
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
  { id: 1, title: 'Ceres', dated: { date: '2340', precision: 'year', caption: 'Before the riots.\nWater was short.' } },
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

  it('shows each date above a small card, its caption in place of the title, that opens the post', () => {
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
    expect(items[0].textContent).toBe('2340Before the riots.\nWater was short.');
    // No ⋮ where the viewer may not change the timeline.
    expect(box.querySelector('[aria-label="More"]')).toBe(null);
    expect(items[1].textContent).toBe('June 2345Tycho');

    act(() => { items[1].querySelector('button').click(); });
    expect(onOpen).toHaveBeenCalledWith(2);
  });
});

describe('a caption, written', () => {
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

  it('is saved on Enter, trimmed, and Shift and Enter is a new line', () => {
    const onSave = vi.fn();
    act(() => {
      root.render(
        <ThemeProvider theme={createTheme()}>
          <CaptionDialog caption="  The Cant  " onSave={onSave} onClose={() => {}} />
        </ThemeProvider>,
      );
    });
    const field = document.querySelector('textarea[aria-label="Caption"]');
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true }));
    });
    expect(onSave).not.toHaveBeenCalled();
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(onSave).toHaveBeenCalledWith('The Cant');
  });
});
