import { createContext } from 'react';

// How a post's pictures are opened in the theatre from where no theatre can
// be imported: an embedded photo post (PostEmbed.jsx) is drawn inside the
// lightbox's own words, so importing the theatre there would go round in a
// circle. The function, `(post, at)`, is given by TheatreProvider
// (containers/media/TheatreProvider.jsx), at the root; null without it.
const TheatreContext = createContext(null);

export default TheatreContext;
