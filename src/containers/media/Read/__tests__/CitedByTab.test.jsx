/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';

import api from '../../../../api';
import CitedByTab, { useIsCited } from '../CitedByTab';

// The server, played by the test.
vi.mock('../../../../api', () => {
  return {
    default: {
      citations: { citedBy: vi.fn() },
    },
  };
});

// What the post's Cited by list rows draw is not this test's.
vi.mock('../../../../components/Citations', () => {
  return {
    // eslint-disable-next-line react/prop-types
    PostRow: ({ post }) => { return <li>{post.title}</li>; },
  };
});

const answer = (posts) => {
  api.citations.citedBy.mockResolvedValue({
    data: { data: posts, pagination: { total: posts.length } },
  });
};

const settle = () => {
  return act(async () => {
    await new Promise((resolve) => { setTimeout(resolve, 0); });
  });
};

// THE RULE THIS GUARDS: Cited by is shown only where something cites the
// post, on its page and in the light box (the user, 2026-12-07).
describe('Cited by', () => {
  let box;
  let root;
  let cited;

  // eslint-disable-next-line react/prop-types
  const Tab = ({ medium }) => {
    cited = useIsCited(medium);
    return null;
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

  it('draws nothing on a page when nothing cites the post, not even while asking', async () => {
    answer([]);
    act(() => { root.render(<CitedByTab medium={{ id: 7 }} titled />); });
    expect(box.innerHTML).toBe('');
    await settle();
    expect(box.innerHTML).toBe('');
  });

  it('lists what cites it under its title', async () => {
    answer([{ id: 9, title: 'Mornings aboard' }]);
    act(() => { root.render(<CitedByTab medium={{ id: 7 }} titled />); });
    await settle();
    expect(box.textContent).toContain('Mornings aboard');
  });

  it('tells the light box whether to offer the tab', async () => {
    answer([]);
    act(() => { root.render(<Tab medium={{ id: 7 }} />); });
    expect(cited).toBe(null);
    await settle();
    expect(cited).toBe(false);

    answer([{ id: 9, title: 'Mornings aboard' }]);
    act(() => { root.render(<Tab medium={{ id: 8 }} />); });
    await settle();
    expect(cited).toBe(true);
  });
});
