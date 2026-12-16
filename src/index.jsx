import React, { startTransition } from 'react';
import { createRoot } from 'react-dom/client';
// Roboto, Material UI's own typeface, served from this server, not a font
// service: every weight, upright and italic
// (assets/default/styles/index.js).
import '@fontsource-variable/roboto/wght.css';
import '@fontsource-variable/roboto/wght-italic.css';
import { BrowserRouter } from 'react-router-dom';
import JavascriptTimeAgo from 'javascript-time-ago';
import en from 'javascript-time-ago/locale/en';
// import fr from 'javascript-time-ago/locale/fr';
import { ready as languageReady } from './languages';
import Root from './containers/Root';
import configureStore from './store';
import actions from './actions';
import { preloadPage } from './routes';
import visitor from './utils/visitor';

// Initialize the desired locales.
JavascriptTimeAgo.locale(en);
// JavascriptTimeAgo.locale(fr);

// On a members-only or preview site the server answers some requests
// with "sign in first". The pages that expect that show a way in. This
// is for a request nobody expected to be refused: left alone, the
// rejection is unhandled, and the browser shows it as an error with
// nothing in it, where all that happened is a visitor was asked to sign
// in. Every other unhandled rejection is left to be seen.
window.addEventListener('unhandledrejection', (event) => {
  if (visitor.isMembersOnlyRefusal(event.reason)) {
    event.preventDefault();
  }
});

const store = configureStore();

// Who is looking, and what this server says about itself, asked at once,
// while the language shown is still coming: neither needs it, and every
// page waits for both (routes/MembersOnlyGate.jsx). Asked when the app was
// first drawn, they waited for the language too, about 0.1 s.
store.dispatch(actions.session.read());
store.dispatch(actions.app.readNodeInfo());

// And the code of the page asked for, which would otherwise be fetched only
// once the two have answered and the page is let in (routes/index.jsx).
preloadPage(window.location.pathname);
const container = document.getElementById('root');
const root = createRoot(container);

// Drawn once the language shown has come (languages/index.js), as a
// transition: React then draws nothing until the page's own code has
// come, rather than a fallback it would hold the page back behind for
// 0.3 s (routes/MembersOnlyGate.jsx).
languageReady.then(() => {
  startTransition(() => {
    root.render(
      <BrowserRouter>
        <Root store={store} />
      </BrowserRouter>,
    );
  });
});
