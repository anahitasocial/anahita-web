import React from 'react';
import Button from '@mui/material/Button';

import i18n from '../languages';

// The first thing on every page for somebody on a keyboard (WCAG 2.4.1,
// roadmap row 148): out of sight until it has focus, then over the top
// bar, and pressed, it moves focus past the menus to the page's content,
// `main#content` (App.jsx).
const SkipLink = () => {
  return (
    <Button
      href="#content"
      variant="contained"
      onClick={(event) => {
        const main = document.getElementById('content');
        if (main) {
          event.preventDefault();
          main.focus();
        }
      }}
      sx={(theme) => {
        return {
          position: 'fixed',
          top: theme.spacing(1),
          left: theme.spacing(1),
          zIndex: theme.zIndex.tooltip + 1,
          transform: 'translateY(-200%)',
          '&:focus, &:focus-visible': { transform: 'none' },
        };
      }}
    >
      {i18n.t('commons:skipToContent')}
    </Button>
  );
};

export default SkipLink;
