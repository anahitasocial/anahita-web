import React from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import moment from 'moment';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

import SharedPost from './SharedPost';
import messages from '../../utils/messages';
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

// One message, as a bubble: the viewer's at the right in the primary
// colour, everybody else's at the left in grey. A run of one person's
// messages reads as one, its inner corners tighter, the name of who wrote
// it over its first in a chat of more than two, and the time under its
// last. Tapped, it shows its time to the minute and what may be done with
// it, under it, and nothing else moves.
const Message = ({
  message,
  mine,
  author = '',
  first,
  last,
  sending = false,
  sent = false,
  selected = false,
  onSelect,
  onDelete = null,
  onRemove = null,
  onReport = null,
}) => {
  const corners = mine ? {
    borderTopRightRadius: first ? ROUND : JOINED,
    borderBottomRightRadius: last ? ROUND : JOINED,
  } : {
    borderTopLeftRadius: first ? ROUND : JOINED,
    borderBottomLeftRadius: last ? ROUND : JOINED,
  };
  const when = moment(message.createdAt);

  return (
    <Box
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
      {message.text &&
        <ButtonBase
          onClick={onSelect}
          aria-expanded={selected}
          sx={(theme) => {
            return {
              display: 'block',
              textAlign: 'left',
              maxWidth: 'min(75%, 560px)',
              px: 2,
              py: 1,
              borderRadius: `${ROUND}px`,
              ...corners,
              bgcolor: mine ? 'primary.main' : 'action.hover',
              color: mine ? 'primary.contrastText' : 'text.primary',
              opacity: sending ? 0.6 : 1,
              transition: theme.transitions.create('opacity'),
              '&:focus-visible': { outline: `2px solid ${theme.palette.secondary.main}`, outlineOffset: 2 },
            };
          }}
        >
          <Typography
            variant="body1"
            component="span"
            dir="auto"
            sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', display: 'block' }}
          >
            <Words text={message.text} />
          </Typography>
        </ButtonBase>}
      {message.post &&
        <Box
          sx={{ mt: message.text ? 0.5 : 0, maxWidth: 'min(75%, 320px)', width: 320 }}
          onClick={!message.text ? onSelect : undefined}
        >
          <SharedPost post={message.post} />
        </Box>}
      {(selected || (last && !sending)) &&
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexDirection: mine ? 'row-reverse' : 'row',
            px: 2,
            mt: 0.25,
          }}
        >
          <Typography variant="caption" color="textSecondary" component="time" dateTime={when.toISOString()}>
            {sent && !selected && `${i18n.t('messages:chat.sent')} · `}
            {selected ? when.format('llll') : when.format('LT')}
          </Typography>
          {selected && onDelete &&
            <Button size="small" color="error" onClick={onDelete} sx={{ minWidth: 0, py: 0 }}>
              {i18n.t('messages:chat.delete')}
            </Button>}
          {selected && onRemove &&
            <Button size="small" onClick={onRemove} sx={{ minWidth: 0, py: 0 }}>
              {i18n.t('messages:chat.remove')}
            </Button>}
          {selected && onReport &&
            <Button size="small" onClick={onReport} sx={{ minWidth: 0, py: 0 }}>
              {i18n.t('messages:chat.report')}
            </Button>}
        </Box>}
      {sending && last &&
        <Typography variant="caption" color="textSecondary" sx={{ px: 2, mt: 0.25 }}>
          {i18n.t('messages:chat.sending')}
        </Typography>}
    </Box>
  );
};

Message.propTypes = {
  message: PropTypes.shape({
    id: PropTypes.number.isRequired,
    text: PropTypes.string,
    post: PropTypes.object,
    createdAt: PropTypes.string,
  }).isRequired,
  mine: PropTypes.bool.isRequired,
  author: PropTypes.string,
  first: PropTypes.bool.isRequired,
  last: PropTypes.bool.isRequired,
  sending: PropTypes.bool,
  // One's own newest message, the chat's newest too, kept by the server:
  // Sent before its time. Whether it was read is never told.
  sent: PropTypes.bool,
  selected: PropTypes.bool,
  onSelect: PropTypes.func.isRequired,
  onDelete: PropTypes.func,
  // Somebody else's: out of the viewer's own view, the others still see it.
  onRemove: PropTypes.func,
  onReport: PropTypes.func,
};

export default Message;
