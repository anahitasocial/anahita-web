import React, {
  useEffect, useMemo, useRef, useState,
} from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import InfiniteScroll from 'react-infinite-scroll-component';
import { TransitionGroup } from 'react-transition-group';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddPersonIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import BackIcon from '@mui/icons-material/ArrowBack';
import DetailsIcon from '@mui/icons-material/InfoOutlined';
import GroupsIcon from '@mui/icons-material/GroupsOutlined';
import ArchiveIcon from '@mui/icons-material/ArchiveOutlined';
import LeaveIcon from '@mui/icons-material/LogoutOutlined';
import MoreIcon from '@mui/icons-material/MoreVert';
import ProfileIcon from '@mui/icons-material/PersonOutlined';

import Arrive from './Arrive';
import ChatAvatar from './ChatAvatar';
import EncryptedNote from './EncryptedNote';
import NetworkMarks from './NetworkMarks';
import Composer from './Composer';
import Details from './Details';
import GroupAsk from './GroupAsk';
import GroupCard from './GroupCard';
import Message from './Message';
import NewChat from './NewChat';
import DialogConfirm from '../../components/DialogConfirm';
import MenuItemLabel from '../../components/MenuItemLabel';
import Progress from '../../components/Progress';
import ReportDialog from '../reports/ReportDialog';
import heartbeat from '../../utils/heartbeat';
import messages from '../../utils/messages';
import messageSounds from '../../utils/messageSounds';
import vanish from '../../utils/vanish';
import utils from '../../utils';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';

const LIMIT = 30;

// While a chat is open its newest page is asked for again, every few
// seconds and less often while nothing comes, never while the page is
// hidden (Part 3, item 12).
const WAITS = [3000, 3000, 5000, 8000, 15000, 30000];

const refusalOf = (error) => {
  return (error && error.response && error.response.data && error.response.data.error) || '';
};

// One chat: who it is with at the top, its messages from the bottom up,
// and the line to write in at the foot. A request has Decline and Accept
// in the line's place. `onBack` is the way back to the list, on a mobile.
const Chat = ({
  id, onBack = null, onGone, onBackOnList = () => {},
}) => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const [chat, setChat] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [list, setList] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [pending, setPending] = useState([]);
  // The message being answered: quoted over the line one writes in.
  const [replyTo, setReplyTo] = useState(null);
  const [menuAt, setMenuAt] = useState(null);
  const [open, setOpen] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [toRemove, setToRemove] = useState(null);
  const [toReport, setToReport] = useState(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const lastRead = useRef(0);
  // What moves as it comes (Arrive.jsx): a message newer than the newest
  // there was as the chat opened, or one being sent. One's own, once the
  // server has it, takes the place of its copy being sent under that
  // copy's key, so that it goes on moving as it was (`sentAs`).
  const openedAt = useRef(null);
  const sentAs = useRef(new Map());
  const beats = useRef(null);
  const [readAt, setReadAt] = useState(null);
  // In a chat on Bluesky, whether the viewer's own Bluesky account can
  // write in it: connected, working and allowing messages. Null until
  // known.
  const [canBluesky, setCanBluesky] = useState(null);
  const scrollId = `chat-${id}`;

  const readChat = () => {
    return api.messages.read(id).then(({ data }) => {
      setChat(data);
      // Where the viewer had read to as the chat opened: the line stays
      // there while it is open, as marking it read moves on.
      setReadAt((held) => { return held === null ? (data.readMessageId || 0) : held; });
    }).catch((error) => {
      if (error.response && error.response.status === 404) {
        setNotFound(true);
      }
    });
  };

  const newest = () => {
    return api.messages.browseMessages(id, { limit: LIMIT }).then(({ data }) => {
      const page = data.data || [];
      if (openedAt.current === null) {
        openedAt.current = page.length > 0 ? page[0].id : 0;
      }
      let fresh = false;
      setList((held) => {
        fresh = held.length > 0 && page.length > 0 && page[0].id !== held[0].id;
        if (held.length === 0) {
          setHasMore(Boolean(data.hasMore));
        }
        // Somebody else has written since: their chime. Not for what was
        // there when the chat opened, nor for one's own from elsewhere.
        if (held.length > 0) {
          const known = new Set(held.map((message) => { return message.id; }));
          const theirs = page.some((message) => {
            return !known.has(message.id) && message.authorId !== viewer.id;
          });
          if (theirs) {
            messageSounds.play('received');
          }
        }
        return messages.merge(held, page);
      });
      return fresh;
    });
  };

  const older = () => {
    const oldest = list[list.length - 1];
    if (!oldest) {
      return;
    }
    api.messages.browseMessages(id, { limit: LIMIT, before: oldest.id }).then(({ data }) => {
      const page = data.data || [];
      setList((held) => {
        const known = new Set(held.map((message) => { return message.id; }));
        return [...held, ...page.filter((message) => { return !known.has(message.id); })];
      });
      setHasMore(Boolean(data.hasMore));
    });
  };

  useEffect(() => {
    setChat(null);
    setNotFound(false);
    setList([]);
    setPending([]);
    setReplyTo(null);
    lastRead.current = 0;
    openedAt.current = null;
    sentAs.current = new Map();
    readChat();
    newest().catch(() => {});

    beats.current = heartbeat.createHeartbeat({
      waits: WAITS,
      holdLast: true,
      beat: () => {
        return newest().then((fresh) => {
          if (fresh) {
            readChat();
          }
          return fresh;
        });
      },
    });
    beats.current.start();
    const seen = () => {
      if (!document.hidden) {
        beats.current.wake();
      }
    };
    document.addEventListener('visibilitychange', seen);
    // The count in the top bar rose: something may be new here.
    const arrived = () => { beats.current.wake(); };
    window.addEventListener(messages.ARRIVED_EVENT, arrived);
    return () => {
      beats.current.stop();
      document.removeEventListener('visibilitychange', seen);
      window.removeEventListener(messages.ARRIVED_EVENT, arrived);
    };
  }, [id]);

  const onBluesky = messages.isBlueskyChat(chat);
  useEffect(() => {
    if (!onBluesky) {
      return;
    }
    api.federation.blueskySettings().then(({ data }) => {
      setCanBluesky(Boolean(data && data.connected && !data.broken && data.messages));
    }).catch(() => {
      setCanBluesky(false);
    });
  }, [onBluesky]);

  // What is shown is read: the newest message, once the page is looked
  // at, and the count in the top bar with it.
  useEffect(() => {
    const top = list[0];
    if (!top || !chat || chat.state !== 'accepted' || document.hidden) {
      return;
    }
    if (top.id > lastRead.current) {
      lastRead.current = top.id;
      api.messages.markRead(id, top.id).then(() => {
        dispatch(actions.messagesUnread.refresh());
        // The list shows it too, read and on top, though the counts may
        // not have changed: it came and was read in one step.
        onBackOnList();
      }).catch(() => {});
    }
  }, [list, chat]);

  const send = (text, photos = [], recorded = null) => {
    const key = Date.now();
    const answering = replyTo;
    setReplyTo(null);
    // A voice note plays the browser's own copy while it is sent.
    const preview = recorded ? URL.createObjectURL(recorded.blob) : '';
    setPending((now) => {
      return [{
        id: -key,
        authorId: viewer.id,
        text,
        photos: photos.length > 0 ? photos : undefined,
        voiceNote: recorded ? {
          duration: recorded.seconds, peaks: recorded.peaks, previewUrl: preview,
        } : undefined,
        createdAt: new Date().toISOString(),
        replyTo: answering ? {
          id: answering.id,
          authorId: answering.authorId,
          text: answering.text,
          post: Boolean(answering.post),
          photos: (answering.photos || []).length || undefined,
          voiceNote: Boolean(answering.voiceNote),
        } : undefined,
      }, ...now];
    });
    // Answered: what was new is no longer.
    setReadAt(Number.POSITIVE_INFINITY);
    const body = {
      text: text || undefined,
      replyTo: answering ? answering.id : undefined,
      photos: photos.map((photo) => { return { id: photo.id, description: photo.description }; }),
    };
    // A voice note is added to the chat first, then sent.
    const sending = recorded ?
      api.messages.addVoiceNote(id, recorded.blob).then(({ data: added }) => {
        return api.messages.addMessage(id, { ...body, voiceNote: { id: added.id } });
      }) :
      api.messages.addMessage(id, body);
    return sending.then(({ data }) => {
      sentAs.current.set(data.id, `m-${-key}`);
      setPending((now) => { return now.filter((m) => { return m.id !== -key; }); });
      setList((held) => {
        if (held.some((m) => { return m.id === data.id; })) {
          return held;
        }
        return [data, ...held].sort((a, b) => { return b.id - a.id; });
      });
      // Answered, or written in again after leaving: in the chat again.
      if (chat && chat.state !== 'accepted') {
        readChat();
      }
      // On the list, the chat goes to the top, with what was just written.
      onBackOnList();
      beats.current.start();
      messageSounds.play('sent');
    }).catch((error) => {
      const refused = refusalOf(error);
      if (refused === 'bluesky_account') {
        setCanBluesky(false);
      }
      dispatch(actions.app.alert.error(i18n.t({
        cannot_message: 'messages:chat.cannotMessage',
        not_federating: 'messages:notFederating',
        bluesky_account: 'messages:blueskyAccount',
        photos: 'messages:chat.photosNotSent',
        voice_note: 'messages:chat.voiceNotSent',
        voice_note_unreadable: 'messages:chat.voiceNotSent',
        voice_note_too_long: 'messages:chat.voiceTooLong',
      }[refused] || 'messages:chat.notSent')));
      throw error;
    }).finally(() => {
      setPending((now) => { return now.filter((m) => { return m.id !== -key; }); });
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    });
  };

  const answer = (accept) => {
    setIsAnswering(true);
    const request = accept ? api.messages.accept(id) : api.messages.decline(id);
    request.then(() => {
      dispatch(actions.messagesUnread.refresh());
      if (accept) {
        readChat();
      } else {
        dispatch(actions.app.alert.success(i18n.t('messages:chat.declined')));
        onGone();
      }
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('messages:details.failed')));
    }).finally(() => {
      setIsAnswering(false);
    });
  };

  // A chat of two is archived, not left: off the list, its history kept,
  // and back when either writes; there is only ever one between two.
  const leave = () => {
    api.messages.leave(id).then(() => {
      dispatch(actions.app.alert.success(i18n.t(chat.direct ? 'messages:chat.archived' : 'messages:chat.left')));
      dispatch(actions.messagesUnread.refresh());
      onGone();
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('messages:details.failed')));
    });
  };

  // The viewer's one reaction, shown at once, then kept; as it was, if
  // it could not be.
  const react = (message, emoji) => {
    const others = (message.reactions || []).filter((r) => { return r.personId !== viewer.id; });
    const reactions = emoji ? [...others, { personId: viewer.id, emoji }] : others;
    const put = (list2) => {
      setList((held) => {
        return held.map((m) => { return m.id === message.id ? { ...m, reactions: list2 } : m; });
      });
    };
    put(reactions);
    const request = emoji ?
      api.messages.addReaction(id, message.id, emoji) :
      api.messages.deleteReaction(id, message.id);
    request.catch(() => {
      put(message.reactions || []);
      dispatch(actions.app.alert.error(i18n.t('messages:details.failed')));
    });
  };

  const copy = (message) => {
    navigator.clipboard.writeText(message.text).then(() => {
      dispatch(actions.app.alert.success(i18n.t('messages:chat.copied')));
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('messages:details.failed')));
    });
  };

  // A message quoted, if it is loaded: brought into view.
  const openQuote = (messageId) => {
    const element = document.getElementById(`message-${messageId}`);
    if (element) {
      element.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  };

  // Somebody in the chat by their id, as their name: "You" for the
  // viewer.
  const nameOf = (personId) => {
    if (personId === viewer.id) {
      return i18n.t('messages:chat.you');
    }
    const person = ((chat && chat.followers) || []).find((f) => { return f.id === personId; });
    return person ? (person.name || person.alias) : i18n.t('actor:unknown');
  };

  const deleteMessage = (message) => {
    api.messages.deleteMessage(id, message.id).then(() => {
      setList((held) => { return held.filter((m) => { return m.id !== message.id; }); });
      dispatch(actions.app.alert.success(i18n.t('messages:chat.deleted')));
      onBackOnList();
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('messages:details.failed')));
    });
  };

  const removeMessage = (message) => {
    api.messages.removeMessage(id, message.id).then(() => {
      setList((held) => { return held.filter((m) => { return m.id !== message.id; }); });
      dispatch(actions.app.alert.success(i18n.t('messages:chat.removed')));
      onBackOnList();
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('messages:details.failed')));
    });
  };

  // Vanishing messages (roadmap row 132): one whose time comes leaves the
  // screen then, as the server stops sending it; `clock` ticks for the next
  // to go, and at least hourly, as a timer waits no more than 24 days.
  const [clock, setClock] = useState(() => { return Date.now(); });
  useEffect(() => {
    const next = vanish.nextIn([...pending, ...list], Date.now());
    if (next === null) {
      return undefined;
    }
    const timer = setTimeout(() => { setClock(Date.now()); }, Math.min(next + 250, 60 * 60 * 1000));
    return () => { clearTimeout(timer); };
  }, [pending, list, clock]);

  const items = useMemo(() => {
    const shown = vanish.shown([...pending, ...list], Math.max(clock, Date.now()));
    return messages.layOut(shown, { readId: readAt, viewerId: viewer.id });
  }, [pending, list, readAt, clock]);

  // Who can be mentioned with @: those in a chat of several, not the
  // viewer (row 123). In a chat of two, the other reads everything.
  const mentionable = useMemo(() => {
    return chat && !chat.direct ? messages.mentionableOf(chat, viewer.id) : undefined;
  }, [chat]);

  if (notFound) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="body2" color="textSecondary">{i18n.t('messages:chat.notFound')}</Typography>
        {onBack &&
          <Button sx={{ mt: 2 }} onClick={onBack} startIcon={<BackIcon />}>{i18n.t('messages:back')}</Button>}
      </Box>
    );
  }

  if (!chat) {
    return <Progress />;
  }

  const admin = messages.isAdmin(chat);
  const other = messages.otherOf(chat);
  const people = messages.peopleOf(chat);
  const isRequest = chat.state === 'request';
  const subheader = other ?
    `@${other.alias}` :
    i18n.t('messages:followers', { count: people.length + 1 });
  // In a chat on Bluesky, nothing is written without the viewer's own
  // account allowing messages.
  const mayWrite = !(onBluesky && canBluesky === false);
  const networks = messages.networksOf(chat);
  const elsewhere = networks.fediverse || networks.bluesky;
  // A chat with people from other servers never becomes a group.
  const mayAskGroup = admin && !chat.direct && !chat.group && !isRequest && !elsewhere;
  // Adding people is on the bar, where it is seen: with a chat of two, a
  // new chat; with more, theirs to do who are its admins, while there is
  // room.
  const mayAdd = chat.state === 'accepted' && !chat.group && !onBluesky &&
    (chat.direct || (admin && messages.peopleOf(chat).length + 1 < messages.MOST));

  // A request says who asked: the other person in a chat of two; in a
  // chat of several, its admin who added the viewer, or, with several
  // admins, one of them.
  const adder = chat.direct ? null : messages.adderOf(chat);
  let requestLine = '';
  if (chat.direct) {
    requestLine = i18n.t('messages:chat.request', {
      name: (other && other.name) || messages.titleOf(chat),
    });
  } else if (adder) {
    requestLine = i18n.t('messages:chat.requestGroup', { name: adder.name || adder.alias });
  } else {
    requestLine = i18n.t('messages:chat.requestGroupAdmins');
  }

  // One line of the chat: a day, the line before what is new, a notice or
  // a message.
  // Whether a message comes in moving (Arrive.jsx).
  const isNew = (message) => {
    if (!message) {
      return false;
    }
    if (message.id < 0) {
      return true;
    }
    const opened = openedAt.current;
    return opened !== null && message.id > opened;
  };

  const lineOf = (item) => {
    if (item.kind === 'day') {
      return (
        <Typography key={item.key} variant="caption" color="textSecondary" component="p" sx={{ textAlign: 'center', mt: 3, mb: 1 }}>
          {messages.dayLabel(item.date)}
        </Typography>
      );
    }
    if (item.kind === 'new') {
      return (
        <Divider key={item.key} sx={{ my: 2 }}>
          <Typography variant="caption" color="textSecondary">{i18n.t('messages:chat.newMessages')}</Typography>
        </Divider>
      );
    }
    if (item.kind === 'notice') {
      return (
        <Typography key={item.key} variant="caption" color="textSecondary" component="p" sx={{ textAlign: 'center', px: 4, my: 1 }}>
          {messages.noticeText(chat, item.message, viewer)}
        </Typography>
      );
    }
    const { message } = item;
    const mine = message.authorId === viewer.id;
    const author = messages.authorOf(chat, message, viewer);
    // On Bluesky a message is removed from one's own view, one's
    // own too: Bluesky deletes for nobody else.
    const deletable = mine && message.id > 0 && !onBluesky;
    const removable = (!mine || onBluesky) && message.id > 0;
    return (
      <Message
        key={item.key}
        message={message}
        mine={mine}
        fromElsewhere={!mine && Boolean(author) && messages.isQuieter(author)}
        author={!mine && !chat.direct && author ? (author.name || author.alias) : ''}
        first={item.first}
        last={item.last}
        sending={message.id < 0}
        sent={mine && pending.length === 0 && list.length > 0 && list[0].id === message.id}
        viewerId={viewer.id}
        nameOf={nameOf}
        onReact={!isRequest ? (emoji) => { react(message, emoji); } : null}
        onReply={!isRequest && mayWrite ? () => { setReplyTo(message); } : null}
        onCopy={() => { copy(message); }}
        onOpenQuote={openQuote}
        onDelete={deletable ? () => { setToDelete(message); } : null}
        onRemove={removable ? () => { setToRemove(message); } : null}
        onReport={!mine && author ? () => { setToReport({ author, message }); } : null}
      />
    );
  };

  return (
    <Box sx={{
      display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0,
    }}
    >
      <Box
        component="header"
        sx={{
          display: 'flex', alignItems: 'center', gap: 1, px: 1, borderBottom: 1, borderColor: 'divider', height: messages.HEADER_HEIGHT, flexShrink: 0,
        }}
      >
        {onBack &&
          <IconButton onClick={onBack} aria-label={i18n.t('messages:back')}>
            <BackIcon />
          </IconButton>}
        <ButtonBase
          onClick={() => { setOpen('details'); }}
          sx={{
            display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1, minWidth: 0, justifyContent: 'flex-start', borderRadius: 1, px: 1, py: 0.5, textAlign: 'left',
          }}
          aria-label={i18n.t('messages:chat.details')}
        >
          <ChatAvatar chat={chat} />
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{
              display: 'flex', alignItems: 'center', gap: 1, minWidth: 0,
            }}
            >
              <Typography variant="subtitle1" component="h2" noWrap sx={{ minWidth: 0 }}>{messages.titleOf(chat)}</Typography>
              <NetworkMarks chat={chat} />
            </Box>
            <Typography variant="body2" color="textSecondary" noWrap>{subheader}</Typography>
          </Box>
        </ButtonBase>
        {mayAdd &&
          <Tooltip title={i18n.t('messages:details.add')}>
            <IconButton aria-label={i18n.t('messages:details.add')} onClick={() => { setOpen('add'); }}>
              <AddPersonIcon />
            </IconButton>
          </Tooltip>}
        <IconButton
          aria-label={i18n.t('actions:more')}
          aria-haspopup="menu"
          onClick={(event) => { setMenuAt(event.currentTarget); }}
        >
          <MoreIcon />
        </IconButton>
        <Menu anchorEl={menuAt} open={Boolean(menuAt)} onClose={() => { setMenuAt(null); }}>
          {other &&
            <MenuItem
              component={Link}
              to={utils.node.getURL(other)}
              onClick={() => { setMenuAt(null); }}
            >
              <MenuItemLabel icon={<ProfileIcon fontSize="small" />}>{i18n.t('messages:chat.profile')}</MenuItemLabel>
            </MenuItem>}
          <MenuItem onClick={() => { setMenuAt(null); setOpen('details'); }}>
            <MenuItemLabel icon={<DetailsIcon fontSize="small" />}>{i18n.t('messages:chat.details')}</MenuItemLabel>
          </MenuItem>
          {mayAskGroup &&
            <MenuItem onClick={() => { setMenuAt(null); setOpen('group'); }}>
              <MenuItemLabel icon={<GroupsIcon fontSize="small" />}>{i18n.t('messages:group.make')}</MenuItemLabel>
            </MenuItem>}
          {!isRequest &&
            <MenuItem
              onClick={() => {
                setMenuAt(null);
                if (chat.direct) {
                  leave();
                } else {
                  setOpen('leave');
                }
              }}
            >
              {chat.direct ? (
                <MenuItemLabel icon={<ArchiveIcon fontSize="small" />}>{i18n.t('messages:chat.archive')}</MenuItemLabel>
              ) : (
                <MenuItemLabel icon={<LeaveIcon fontSize="small" />} danger>{i18n.t('messages:chat.leave')}</MenuItemLabel>
              )}
            </MenuItem>}
        </Menu>
      </Box>

      <GroupCard chat={chat} onChange={(now) => { return now ? setChat(now) : readChat(); }} />

      <Box
        id={scrollId}
        sx={{
          flexGrow: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column-reverse', pb: 1,
        }}
      >
        <InfiniteScroll
          dataLength={list.length}
          next={older}
          hasMore={hasMore}
          inverse
          loader={<Progress key="older" />}
          scrollableTarget={scrollId}
          style={{ display: 'flex', flexDirection: 'column-reverse', overflow: 'visible' }}
        >
          <TransitionGroup key={id} component={null}>
            {items.map((item) => {
              const line = lineOf(item);
              return (
                <Arrive
                  key={(item.message && sentAs.current.get(item.message.id)) || item.key}
                  enter={isNew(item.message)}
                  exit={!item.message || item.message.id > 0}
                >
                  {line}
                </Arrive>
              );
            })}
          </TransitionGroup>
          {!hasMore && list.length > 0 &&
            <EncryptedNote
              elsewhere={elsewhere}
              vanishAfter={onBluesky ? 0 : chat.vanishAfter || 0}
            />}
        </InfiniteScroll>
      </Box>

      {isRequest ? (
        <Box sx={{
          px: 2, py: 2, borderTop: 1, borderColor: 'divider',
        }}
        >
          <Typography variant="body1">
            {requestLine}
          </Typography>
          <Typography variant="body2" color="textSecondary">{i18n.t('messages:chat.requestAbout')}</Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            <Button fullWidth variant="outlined" disabled={isAnswering} onClick={() => { answer(false); }}>
              {i18n.t('messages:chat.decline')}
            </Button>
            <Button fullWidth variant="contained" disabled={isAnswering} onClick={() => { answer(true); }}>
              {i18n.t('messages:chat.accept')}
            </Button>
          </Box>
        </Box>
      ) : null}
      {!isRequest && !mayWrite &&
        <Box sx={{
          px: 2, py: 2, borderTop: 1, borderColor: 'divider',
        }}
        >
          <Typography variant="body2" color="textSecondary">{i18n.t('messages:blueskyAccount')}</Typography>
          <Box sx={{ display: 'flex', mt: 2 }}>
            <Button fullWidth variant="outlined" component={Link} to={`/people/${viewer.alias}/settings/fediverse`}>
              {i18n.t('messages:chat.blueskySettings')}
            </Button>
          </Box>
        </Box>}
      {!isRequest && mayWrite &&
        <Composer
          key={id}
          onSend={send}
          autoFocus={!onBack}
          people={mentionable}
          reply={replyTo ? {
            name: nameOf(replyTo.authorId),
            text: replyTo.text,
            post: Boolean(replyTo.post),
            photos: (replyTo.photos || []).length,
            voiceNote: Boolean(replyTo.voiceNote),
          } : null}
          onCancelReply={() => { setReplyTo(null); }}
          onUpload={onBluesky ? null : (file, onProgress) => {
            return api.messages.addPhoto(id, file, onProgress);
          }}
          photosNote={onBluesky ? i18n.t('messages:chat.photosBluesky') : ''}
          voiceNotes={!onBluesky}
        />}

      {mayAdd &&
        <NewChat
          chat={chat}
          open={open === 'add'}
          onClose={() => { setOpen(''); }}
          onAdded={(now) => {
            if (now) {
              setChat(now);
            } else {
              readChat();
            }
            newest().catch(() => {});
          }}
        />}
      {open === 'details' &&
        <Details
          chat={chat}
          onClose={() => { setOpen(''); }}
          onChange={(now) => { return now ? setChat(now) : readChat(); }}
        />}
      {mayAskGroup &&
        <GroupAsk
          chat={chat}
          open={open === 'group'}
          onClose={() => { setOpen(''); }}
          onAsked={(now) => {
            if (now && now.id) {
              setChat(now);
            }
            newest().catch(() => {});
          }}
        />}
      <DialogConfirm
        open={open === 'leave'}
        onClose={() => { setOpen(''); }}
        onConfirm={() => { setOpen(''); leave(); }}
        title={i18n.t('messages:chat.leaveTitle')}
        message={i18n.t('messages:chat.leaveMessage')}
        confirm={i18n.t('messages:chat.leave')}
      />
      <DialogConfirm
        open={Boolean(toDelete)}
        onClose={() => { setToDelete(null); }}
        onConfirm={() => { const message = toDelete; setToDelete(null); deleteMessage(message); }}
        title={i18n.t('messages:chat.deleteTitle')}
        message={i18n.t('messages:chat.deleteMessage')}
        confirm={i18n.t('messages:chat.delete')}
      />
      <DialogConfirm
        open={Boolean(toRemove)}
        onClose={() => { setToRemove(null); }}
        onConfirm={() => { const message = toRemove; setToRemove(null); removeMessage(message); }}
        title={i18n.t('messages:chat.removeTitle')}
        message={i18n.t('messages:chat.removeMessage')}
        confirm={i18n.t('messages:chat.remove')}
      />
      {toReport &&
        <ReportDialog
          node={{ id: toReport.author.id, type: toReport.author.type || 'node.actor.person-service.person.v1' }}
          messages={{ chatId: chat.id, ids: [toReport.message.id] }}
          onClose={() => { setToReport(null); }}
        />}
    </Box>
  );
};

Chat.propTypes = {
  id: PropTypes.number.isRequired,
  onBack: PropTypes.func,
  // The chat is gone from the viewer's list: left, or declined.
  onGone: PropTypes.func.isRequired,
  // The chat is on the viewer's list again: a request answered, or a chat
  // of two left and written in again.
  onBackOnList: PropTypes.func,
};

export default Chat;
