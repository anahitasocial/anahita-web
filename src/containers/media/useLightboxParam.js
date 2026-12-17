import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

// The post open in the lightbox, in the address: `?lightbox=180178`, and
// `&photo=2` where it shows a photo of the post after its first. Who opens
// an address with one sees the lightbox open on that post, as its sender
// did; opening, stepping and closing it change the address, without a step
// in the history, as a view does (useViewParam.js; the user, 2026-12-11).
//
// `enabled` is false for what is shown over a page, in a dialog, whose
// address is the page's: there which post is open is kept here alone.
export const LIGHTBOX_PARAM = 'lightbox';
export const PHOTO_PARAM = 'photo';

// The page an address shows, without the light box open over it: opening,
// stepping and closing it change the address, and must not take the page
// back to its top, where the reader would lose their place in a long list
// (routes/index.jsx; the user, 2026-12-17).
export const pageOf = (pathname, search) => {
  const params = new URLSearchParams(search || '');
  params.delete(LIGHTBOX_PARAM);
  params.delete(PHOTO_PARAM);
  return `${pathname}?${params.toString()}`;
};

// An id as the API gives it, a number, where the address has one.
const idOf = (word) => {
  if (!word) return null;
  return /^\d+$/.test(word) ? Number(word) : word;
};

const useLightboxParam = (enabled = true) => {
  const [params, setParams] = useSearchParams();
  const [local, setLocal] = useState({ id: null, photo: 0 });
  const id = enabled ? idOf(params.get(LIGHTBOX_PARAM)) : local.id;
  // Counted from 1 in the address, from 0 here.
  const photo = enabled ?
    Math.max((Number(params.get(PHOTO_PARAM)) || 1) - 1, 0) :
    local.photo;

  const put = (nextId, nextPhoto) => {
    if (!enabled) {
      setLocal({ id: nextId || null, photo: nextId ? nextPhoto : 0 });
      return;
    }
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (nextId) {
        next.set(LIGHTBOX_PARAM, String(nextId));
      } else {
        next.delete(LIGHTBOX_PARAM);
      }
      if (nextId && nextPhoto > 0) {
        next.set(PHOTO_PARAM, String(nextPhoto + 1));
      } else {
        next.delete(PHOTO_PARAM);
      }
      return next;
    // The router's state carried on: the light box's step in the history
    // keeps its mark (Stepper/Lightbox/useBackToClose.js).
    }, { replace: true, state: window.history.state && window.history.state.usr });
  };

  return {
    // The post open, or null, and which of its photos.
    id,
    photo,
    // Opens it on a post, at one of its photos; and says where it has
    // stepped to.
    open: (postId, at = 0) => { put(postId, at); },
    close: () => { put(null, 0); },
  };
};

export default useLightboxParam;
