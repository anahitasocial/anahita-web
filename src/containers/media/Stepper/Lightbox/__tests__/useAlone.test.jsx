/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import useAlone from '../useAlone';

const photo = {
  id: 1,
  portraitUrls: { large: { url: 'https://a.example/large.jpg' } },
};
const note = { id: 2, body: 'No picture here' };

const press = (code, target = window) => {
  act(() => {
    target.dispatchEvent(new window.KeyboardEvent('keydown', { code, bubbles: true }));
  });
};

describe('useAlone', () => {
  let box;
  let root;
  let seen;

  const View = (props) => {
    seen = useAlone(props);
    return null;
  };

  const draw = (props) => {
    act(() => {
      root.render(<View {...props} />);
    });
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    root = createRoot(box);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
  });

  it('shows the picture alone and the post again', () => {
    draw({ medium: photo });
    expect(seen.canAlone).toBe(true);
    expect(seen.alone).toBe(false);
    act(() => { seen.toggleAlone(); });
    expect(seen.alone).toBe(true);
    act(() => { seen.toggleAlone(); });
    expect(seen.alone).toBe(false);
  });

  it('is toggled by I, but not while somebody types', () => {
    draw({ medium: photo });
    press('KeyI');
    expect(seen.alone).toBe(true);

    const box2 = document.createElement('textarea');
    document.body.appendChild(box2);
    press('KeyI', box2);
    expect(seen.alone).toBe(true);
    box2.remove();
  });

  it('stays so while stepping to another picture', () => {
    draw({ medium: photo });
    act(() => { seen.toggleAlone(); });
    draw({ medium: { ...photo, id: 3 } });
    expect(seen.alone).toBe(true);
  });

  it('shows the post where there is no picture or it is being edited', () => {
    draw({ medium: photo });
    act(() => { seen.toggleAlone(); });
    draw({ medium: note });
    expect(seen.canAlone).toBe(false);
    expect(seen.alone).toBe(false);
    draw({ medium: photo, editing: true });
    expect(seen.alone).toBe(false);
    // And alone again after, as it was chosen.
    draw({ medium: photo });
    expect(seen.alone).toBe(true);
  });

  it('steps back one level with Esc: the post first, then closes', () => {
    const closed = vi.fn();
    draw({ medium: photo });
    act(() => { seen.toggleAlone(); });
    act(() => { seen.closeWith(closed)({}, 'escapeKeyDown'); });
    expect(seen.alone).toBe(false);
    expect(closed).not.toHaveBeenCalled();
    act(() => { seen.closeWith(closed)({}, 'escapeKeyDown'); });
    expect(closed).toHaveBeenCalledTimes(1);
  });
});
