/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore } from 'redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import MenuList from '@mui/material/MenuList';
import { vi } from 'vitest';

import downloads from '../../../../utils/downloads';
import i18n from '../../../../languages';
import { DownloadMenuItem } from '../Download';

const PHOTO = 'node.medium.photo-service.photo.v1';
const VIDEO = 'node.medium.video-service.video.v1';

const photo = (id, files, download) => {
  return {
    id,
    type: PHOTO,
    files,
    authorized: { download },
  };
};

// THE RULE THIS GUARDS (the user, 2026-12-08): Download is in a post's
// menu wherever the post is, for whoever the server says may download it;
// one press for one file, and a list of the photos for a post of several.
describe('Download in a post\'s menu', () => {
  let box;
  let root;
  let started;
  let done;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    started = vi.spyOn(downloads, 'start').mockImplementation(() => {});
    done = vi.fn();
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
    started.mockRestore();
    document.body.innerHTML = '';
  });

  const draw = async (node) => {
    await act(async () => {
      root.render(
        <Provider store={createStore(() => { return {}; })}>
          <ThemeProvider theme={createTheme()}>
            <MenuList>
              <DownloadMenuItem node={node} onDone={done} />
            </MenuList>
          </ThemeProvider>
        </Provider>,
      );
    });
  };

  const item = () => {
    return [...document.querySelectorAll('[role="menuitem"]')].find((each) => {
      return each.textContent === i18n.t('actions:download');
    });
  };

  it('is not there when the server says no, or says nothing', async () => {
    await draw(photo(1, [{ position: 0 }], false));
    expect(item()).toBeUndefined();
    await draw({ id: 2, type: PHOTO, files: [] });
    expect(item()).toBeUndefined();
  });

  it('downloads a photo of one image, or a video, at the press', async () => {
    await draw(photo(3, [{ position: 0 }], true));
    await act(async () => { item().click(); });
    expect(started).toHaveBeenCalledWith(expect.stringMatching(/\/photos\/3\/download$/));
    expect(done).toHaveBeenCalled();

    await draw({ id: 4, type: VIDEO, authorized: { download: true } });
    await act(async () => { item().click(); });
    expect(started).toHaveBeenLastCalledWith(expect.stringMatching(/\/videos\/4\/download$/));
  });

  it('lists each image of a post of several, to download one', async () => {
    await draw(photo(5, [{ position: 0 }, { position: 1 }, { position: 2 }], true));
    await act(async () => { item().click(); });
    expect(started).not.toHaveBeenCalled();

    const second = [...document.querySelectorAll('[role="menuitem"]')].find((each) => {
      return each.textContent === i18n.t('media:download.photo', { number: 2, count: 3 });
    });
    expect(second).toBeDefined();
    await act(async () => { second.click(); });
    expect(started).toHaveBeenCalledWith(expect.stringMatching(/\/photos\/5\/download\?file=1$/));
    expect(done).toHaveBeenCalled();
  });
});
