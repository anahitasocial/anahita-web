import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import i18n from '../languages';
import focal from '../utils/focal';

// Over a cover, while it is being moved: the picture is dragged up or down
// in its band, or across when it is wider than the band, as most sites
// let a cover be placed. What is dragged is the cover's focal point
// (utils/focal), so that every other crop of it, a card's and a link
// card's, is cut the same way. Arrow keys move it too; Esc cancels.
const CoverReposition = ({
  src,
  value,
  onChange,
  onCancel,
  onSave,
  saving = false,
}) => {
  const box = useRef(null);
  const drag = useRef(null);
  const [natural, setNatural] = useState(null);
  const [dragging, setDragging] = useState(false);

  // The picture's own size, to know how far it overflows its band.
  useEffect(() => {
    // eslint-disable-next-line no-undef
    const image = new Image();
    image.onload = () => {
      setNatural({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.src = src;
  }, [src]);

  useEffect(() => {
    if (box.current) {
      box.current.focus();
    }
  }, []);

  // How many pixels of the picture lie outside the band, across and down,
  // when it covers the band as background-size: cover does.
  const overflow = () => {
    const { width, height } = box.current.getBoundingClientRect();
    if (!natural || !width || !height) {
      return [0, 0];
    }
    const scale = Math.max(width / natural.width, height / natural.height);
    return [natural.width * scale - width, natural.height * scale - height];
  };

  const handlePointerDown = (event) => {
    if (saving || event.button > 0) {
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      share: focal.toShare(value),
      overflow: overflow(),
    };
    setDragging(true);
  };

  const handlePointerMove = (event) => {
    if (!drag.current) {
      return;
    }
    const {
      x, y, share, overflow: [ox, oy],
    } = drag.current;
    // The picture follows the pointer: dragged down, more of its top
    // shows, so the share of the way down it is placed at falls.
    const across = ox > 0 ? share[0] - (event.clientX - x) / ox : share[0];
    const down = oy > 0 ? share[1] - (event.clientY - y) / oy : share[1];
    onChange(focal.fromShare(across, down));
  };

  const handlePointerUp = () => {
    drag.current = null;
    setDragging(false);
  };

  const handleKeyDown = (event) => {
    // The picture moves the way the arrow points, as it does when dragged:
    // up shows more of its bottom, so its point goes down.
    const steps = {
      ArrowUp: [0, -0.1],
      ArrowDown: [0, 0.1],
      ArrowLeft: [0.1, 0],
      ArrowRight: [-0.1, 0],
    };
    if (steps[event.key]) {
      event.preventDefault();
      const [dx, dy] = steps[event.key];
      onChange(focal.nudge(value, dx, dy));
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onCancel();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      onSave(value);
    }
  };

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 1,
      }}
    >
      <Box
        ref={box}
        role="application"
        aria-label={i18n.t('media:reposition.hint')}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        sx={{
          position: 'absolute',
          inset: 0,
          cursor: dragging ? 'grabbing' : 'grab',
          // The page does not scroll under a finger that drags.
          touchAction: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          outline: 'none',
          '&:focus-visible': {
            boxShadow: (theme) => {
              return `inset 0 0 0 2px ${theme.palette.common.white}`;
            },
          },
        }}
      >
        <Typography
          variant="body2"
          component="span"
          sx={{
            px: 2,
            py: 1,
            borderRadius: 1,
            color: 'common.white',
            bgcolor: 'rgba(0, 0, 0, 0.56)',
            pointerEvents: 'none',
            userSelect: 'none',
            transition: 'opacity 200ms',
            opacity: dragging ? 0 : 1,
          }}
        >
          {i18n.t('media:reposition.hint')}
        </Typography>
      </Box>
      <Box
        sx={{
          position: 'absolute',
          right: 8,
          bottom: 8,
          display: 'flex',
          gap: 1,
        }}
      >
        <Button
          size="small"
          onClick={onCancel}
          disabled={saving}
          sx={{
            color: 'common.white',
            bgcolor: 'rgba(0, 0, 0, 0.56)',
            '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.72)' },
          }}
        >
          {i18n.t('actions:cancel')}
        </Button>
        <Button
          size="small"
          variant="contained"
          onClick={() => { onSave(value); }}
          disabled={saving}
        >
          {i18n.t('actions:save')}
        </Button>
      </Box>
    </Box>
  );
};

CoverReposition.propTypes = {
  // The cover's address.
  src: PropTypes.string.isRequired,
  // Where it is placed, as a focal point [x, y], and the way to move it.
  value: PropTypes.arrayOf(PropTypes.number).isRequired,
  onChange: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  // Called with the point to keep.
  onSave: PropTypes.func.isRequired,
  saving: PropTypes.bool,
};

export default CoverReposition;
