import { createContext } from 'react';

// The collection, of any kind, whose page a post is shown on: its cards and
// the light box over them read it to offer "Remove from collection" in a
// post's menu (useRemoveFromCollection). Null everywhere else.
const InCollection = createContext(null);

export default InCollection;
