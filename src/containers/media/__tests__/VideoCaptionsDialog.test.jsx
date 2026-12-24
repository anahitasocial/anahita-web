/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import api from '../../../api/videos';
import VideoCaptionsDialog from '../VideoCaptionsDialog';

const dispatch = vi.fn();
vi.mock('react-redux', () => {
  return { useDispatch: () => { return dispatch; } };
});
vi.mock('../../../api/videos', () => {
  return { default: { editCaptions: vi.fn() } };
});

// Roadmap row 231: a posted video's caption files changed in one go,
// from its menu: the tracks kept, by their numbers, and the files added,
// each with its language; nothing is sent before Save.
describe('VideoCaptionsDialog', () => {
  let box;
  let root;
  const medium = {
    id: 42,
    type: 'node.medium.video-service.video.v1',
    language: 'en',
    video: {
      captions: [
        { lang: 'en', url: '/videos/42/files/captions-1.vtt' },
        { lang: 'fr', url: '/videos/42/files/captions-2.vtt' },
      ],
    },
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    api.editCaptions.mockResolvedValue({ data: { ...medium, id: 42 } });
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
  });

  it('sends the tracks kept and the files added, then closes', async () => {
    const onClose = vi.fn();
    act(() => { root.render(<VideoCaptionsDialog medium={medium} open onClose={onClose} />); });
    expect(api.editCaptions).not.toHaveBeenCalled();

    act(() => { document.querySelector('[aria-label="Remove English"]').click(); });
    const german = new File(['WEBVTT'], 'amos.de.vtt');
    const input = document.querySelector('label[aria-label="Add captions"] input');
    Object.defineProperty(input, 'files', { value: [german], configurable: true });
    act(() => { input.dispatchEvent(new Event('change', { bubbles: true })); });

    const save = [...document.querySelectorAll('button')].find((each) => { return each.textContent === 'Save'; });
    await act(async () => { save.click(); });

    expect(api.editCaptions).toHaveBeenCalledWith(42, [2], [expect.objectContaining({ file: german, lang: 'de' })]);
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'VIDEOS_EDIT_ACCESS_SUCCESS' }));
    expect(onClose).toHaveBeenCalled();
  });
});
