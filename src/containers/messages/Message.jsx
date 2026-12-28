import React, { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import moment from 'moment';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import MoreIcon from '@mui/icons-material/MoreVert';

import MessageMenu from './MessageMenu';
import MessagePhotos from './MessagePhotos';
import VoiceNote from './VoiceNote';
import Reactions from './Reactions';
import SharedPost from './SharedPost';
import messages from '../../utils/messages';
import TranslateLine from '../../components/TranslateLine';
import useMessageTranslation from '../../components/useMessageTranslation';
import i18n from '../../languages';

// The round of a bubble, and of its corner where a run goes on.
const ROUND = 18;
const JOINED = 4;

// A message's words, its links drawn as links that open elsewhere. Nothing
// is fetched for them: a link is a link (Part 3, item 14).
//
// Where it mentions the viewer, their name is in bold (row 123).
const Words = ({ text }) => {
  const alias = useSelector((state) => { return state.session.viewer.alias; });
  return messages.linkParts(text, alias).map((part, index) => {
    const key = `p-${index}`;
    if (part.mention) {
      return <Box key={key} component="strong" sx={{ fontWeight: 'fontWeightBold' }}>{part.text}</Box>;
    }
    return part.href ?
      <Link
        key={key}
        href={part.href}
        target="_blank"
        rel="noopener noreferrer nofollow ugc"
        color="inherit"
        underline="always"
        onClick={(event) => { event.stopPropagation(); }}
        sx={{ overflowWrap: 'anywhere' }}
      >
        {part.text}
      </Link> :
      <React.Fragment key={key}>{part.text}</React.Fragment>;
  });
};

Words.propTypes = {
  text: PropTypes.string.isRequired,
};

// The message another answers, at the top of its bubble: who wrote it and
// a line or two of it, cut with an ellipsis (2026-12-26); or,
// when the reader cannot read it any more, a line that says so. Tapped,
// the chat goes to it, if it is loaded.
const Quote = ({
  quote, name, mine, onOpen, alone = false,
}) => {
  return (
    <Box
      component="span"
      role={quote.gone ? undefined : 'button'}
      tabIndex={quote.gone ? undefined : 0}
      onClick={(event) => {
        event.stopPropagation();
        if (!quote.gone) {
          onOpen(quote.id);
        }
      }}
      sx={{
        display: 'block',
        mb: alone ? 0 : 0.5,
        pl: 1,
        borderLeft: 3,
        borderColor: mine ? 'primary.contrastText' : 'primary.main',
        opacity: 0.85,
        cursor: quote.gone ? 'default' : 'pointer',
      }}
    >
      {quote.gone ?
        <Typography variant="body2" component="span" sx={{ fontStyle: 'italic', display: 'block' }}>
          {i18n.t('messages:chat.quoteGone')}
        </Typography> :
        <>
          <Typography variant="caption" component="span" sx={{ fontWeight: 'fontWeightBold', display: 'block' }}>
            {name}
          </Typography>
          <Typography
            variant="body2"
            component="span"
            dir="auto"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              overflowWrap: 'anywhere',
            }}
          >
            {quote.text || messages.photosSaid(quote) || messages.voiceSaid(quote) ||
              (quote.post ? i18n.t('messages:chat.sharedPost') : '')}
          </Typography>
        </>}
    </Box>
  );
};

Quote.propTypes = {
  quote: PropTypes.shape({
    id: PropTypes.number.isRequired,
    text: PropTypes.string,
    post: PropTypes.bool,
    // How many photos it has.
    photos: PropTypes.number,
    // Whether it is a voice note.
    voiceNote: PropTypes.bool,
    gone: PropTypes.bool,
  }).isRequired,
  name: PropTypes.string,
  mine: PropTypes.bool.isRequired,
  onOpen: PropTypes.func.isRequired,
  // In a bubble of its own, over the photos.
  alone: PropTypes.bool,
};

// One message, as a bubble: the viewer's at the right in the primary
// colour, everybody else's at the left in grey. A run of one person's
// messages reads as one, its inner corners tighter, the name of who wrote
// it over its first in a chat of more than two, and the time under its
// last. Its photos come first, over its words (MessagePhotos); the
// message it answers is over both, in a small bubble of its own. A voice
// note is a bubble of its own, its player (VoiceNote, row 256). A ⋮
// beside it opens what may be done with it (MessageMenu): when it
// was sent, a reaction, Reply, Copy text, and Remove, Report or Delete
// (2026-12-27). With a mouse, the ⋮ shows while the pointer is on the
// message; on a touch screen it is always there. The bubble itself is
// only text, which can be selected.
// Its reactions sit under it (Reactions), and the message it answers at
// its top (Quote). One from somebody on another server is quieter, drawn
// in a line, not filled: it is kept there as their server keeps it; unless
// their server says it keeps messages encrypted, as this one does.
const Message = ({
  message,
  mine,
  fromElsewhere = false,
  author = '',
  first,
  last,
  sending = false,
  sent = false,
  viewerId,
  nameOf,
  onReact = null,
  onReply = null,
  onCopy = null,
  onOpenQuote = () => {},
  onDelete = null,
  onRemove = null,
  onReport = null,
}) => {
  const button = useRef(null);
  const [menu, setMenu] = useState(false);
  const translating = useMessageTranslation(mine ? null : message);
  const { translation } = translating;
  const corners = mine ? {
    borderTopRightRadius: first ? ROUND : JOINED,
    borderBottomRightRadius: last ? ROUND : JOINED,
  } : {
    borderTopLeftRadius: first ? ROUND : JOINED,
    borderBottomLeftRadius: last ? ROUND : JOINED,
  };
  const photos = message.photos || [];
  const hasPhotos = photos.length > 0;
  // With photos, the message it answers is a bubble of its own over them;
  // without, it is at the top of the words.
  const hasVoice = Boolean(message.voiceNote);
  const quoteAlone = Boolean(message.replyTo) && (hasPhotos || hasVoice);
  const hasWords = Boolean(message.text || (message.replyTo && !quoteAlone));
  // Quote, photos, words: where two meet, the corners on the writer's side
  // are joined, as in a run.
  const side = mine ? 'Right' : 'Left';
  const parts = [quoteAlone && 'quote', hasPhotos && 'photos', hasVoice && 'voice', hasWords && 'words'].filter(Boolean);
  const cornersOf = (part) => {
    const at = parts.indexOf(part);
    return {
      ...corners,
      ...(at > 0 ? { [`borderTop${side}Radius`]: JOINED } : {}),
      ...(at < parts.length - 1 ? { [`borderBottom${side}Radius`]: JOINED } : {}),
    };
  };
  const when = moment(message.createdAt);
  const reactions = message.reactions || [];
  const own = reactions.find((reaction) => { return reaction.personId === viewerId; });
  const kept = message.id > 0;
  let fill = 'action.hover';
  if (mine) {
    fill = 'primary.main';
  } else if (fromElsewhere) {
    fill = 'transparent';
  }
  // The ⋮ beside the bubble, or beside a shared post sent alone; the
  // menu opens from it.
  const more = kept &&
    <IconButton
      ref={button}
      size="small"
      aria-label={i18n.t('actions:more')}
      aria-haspopup="menu"
      aria-expanded={menu}
      onClick={() => { setMenu(true); }}
      sx={{
        flexShrink: 0,
        color: 'text.secondary',
        '@media (hover: hover)': {
          opacity: menu ? 1 : 0,
          '.message-row:hover &, &:focus-visible': { opacity: 1 },
        },
      }}
    >
      <MoreIcon fontSize="small" />
    </IconButton>;
  // A bubble of words, or of the message it answers.
  const bubble = (partCorners) => {
    return (theme) => {
      return {
        display: 'block',
        textAlign: 'left',
        maxWidth: 'min(75%, 560px)',
        px: 2,
        py: 1,
        borderRadius: `${ROUND}px`,
        ...partCorners,
        bgcolor: fill,
        boxShadow: fromElsewhere ? `inset 0 0 0 1px ${theme.palette.divider}` : 'none',
        color: mine ? 'primary.contrastText' : 'text.primary',
        opacity: sending ? 0.6 : 1,
        transition: theme.transitions.create('opacity'),
      };
    };
  };
  const quote = message.replyTo &&
    <Quote
      quote={message.replyTo}
      name={message.replyTo.authorId ? nameOf(message.replyTo.authorId) : ''}
      mine={mine}
      onOpen={onOpenQuote}
      alone={quoteAlone}
    />;
  // The bubble's row: the ⋮ after somebody else's, before one's own.
  const row = {
    display: 'flex',
    alignItems: 'center',
    gap: 0.5,
    width: '100%',
    flexDirection: mine ? 'row-reverse' : 'row',
  };

  return (
    <Box
      id={`message-${message.id}`}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: mine ? 'flex-end' : 'flex-start',
        mt: first ? 1 : 0.25,
        px: 2,
      }}
    >
      {first && author &&
        <Typography variant="caption" color="textSecondary" sx={{ px: 2, mb: 0.25 }}>
          {author}
        </Typography>}
      {quoteAlone &&
        <Box sx={{ ...row, mb: 0.25 }}>
          <Box sx={bubble(cornersOf('quote'))}>
            {quote}
          </Box>
        </Box>}
      {hasPhotos &&
        <Box className="message-row" sx={row}>
          <MessagePhotos
            photos={photos}
            corners={cornersOf('photos')}
            width="min(75%, 320px)"
            sending={sending}
          />
          {!hasWords && !hasVoice && more}
        </Box>}
      {hasVoice &&
        <Box className="message-row" sx={{ ...row, mt: hasPhotos ? 0.25 : 0 }}>
          <Box sx={bubble(cornersOf('voice'))}>
            <VoiceNote voiceNote={message.voiceNote} mine={mine} sending={sending} />
          </Box>
          {!hasWords && more}
        </Box>}
      {hasWords &&
        <Box className="message-row" sx={{ ...row, mt: hasPhotos || hasVoice ? 0.25 : 0 }}>
          <Box sx={bubble(cornersOf('words'))}>
            {!quoteAlone && quote}
            {message.text &&
              <Typography
                variant="body1"
                component="span"
                dir="auto"
                sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', display: 'block' }}
              >
                <Words text={translation ? translation.text : message.text} />
              </Typography>}
          </Box>
          {more}
        </Box>}
      {/* In another language than the reader's: Translate under it, on
          this server alone (roadmap row 254). */}
      {message.text && translating.offered &&
        <Box sx={{ px: 2, maxWidth: 'min(75%, 560px)', '& p': { mt: 0.25 } }}>
          <TranslateLine state={translating} />
        </Box>}
      {message.post &&
        <Box className="message-row" sx={{ ...row, mt: hasWords || hasPhotos || hasVoice ? 0.5 : 0 }}>
          <Box
            sx={{ maxWidth: 'min(75%, 320px)', width: 320 }}
          >
            <SharedPost post={message.post} />
          </Box>
          {!hasWords && !hasPhotos && !hasVoice && more}
        </Box>}
      <Reactions
        reactions={reactions}
        viewerId={viewerId}
        nameOf={nameOf}
        mine={mine}
        onUnreact={onReact && own ? () => { onReact(null); } : null}
      />
      {last && !sending &&
        <Typography
          variant="caption"
          color="textSecondary"
          component="time"
          dateTime={when.toISOString()}
          sx={{ px: 2, mt: 0.25 }}
        >
          {sent && `${i18n.t('messages:chat.sent')} · `}
          {when.format('LT')}
        </Typography>}
      {sending && last &&
        <Typography variant="caption" color="textSecondary" sx={{ px: 2, mt: 0.25 }}>
          {i18n.t('messages:chat.sending')}
        </Typography>}
      {kept &&
        <MessageMenu
          anchorEl={button.current}
          open={menu}
          onClose={() => { setMenu(false); }}
          createdAt={message.createdAt}
          side={mine ? 'left' : 'right'}
          mine={own ? own.emoji : ''}
          onReact={onReact}
          onReply={onReply}
          onCopy={message.text ? onCopy : null}
          onRemove={onRemove}
          onReport={onReport}
          onDelete={onDelete}
        />}
    </Box>
  );
};

Message.propTypes = {
  message: PropTypes.shape({
    id: PropTypes.number.isRequired,
    text: PropTypes.string,
    post: PropTypes.object,
    // Its photos, in order (MessagePhotos).
    photos: PropTypes.arrayOf(PropTypes.object),
    // Its voice note (VoiceNote).
    voiceNote: PropTypes.object,
    createdAt: PropTypes.string,
    replyTo: PropTypes.object,
    reactions: PropTypes.array,
    // The chat it is in, for its translation.
    chatId: PropTypes.number,
    // The language of somebody else's, as the server detects it.
    language: PropTypes.string,
  }).isRequired,
  mine: PropTypes.bool.isRequired,
  // Somebody else's, written on another server that does not say it keeps
  // messages encrypted.
  fromElsewhere: PropTypes.bool,
  author: PropTypes.string,
  first: PropTypes.bool.isRequired,
  last: PropTypes.bool.isRequired,
  sending: PropTypes.bool,
  // One's own newest message, the chat's newest too, kept by the server:
  // Sent before its time. Whether it was read is never told.
  sent: PropTypes.bool,
  viewerId: PropTypes.number.isRequired,
  // The name of somebody in the chat, by their id.
  nameOf: PropTypes.func.isRequired,
  // Given an emoji, or null to take the viewer's reaction off.
  onReact: PropTypes.func,
  onReply: PropTypes.func,
  onCopy: PropTypes.func,
  // Given the id of a message quoted: the chat goes to it.
  onOpenQuote: PropTypes.func,
  onDelete: PropTypes.func,
  // Somebody else's: out of the viewer's own view, the others still see it.
  onRemove: PropTypes.func,
  onReport: PropTypes.func,
};

export default Message;
