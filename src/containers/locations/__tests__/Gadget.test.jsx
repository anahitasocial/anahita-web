/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';

import api from '../../../api';
import LocationsGadget from '../Gadget';
import useAddLocation from '../useAddLocation';
import { announceChanged } from '../useLocations';

// The server, played by the test.
vi.mock('../../../api', () => {
  return {
    default: {
      locations: { browse: vi.fn() },
    },
  };
});

// The map, the rows, the remove button and the dialog are not this test's.
vi.mock('../../../components/Maps', () => {
  return { AnahitaMap: () => { return null; } };
});
vi.mock('../Browse/ListItem', () => {
  // eslint-disable-next-line react/prop-types
  return { default: ({ location }) => { return <li>{location.name}</li>; } };
});
vi.mock('../../controls/tags/location/Delete', () => {
  return { default: () => { return null; } };
});
vi.mock('../Add', () => {
  // eslint-disable-next-line react/prop-types
  return { default: ({ isOpen }) => { return isOpen ? <div>dialog</div> : null; } };
});

const answer = (locations) => {
  api.locations.browse.mockResolvedValue({ data: { data: locations } });
};

const settle = () => {
  return act(async () => {
    await new Promise((resolve) => { setTimeout(resolve, 0); });
  });
};

const worf = { id: 5, username: 'worf' };
const note = { id: 7, author: worf, owner: worf };

// THE RULE THIS GUARDS: the Locations card takes no room until there is a
// location; adding one is in the profile's or the post's menu (the user,
// 2026-12-06).
describe('Locations', () => {
  let box;
  let root;
  let locate;

  // eslint-disable-next-line react/prop-types
  const Menu = ({ viewer, node }) => {
    locate = useAddLocation(viewer, node);
    return locate.dialog;
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    api.locations.browse.mockReset();
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
  });

  it('draws nothing when there is no location, not even while asking', async () => {
    answer([]);
    act(() => { root.render(<LocationsGadget node={note} viewer={worf} />); });
    expect(box.innerHTML).toBe('');
    await settle();
    expect(box.innerHTML).toBe('');
  });

  it('shows the card once one is added from the menu', async () => {
    answer([]);
    act(() => { root.render(<LocationsGadget node={note} viewer={worf} />); });
    await settle();
    expect(box.innerHTML).toBe('');

    answer([{ id: 11, name: 'Ops' }]);
    act(() => { announceChanged(8); });
    await settle();
    expect(box.innerHTML).toBe('');

    act(() => { announceChanged(7); });
    await settle();
    expect(box.textContent).toContain('Ops');
  });

  it('offers Add location to whoever may tie the post to a place', async () => {
    act(() => { root.render(<Menu viewer={worf} node={note} />); });
    expect(locate.canAdd).toBe(true);
    // Nothing asked of the server, nor any dialog, until it is opened.
    expect(api.locations.browse).not.toHaveBeenCalled();
    expect(box.textContent).toBe('');

    answer([]);
    act(() => { locate.open(); });
    await settle();
    expect(box.textContent).toBe('dialog');
    expect(api.locations.browse).toHaveBeenCalledTimes(1);

    act(() => { root.render(<Menu viewer={{ id: 6, username: 'dax' }} node={note} />); });
    expect(locate.canAdd).toBe(false);
    act(() => { root.render(<Menu viewer={null} node={note} />); });
    expect(locate.canAdd).toBe(false);
  });
});
