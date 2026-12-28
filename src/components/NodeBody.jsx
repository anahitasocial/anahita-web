import React, { createContext, useContext } from 'react';
import ReactMarkdown from 'react-markdown';
import PropTypes from 'prop-types';
import remarkGfm from 'remark-gfm';
import { makeStyles } from 'tss-react/mui';

import PlayIcon from '@mui/icons-material/PlayCircleOutlineOutlined';

import PostEmbed from './PostEmbed';
import SmartLink from './SmartLink';
import utils from '../utils';
import embedsOf, { withoutEndingSpaces } from '../utils/embeds';
import shortAddress from '../utils/shortAddress';

// The words of a link, as it reads.
const textOf = (node) => {
  if (!node) {
    return '';
  }
  if (node.type === 'text') {
    return node.value;
  }
  return (node.children || []).map(textOf).join('');
};

// The address a paragraph is and nothing else: one link, reading as its own
// address, as Markdown makes of an address on a line of its own. ''
// otherwise; a link with words of its own stays a link.
const addressAlone = (paragraph) => {
  const children = (paragraph.children || []).filter((child) => {
    return !(child.type === 'text' && !child.value.trim());
  });
  if (children.length !== 1 || children[0].tagName !== 'a') {
    return '';
  }
  const link = children[0];
  const href = (link.properties && link.properties.href) || '';
  if (textOf(link).trim() !== href || !embedsOf.alone(href)) {
    return '';
  }
  return href;
};

// The line a post from elsewhere ends with, for a video or a sound not kept
// here: "▶ [bsky.app](…)", as anahita-libs/federation WithVideoLink writes
// it. Its link, or null for any other paragraph.
const PLAY_MARKS = ['\u25b6', '\u25b6\ufe0e', '\u25b6\ufe0f'];
const playLink = (paragraph) => {
  const children = (paragraph.children || []).filter((child) => {
    return !(child.type === 'text' && !child.value.trim());
  });
  if (children.length !== 2 || children[0].type !== 'text' || children[1].tagName !== 'a') {
    return null;
  }
  return PLAY_MARKS.includes(children[0].value.trim()) ? children[1] : null;
};

// That line, drawn with the app's own light play icon in place of the
// heavy triangle the text carries, then its link.
const PlayLine = ({ link }) => {
  const href = (link.properties && link.properties.href) || '';
  return (
    <p style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <PlayIcon fontSize="small" aria-hidden />
      <SmartLink href={href}>{textOf(link)}</SmartLink>
    </p>
  );
};

PlayLine.propTypes = {
  link: PropTypes.object.isRequired,
};

// A paragraph where links are drawn and nothing is embedded: the play line
// as above, the rest as they are.
// eslint-disable-next-line react/prop-types
const PlainParagraph = ({ node, children, ...rest }) => {
  const play = playLink(node);
  if (play) {
    return <PlayLine link={play} />;
  }
  return <p {...rest}>{children}</p>;
};

// The cards kept with the post being drawn, for its paragraphs to find.
const Cards = createContext([]);

// A paragraph, or what the address it is and nothing else is to. Made once,
// here: one made as the text is drawn would be a new kind of thing each
// time, and an embedded video would start again with every change.
// eslint-disable-next-line react/prop-types
const Paragraph = ({ node, children, ...rest }) => {
  const cards = useContext(Cards);
  const play = playLink(node);
  if (play) {
    return <PlayLine link={play} />;
  }
  const address = addressAlone(node);
  if (address) {
    return <PostEmbed url={address} cards={cards} />;
  }
  return <p {...rest}>{children}</p>;
};

// A link in what was written: within Anahita in the same tab, to another
// site in a new one, marked (SmartLink). A bare address is drawn short,
// its host and the start of its path, the whole of it in its tooltip
// (utils/shortAddress.js).
// `node` is the Markdown's own, and not passed on.
const Anchor = ({
  node = null, href = '', children = null, ...rest
}) => {
  const short = shortAddress(textOf(node), href);
  if (short) {
    return <SmartLink href={href} {...rest} title={href}>{short}</SmartLink>;
  }
  return <SmartLink href={href} {...rest}>{children}</SmartLink>;
};

Anchor.propTypes = {
  node: PropTypes.object,
  href: PropTypes.string,
  children: PropTypes.node,
};

const LINKS = { p: PlainParagraph, a: Anchor };
const WITH_EMBEDS = { p: Paragraph, a: Anchor };

// Headings in what was written: ours are only h2 and h3, from long
// writing's editor (LongEditor), but posts from other servers can carry
// any, h1 too, which the browser drew at twice the text's size and bold,
// larger than the post's own title (2026-12-27). Each size here keeps them
// a step or two above the text and no more: `big` for the heading the
// largest take, `small` for h4 to h6, which read as a bold line.
const headings = (theme, big, middle, small) => {
  const line = { ...small, fontWeight: theme.typography.fontWeightMedium };
  return {
    '& h1, & h2': big,
    '& h3': middle,
    '& h4, & h5, & h6': line,
  };
};

// What a post says, in a card and on a note's own page: Material UI's own
// body1, 16 pixels on a desktop and a mobile (2026-12-08), as an
// article's summary on a card is (LongSummary). An article's own page
// reads larger (reading).
const useStyles = makeStyles()((theme) => {
  const {
    body1, body2, h5, h6, subtitle1,
  } = theme.typography;
  const medium = { ...subtitle1, fontWeight: theme.typography.fontWeightMedium };
  // A post's own title (PostTitle), which a heading in its text never
  // outgrows on a card.
  const title = {
    fontSize: 18, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.3,
  };
  return {
    root: {
      '& a': {
        color: theme.palette.primary.main,
        textDecoration: 'none',
        wordWrap: 'break-word',
      },
      // Code as it was written: its lines and indentation kept, in a box
      // that scrolls sideways when a line is long rather than wrapping it,
      // and left to right whatever the post's language. No colours.
      '& pre': {
        backgroundColor: theme.palette.background.default,
        padding: theme.spacing(1.5),
        overflowX: 'auto',
        direction: 'ltr',
        textAlign: 'left',
        fontSize: '0.875rem',
        tabSize: 4,
      },
      '& pre code': {
        fontFamily: 'monospace',
        whiteSpace: 'pre',
      },
      // A quotation set apart from the words around it: a bar on the side
      // the text starts from, a light ground, and no browser indent, which
      // left a quote looking like a stray paragraph pushed in.
      '& blockquote': {
        margin: theme.spacing(2, 0),
        padding: theme.spacing(1, 2),
        borderInlineStart: `4px solid ${theme.palette.primary.main}`,
        // The corners away from the bar, on whichever side that is.
        borderStartEndRadius: theme.spacing(1),
        borderEndEndRadius: theme.spacing(1),
        backgroundColor: theme.palette.action.hover,
        color: theme.palette.text.secondary,
      },
      // The warning is switched off as for `& > :first-child` below: a
      // quote may begin with a list, which :first-of-type would miss.
      '& blockquote > :first-child/* emotion-disable-server-rendering-unsafe-selector-warning-please-do-not-use-this-the-warning-exists-for-a-reason */': {
        marginTop: 0,
      },
      '& blockquote > :last-child': {
        marginBottom: 0,
      },
      // Each paragraph runs in the direction of what is written in it, so
      // a Persian paragraph and an English one in the same post both read
      // properly.
      '& p, & li, & blockquote, & h1, & h2, & h3, & h4, & h5, & h6': {
        unicodeBidi: 'plaintext',
        textAlign: 'start',
      },
      // A heading a line's space above it and half that under, so it
      // belongs to what follows.
      '& h1, & h2, & h3, & h4, & h5, & h6': {
        margin: theme.spacing(2, 0, 1),
      },
      // A paragraph keeps a line's space from the next, but none above the
      // first or below the last: the card around the text has its own
      // padding, and a browser's margin on top of it left a wide gap
      // between a post's or a profile's header and what it says.
      //
      // :first-child, not :first-of-type, which would also take the margin
      // off the first list or quote in the middle of a text. Emotion warns
      // of :first-child because of server rendering, which this app does
      // not do, so the warning is switched off for it.
      '& > :first-child/* emotion-disable-server-rendering-unsafe-selector-warning-please-do-not-use-this-the-warning-exists-for-a-reason */': {
        marginTop: 0,
      },
      '& > :last-child': {
        marginBottom: 0,
      },
    },
    body1: { ...body1, ...headings(theme, title, medium, body1) },
    body2: { ...body2, ...headings(theme, medium, medium, body2) },
    // Long writing on its own page, read at length: a little larger on a
    // wide screen, where its lines are long, and the size of every post on a
    // mobile; more room between its lines either way. 18 px read too large
    // in this face (2026-11-23). Its cards keep their own size.
    reading: {
      ...body1,
      fontSize: '1.0625rem',
      lineHeight: 1.6,
      [theme.breakpoints.down('sm')]: {
        fontSize: '1rem',
      },
      // As long writing's editor draws them (LongEditor).
      ...headings(theme, h5, h6, body1),
    },
  };
});

const NodeBody = ({
  children,
  size = 'body1',
  contentFilter = false,
  filters = [
    'hashtag',
    'mention',
  ],
  lang = '',
  embeds = false,
  cards = [],
}) => {
  const { classes, cx } = useStyles();
  let body = `${children}`;

  // Empty paragraphs at the end of long writing, which its editor wrote
  // as &nbsp; before it learnt not to, left a gap under the text.
  if (embeds) {
    body = withoutEndingSpaces(body);
  }

  if (contentFilter) {
    body = utils.contentfilter({
      text: body,
      filters,
    });
  }

  return (
    // The language the author said it is in, so a screen reader reads a
    // French post with French pronunciation on an English page. Left off
    // when they did not say: the page's own language then applies.
    //
    // The direction comes from the text itself, not from the language: a
    // post in Persian or Arabic runs right to left whatever it was tagged.
    <div
      dir="auto"
      className={cx(classes.root, classes[size])}
      lang={lang && lang !== 'und' ? lang : undefined}
    >
      <Cards.Provider value={cards}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={embeds ? WITH_EMBEDS : LINKS}
        >
          {body}
        </ReactMarkdown>
      </Cards.Provider>
    </div>
  );
};

NodeBody.propTypes = {
  children: PropTypes.string.isRequired,
  size: PropTypes.oneOf(['body1', 'body2', 'reading']),
  contentFilter: PropTypes.bool,
  filters: PropTypes.arrayOf(PropTypes.string),
  // A language tag, "fr" or "fr-CA".
  lang: PropTypes.string,
  // An address on a line of its own drawn as what it is to (PostEmbed): in
  // an article or a topic.
  embeds: PropTypes.bool,
  // The cards of the pages elsewhere it embeds, as kept with the post.
  cards: PropTypes.arrayOf(PropTypes.object),
};

export default NodeBody;
