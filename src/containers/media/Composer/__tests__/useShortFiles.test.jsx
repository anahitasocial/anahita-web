import { act } from 'react';
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import useShortFiles from '../useShortFiles';
import { drawHook } from './drawHook';

const nodeInfo = { metadata: { videoUploads: true } };
const all = ['note', 'photo', 'video', 'audio'];
const video = new File(['x'], 'tardis.mp4', { type: 'video/mp4' });

describe('useShortFiles', () => {
  let hook;
  let choices;
  let upload;

  const draw = (props = {}) => {
    hook.draw({
      open: true, takes: all, nodeInfo, choices, upload, busy: false, ...props,
    });
    return hook.result.current;
  };

  beforeEach(() => {
    hook = drawHook(useShortFiles);
    choices = { noticeFiles: vi.fn(), language: 'en' };
    upload = { phase: 'idle', kind: 'video', reset: vi.fn() };
  });

  afterEach(() => {
    hook.unmount();
  });

  it('offers photos, a video and a sound, as the profile and the server allow', () => {
    expect(draw().offers).toMatchObject({ photos: true, video: true, audio: true });
    expect(draw({ nodeInfo: null }).offers)
      .toMatchObject({ photos: true, video: false, audio: false });
    expect(draw({ takes: ['note'] }).offers).toMatchObject({ photos: false, video: false });
  });

  it('offers nothing to add while posting', () => {
    expect(draw({ busy: true }).offers).toEqual({
      photos: false, video: false, audio: false, record: false,
    });
  });

  it('takes a video, says it to the choices, and offers nothing more', () => {
    draw();
    act(() => { hook.result.current.takeVideo(video); });
    const files = hook.result.current;
    expect(files.video).toBe(video);
    expect(files.videoProblem).toBe('');
    expect(choices.noticeFiles).toHaveBeenCalledWith([video]);
    expect(files.offers).toMatchObject({ photos: false, video: false, audio: false });
  });

  // Roadmap row 231: caption files made elsewhere, .vtt or .srt, each in
  // the post's language until another is chosen; none for a sound or a GIF.
  it('takes caption files for a video, each with its language', () => {
    draw();
    act(() => { hook.result.current.takeVideo(video); });
    expect(hook.result.current.canCaptions).toBe(true);
    const english = new File(['WEBVTT'], 'rimmer.en.vtt');
    const french = new File(['1'], 'rimmer.fr.srt');
    act(() => { hook.result.current.addCaptions(english); });
    const plain = new File(['1'], 'rimmer.srt');
    act(() => { hook.result.current.addCaptions(french); });
    act(() => { hook.result.current.addCaptions(plain); });
    act(() => { hook.result.current.captionLanguage(2, 'de'); });
    expect(hook.result.current.captions.map((each) => { return [each.file, each.lang]; }))
      .toEqual([[english, 'en'], [french, 'fr'], [plain, 'de']]);

    act(() => { hook.result.current.addCaptions(new File(['x'], 'notes.txt')); });
    expect(hook.result.current.captions).toHaveLength(3);
    expect(hook.result.current.videoProblem).not.toBe('');

    act(() => { hook.result.current.removeCaptions(0); });
    expect(hook.result.current.captions.map((each) => { return each.lang; })).toEqual(['fr', 'de']);
    act(() => { hook.result.current.removeVideo(); });
    expect(hook.result.current.captions).toEqual([]);

    act(() => { hook.result.current.takeVideo(new File(['x'], 'jaffa.gif', { type: 'image/gif' })); });
    expect(hook.result.current.canCaptions).toBe(false);
  });

  it('takes no video while another is on its way, and says so', () => {
    upload.phase = 'uploading';
    draw();
    act(() => { hook.result.current.takeVideo(video); });
    expect(hook.result.current.video).toBe(null);
    expect(hook.result.current.videoProblem).toBe(hook.result.current.onItsWay);
    expect(hook.result.current.offers.video).toBe(false);
  });

  it('lets go a video posted earlier that is done', () => {
    upload.phase = 'ready';
    draw();
    act(() => { hook.result.current.takeVideo(video); });
    expect(upload.reset).toHaveBeenCalled();
  });

  it('opens the photos with those picked, and closes them once the last is out', () => {
    draw();
    act(() => { hook.result.current.addPhotos(['a']); });
    expect(hook.result.current.isAddingPhotos).toBe(true);
    expect(hook.result.current.incoming).toEqual({ files: ['a'] });
    act(() => { hook.result.current.setPhotoItems([{ id: 1 }]); });
    expect(hook.result.current.offers.video).toBe(false);
    act(() => { hook.result.current.setPhotoItems([]); });
    expect(hook.result.current.isAddingPhotos).toBe(false);
  });

  it('lets everything go once posted', () => {
    draw();
    act(() => {
      hook.result.current.setPhotoItems([{ id: 1 }]);
      hook.result.current.setPeople([{ id: 5 }]);
    });
    act(() => { hook.result.current.clear(); });
    expect(hook.result.current.photoItems).toEqual([]);
    expect(hook.result.current.people).toEqual([]);
    expect(hook.result.current.video).toBe(null);
  });

  // THE RULE THIS GUARDS (the user, 2026-12-19, roadmap row 205): sounds
  // picked together are an audio album, each named, its first the sound
  // the post goes with; one taken out leaves the rest, one left is a sound
  // alone; more than the server takes, or a file that is no sound, is
  // refused, saying why.
  describe('an audio album', () => {
    const sound = (name) => { return new File(['x'], name, { type: 'audio/flac' }); };
    const three = [sound('01 Dawn.flac'), sound('02 Noon.flac'), sound('03 Dusk.flac')];

    beforeEach(() => {
      URL.createObjectURL = vi.fn(() => { return 'blob:sound'; });
      URL.revokeObjectURL = vi.fn();
    });

    it('takes sounds picked together as an album', () => {
      draw();
      act(() => { hook.result.current.takeSounds(three); });
      const files = hook.result.current;
      expect(files.isAlbum).toBe(true);
      expect(files.album.map((each) => { return each.file; })).toEqual(three);
      expect(files.video).toBe(three[0]);
      expect(files.listenTo).toBe('');
      expect(choices.noticeFiles).toHaveBeenCalledWith(three);
    });

    it('names a recording, and takes one out', () => {
      draw();
      act(() => { hook.result.current.takeSounds(three); });
      act(() => { hook.result.current.renameRecording(1, 'Noon on Ceres'); });
      expect(hook.result.current.album[1].name).toBe('Noon on Ceres');
      act(() => { hook.result.current.removeRecording(0); });
      expect(hook.result.current.album.map((each) => { return each.name; })).toEqual(['Noon on Ceres', '']);
      expect(hook.result.current.video).toBe(three[1]);
      act(() => { hook.result.current.removeRecording(0); });
      expect(hook.result.current.isAlbum).toBe(false);
      expect(hook.result.current.video).toBe(three[2]);
    });

    it('takes one sound picked alone as a sound', () => {
      draw();
      act(() => { hook.result.current.takeSounds([three[0]]); });
      expect(hook.result.current.isAlbum).toBe(false);
      expect(hook.result.current.video).toBe(three[0]);
    });

    it('refuses more than the server takes, and a file that is no sound', () => {
      draw({ nodeInfo: { metadata: { videoUploads: true, audioMaxFiles: 2 } } });
      act(() => { hook.result.current.takeSounds(three); });
      expect(hook.result.current.video).toBe(null);
      expect(hook.result.current.videoProblem).toContain('2');

      draw();
      act(() => { hook.result.current.takeSounds([three[0], video]); });
      expect(hook.result.current.video).toBe(null);
      expect(hook.result.current.videoProblem).toContain('tardis.mp4');
    });
  });
});
