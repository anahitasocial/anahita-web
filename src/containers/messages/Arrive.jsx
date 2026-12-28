import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import Fade from '@mui/material/Fade';
import { keyframes } from '@mui/material/styles';

// How a line of a chat comes and goes (2026-12-28): a new message opens its
// row as it fades in, rising 8 pixels from below; one deleted, or vanished,
// fades as its row closes, so that nothing around it jumps. What was there
// when the chat opened, and older messages read as one scrolls up, are
// simply there (`enter` false). For somebody who asks for less motion the
// app's global rule makes all of it instant (styles/index.js).
//
// A child of react-transition-group's TransitionGroup, which hands it `in`,
// `onExited`, `enter` and `exit`.

const DURATION = 200;

const rise = keyframes`
  from { transform: translateY(8px); }
  to { transform: none; }
`;

const Arrive = ({
  in: inProp = true, enter = false, exit = true, onExited = () => {}, children,
}) => {
  return (
    <Collapse
      in={inProp}
      appear={enter}
      enter={enter}
      exit={exit}
      timeout={DURATION}
      onExited={onExited}
    >
      <Fade in={inProp} appear={enter} enter={enter} exit={exit} timeout={DURATION}>
        <Box sx={enter ? { animation: `${rise} ${DURATION}ms ease-out` } : null}>
          {children}
        </Box>
      </Fade>
    </Collapse>
  );
};

Arrive.propTypes = {
  in: PropTypes.bool,
  enter: PropTypes.bool,
  exit: PropTypes.bool,
  onExited: PropTypes.func,
  children: PropTypes.node.isRequired,
};

export default Arrive;
