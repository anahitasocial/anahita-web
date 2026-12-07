import { useCallback, useEffect, useState } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import utils from '../../../../utils';
import photoFiles from '../../../../utils/photoFiles';

const { getPortraitURLs } = utils.node;

// Somebody typing: a key is theirs, not the lightbox's.
export const isTypingTarget = (target) => {
  if (!target) return false;
  if (target.isContentEditable) return true;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
};

// The picture alone in the browser's window, on a desktop (roadmap row
// 202, asked for by the user on 2026-12-06): between the lightbox, the
// picture beside its post, and the screen's full-screen mode (row 197,
// useFullScreen.js), the post's panel and the lightbox's bar go and the
// picture has the whole window. As most photo sites do.
//
// It stays so while stepping through, until shown again: the lightbox's
// view holds it, and it is mounted for as long as the lightbox is open. A
// post with no picture, a mobile (whose lightbox is the picture's already,
// Immersive.jsx) and a post being edited show the post whatever was chosen.
//
// I shows and hides the post. Esc steps back one level at a time: the
// picture alone back to the post, then closes (`closeWith`). Full screen,
// Esc is the browser's own, and comes back to where it was.
const useAlone = ({ medium, editing = false }) => {
  const isStacked = useMediaQuery(useTheme().breakpoints.down('md'));
  const [wanted, setWanted] = useState(false);
  // A picture of its own, as usePortrait finds one: its first image, for a
  // post with several.
  const canAlone = !isStacked && !editing && Boolean(medium) &&
    getPortraitURLs(photoFiles.asSingle(medium, 0), 'large').length > 0;
  const alone = wanted && canAlone;

  const toggleAlone = useCallback(() => {
    setWanted((was) => { return !was; });
  }, []);

  useEffect(() => {
    if (!canAlone) return undefined;
    const onKey = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTypingTarget(event.target)) return;
      if (event.code === 'KeyI') {
        event.preventDefault();
        toggleAlone();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [canAlone, toggleAlone]);

  // The dialog's onClose: Esc with the picture alone shows the post again.
  const closeWith = useCallback((onClose) => {
    return (event, reason) => {
      if (reason === 'escapeKeyDown' && alone) {
        setWanted(false);
        return;
      }
      onClose(event, reason);
    };
  }, [alone]);

  return {
    alone,
    canAlone,
    toggleAlone,
    closeWith,
  };
};

export default useAlone;
