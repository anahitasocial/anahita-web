/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import MenuList from '@mui/material/MenuList';

import i18n from '../../../../languages';
import utils from '../../../../utils';
import ViewPostMenuItem from '../View';

const post = { id: 166613, type: 'node.medium.photo-service.photo.v1' };

// THE RULE THIS GUARDS (the user, 2026-12-13): View, in a post's menu
// wherever the post is, goes to its own page, for a card opens the light
// box; on that page itself it is not there.
describe('View in a post\'s menu', () => {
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

  const draw = async (at) => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={[at]}>
          <ThemeProvider theme={createTheme()}>
            <MenuList>
              <ViewPostMenuItem post={post} />
            </MenuList>
          </ThemeProvider>
        </MemoryRouter>,
      );
    });
  };

  it('links to the post\'s own page from anywhere else', async () => {
    await draw('/collections/12/');
    const link = box.querySelector('a[role="menuitem"]');
    expect(link).not.toBeNull();
    expect(link.textContent).toBe(i18n.t('actions:view'));
    expect(link.getAttribute('href')).toBe(utils.node.getURL(post));
  });

  it('is not there on the post\'s own page, by its slug or not', async () => {
    await draw(utils.node.getURL(post));
    expect(box.querySelector('[role="menuitem"]')).toBeNull();
    await draw('/photos/166613-a-title/');
    expect(box.querySelector('[role="menuitem"]')).toBeNull();
  });

  it('is there on another post of the same kind', async () => {
    await draw('/photos/1666130/');
    expect(box.querySelector('[role="menuitem"]')).not.toBeNull();
  });
});
