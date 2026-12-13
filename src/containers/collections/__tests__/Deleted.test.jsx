/* global globalThis */
import React, { act } from 'react';
import PropTypes from 'prop-types';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';

import apis from '../../../api';
import { announceNodeDeleted } from '../../../actions/nodeDeleted';
import useDrafts from '../useDrafts';
import usePins from '../usePins';

// The server, played by the test.
vi.mock('../../../api', () => {
  return {
    default: {
      timelines: { browse: vi.fn(), pins: vi.fn() },
    },
  };
});

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const ceres = { id: 31, title: 'Ceres Station' };
const tycho = { id: 32, title: 'Tycho Station' };

const Shown = ({ owner }) => {
  const drafts = useDrafts('timelines', owner, true);
  const pins = usePins('timelines', owner) || [];
  return (
    <p>
      {`drafts ${drafts.map((n) => { return n.id; }).join(',')}; pins ${pins.map((n) => { return n.id; }).join(',')}`}
    </p>
  );
};

Shown.propTypes = { owner: PropTypes.number.isRequired };

const draw = async (container, root, owner) => {
  await act(async () => { root.render(<Shown owner={owner} />); });
  return container.textContent;
};

describe('a deleted collection or timeline', () => {
  let container;
  let root;

  beforeEach(() => {
    apis.timelines.browse.mockResolvedValue({ data: { data: [ceres, tycho] } });
    apis.timelines.pins.mockResolvedValue({ data: { data: [tycho, ceres] } });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    container.remove();
  });

  it('leaves the drafts and the pins at once', async () => {
    expect(await draw(container, root, 5)).toBe('drafts 31,32; pins 32,31');
    await act(async () => { announceNodeDeleted('timelines', 32); });
    expect(container.textContent).toBe('drafts 31; pins 31');
  });

  it('stays out of the pins kept, for a profile read after it', async () => {
    await draw(container, root, 6);
    act(() => { root.unmount(); });
    await act(async () => { announceNodeDeleted('timelines', 31); });
    root = createRoot(container);
    expect(await draw(container, root, 6)).toBe('drafts 31,32; pins 32');
    expect(apis.timelines.pins).toHaveBeenCalledTimes(1);
  });

  it('of another kind changes nothing', async () => {
    await draw(container, root, 7);
    await act(async () => { announceNodeDeleted('collections', 31); });
    expect(container.textContent).toBe('drafts 31,32; pins 32,31');
  });
});
