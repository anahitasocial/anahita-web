/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import Numbers, { numberLines, numberLine } from '../Numbers';

const stats = {
  people: { local: 9, fediverse: 1200, bluesky: 40 },
  groups: { local: 3, fediverse: 0 },
  eventsComingUp: { local: 0, fediverse: 0 },
  activeMonth: { local: 1, elsewhere: 380 },
  nodes: 29224,
};

// THE RULE THIS GUARDS (roadmap row 233): the guest Home says the server in
// numbers, here and from other servers, the fediverse and Bluesky together;
// nought elsewhere is not said, a line with nothing in it is left out, and
// a server that said no numbers shows no section.
describe('this server in numbers', () => {
  it('says each line here and from other servers', () => {
    expect(numberLines(stats).map(numberLine)).toEqual([
      '9 people here, 1,240 from other servers',
      '3 groups here',
      '1 active this month, 380 from other servers',
      '29,224 things kept',
    ]);
  });

  it('is nothing without numbers', () => {
    expect(numberLines(undefined)).toEqual([]);
    expect(numberLines({})).toEqual([]);

    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const box = document.createElement('div');
    const root = createRoot(box);
    act(() => { root.render(<Numbers stats={null} />); });
    expect(box.textContent).toBe('');
    act(() => { root.render(<Numbers stats={stats} />); });
    expect(box.querySelector('h2').textContent).toBe('This server in numbers');
    expect(box.querySelectorAll('li')).toHaveLength(4);
    act(() => { root.unmount(); });
  });
});
