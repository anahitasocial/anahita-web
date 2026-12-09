// The kinds of collection (roadmap row 66), each a node type of its own
// served at its own address by curation-service: what each is called, the
// namespace of its address, its strings and what it may hold. The parts
// every kind shares (Add to, Arrange, pins, the posts in it) read this
// table rather than naming a kind.
//
//   name        the word the server offers it by ("collection")
//   namespace   its address and its place in `actions` and `api`
//   holds       the namespaces of the posts it may hold; none, any post
//               but a reply or a collection of any kind
//   dated       its posts each carry a date and a caption, in the order of
//               their dates, read down a line (a timeline's)
const KINDS = [
  { name: 'collection', namespace: 'collections', holds: null },
  // Each post with a date as precise as it is known and a short label,
  // read down a line of dates (roadmap row 66, decisions 27 to 29).
  {
    name: 'timeline', namespace: 'timelines', holds: null, dated: true,
  },
];

const NAMESPACES = KINDS.map((kind) => { return kind.namespace; });

const typeOf = (node) => {
  return (node && node.type) || '';
};

// The kind a namespace or a node is of, or null for a post of another kind.
const byNamespace = (namespace) => {
  return KINDS.find((kind) => { return kind.namespace === namespace; }) || null;
};

const isKind = (namespace) => {
  return NAMESPACES.includes(namespace);
};

// A node's kind of collection, read from its type
// (node.medium.curation-service.collection.v1), or null.
const of = (node) => {
  const parts = typeOf(node).split('.');
  if (parts[2] !== 'curation-service') {
    return null;
  }
  return KINDS.find((kind) => { return kind.name === parts[3]; }) || null;
};

// Whether a kind may hold a post, by the post's namespace: never a reply,
// and never a collection of any kind.
const mayHold = (kind, post, namespace) => {
  if (!kind || !post || post.rootId || of(post)) {
    return false;
  }
  return !kind.holds || kind.holds.includes(namespace);
};

export default {
  KINDS,
  NAMESPACES,
  byNamespace,
  isKind,
  of,
  mayHold,
};
