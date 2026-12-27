import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import ChevronIcon from '@mui/icons-material/ChevronRight';
import ClearIcon from '@mui/icons-material/Cancel';
import GroupIcon from '@mui/icons-material/GroupOutlined';
import SearchIcon from '@mui/icons-material/Search';
import InfiniteScroll from 'react-infinite-scroll-component';

import PersonRow from './PersonRow';
import useBlueskyWriting from './useBlueskyWriting';
import useOpenWith from './useOpenWith';
import useSuggested from './useSuggested';
import ActorAvatar from '../../components/ActorAvatar';
import ListDialogHeader from '../../components/ListDialogHeader';
import Progress from '../../components/Progress';
import federation from '../../utils/federation';
import findNodes from '../../utils/findNodes';
import messages from '../../utils/messages';
import suggested from '../../utils/suggested';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';

const WAIT = 300;

// Choosing whom to write to, as an app for messages has it: a line to
// search for anybody by name, here or on other servers, and under it the
// people suggested (useSuggested): those the viewer chatted with lately,
// then those they follow who follow them back, their followers, and the
// rest they follow. Typing narrows the suggestions at once, and what
// search finds comes after them; a whole handle, @alice@social.example or
// a Bluesky address, is looked up on its own server. A tap on somebody opens the chat of two
// there is with them, or a chat not begun yet (useOpenWith); nothing is
// made until something is written there. New chat with several ticks
// several instead, and Chat opens a chat with them all.
//
// Somebody found who can't be messaged is shown all the same, quieter,
// and says so: by what message-service answers for them (`GET
// /messages/people/{id}`), which minds their choice of who may write to
// them and any block, and, for somebody on Bluesky, asks Bluesky as the
// viewer's own account. Somebody on Bluesky is written to alone, never
// ticked for a group nor added to a chat. While the viewer's own Bluesky
// account cannot write messages from here (useBlueskyWriting), people on
// Bluesky can't be messaged, and a line over the list says why and leads
// to the Bluesky card in their settings.
//
// Given a chat, it adds people to it, those in it already left out, ticked
// as for a group. Nobody is added to a chat of two: with them, Chat opens
// a new chat, and this one stays as it is (message-service,
// docs/messages.md).
const NewChat = ({
  open, onClose, chat = null, onAdded = () => {},
}) => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const isMobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const openWith = useOpenWith();
  const [people, setPeople] = useState([]);
  const [group, setGroup] = useState(false);
  const [typed, setTyped] = useState('');
  const [found, setFound] = useState([]);
  const [isFinding, setIsFinding] = useState(false);
  // Who, of those found, can't be messaged, by id.
  const [cannot, setCannot] = useState({});
  const [isOpening, setIsOpening] = useState(false);
  const timer = useRef(null);
  const asked = useRef(0);
  const field = useRef(null);
  const others = chat ? messages.peopleOf(chat) : [];
  const inside = [viewer.id, ...others.map((person) => { return person.id; })];
  const most = messages.MOST - inside.length;
  const adds = Boolean(chat) && !chat.direct;
  const ticks = group || Boolean(chat);
  const searching = typed.trim().length >= 2;
  const offers = useSuggested(open);
  const offered = suggested.order({ ...offers.lists, without: inside });
  const near = searching ?
    offered.filter((person) => { return suggested.matches(person, typed); }) : [];
  const nearIDs = near.map((person) => { return person.id; });
  const farther = found.filter((person) => { return !nearIDs.includes(person.id); });
  const blueskyWrites = useBlueskyWriting(open && !ticks);
  const blueskyBlocked = blueskyWrites === false && !ticks;
  const shown = searching ? [...near, ...farther] : offered;
  const showsHint = blueskyBlocked && shown.some(messages.isOnBluesky);
  // Who can't be messaged from what is known here, before the server says.
  const cannotHere = (person) => {
    return Boolean(cannot[person.id]) || (messages.isOnBluesky(person) && (ticks || blueskyBlocked));
  };

  useEffect(() => {
    return () => { clearTimeout(timer.current); };
  }, []);

  const close = () => {
    clearTimeout(timer.current);
    asked.current += 1;
    setPeople([]);
    setGroup(false);
    setTyped('');
    setFound([]);
    setCannot({});
    setIsFinding(false);
    onClose();
  };

  // Those found who could be written to are asked about one by one; the
  // rest are known already.
  const askAbout = (nodes, mine) => {
    const known = {};
    nodes.forEach((node) => {
      if (!messages.isWritable(node, { alone: true })) {
        known[node.id] = true;
      }
    });
    setCannot(known);
    nodes.filter((node) => { return !known[node.id]; }).forEach((node) => {
      api.messages.readPerson(node.id).then(({ data }) => {
        if (mine === asked.current && !(data && data.may)) {
          setCannot((now) => { return { ...now, [node.id]: true }; });
        }
      }).catch(() => {});
    });
  };

  const search = (q) => {
    setTyped(q);
    clearTimeout(timer.current);
    asked.current += 1;
    if (q.trim().length < 2) {
      setFound([]);
      setIsFinding(false);
      return;
    }
    const mine = asked.current;
    setIsFinding(true);
    timer.current = setTimeout(() => {
      // A whole handle is looked up on its own server, as the search page
      // does; found, they come first.
      const asking = q.trim();
      const looked = federation.lookupKind(asking) ?
        api.federation.lookup(asking)
          .then(({ data }) => { return data ? [data] : []; })
          .catch(() => { return []; }) :
        Promise.resolve([]);
      Promise.all([looked, findNodes(['people', 'remote'], q)]).then(([handles, named]) => {
        if (mine !== asked.current) {
          return;
        }
        const nodes = [...handles, ...named.filter((node) => {
          return !handles.some((one) => { return one.id === node.id; });
        })];
        // People only, and not those in the chat already.
        const persons = nodes.filter((node) => {
          return typeof node.type === 'string' && node.type.includes('person') && !inside.includes(node.id);
        });
        setFound(persons);
        askAbout(persons, mine);
      }).finally(() => {
        if (mine === asked.current) {
          setIsFinding(false);
        }
      });
    }, WAIT);
  };

  const begin = (chosen) => {
    setIsOpening(true);
    openWith([...others, ...chosen]).finally(() => {
      setIsOpening(false);
      close();
    });
  };

  const toggle = (person) => {
    setPeople((now) => {
      if (now.some((one) => { return one.id === person.id; })) {
        return now.filter((one) => { return one.id !== person.id; });
      }
      return now.length < most ? [...now, person] : now;
    });
  };

  // A tap opens the chat with them, or ticks them for a group.
  const choose = (person) => {
    if (ticks) {
      toggle(person);
      return;
    }
    if (!isOpening) {
      begin([person]);
    }
  };

  const add = () => {
    setIsOpening(true);
    const ids = people.map((person) => { return person.id; });
    api.messages.addFollowers(chat.id, ids).then(({ data }) => {
      onAdded(data && data.id && data.followers ? data : null);
      close();
    }).catch((error) => {
      const refused = error && error.response && error.response.data && error.response.data.error;
      dispatch(actions.app.alert.error(i18n.t({
        full: 'messages:details.full',
        not_federating: 'messages:notFederating',
      }[refused] || 'messages:details.notAdded')));
    }).finally(() => {
      setIsOpening(false);
    });
  };

  const isChosen = (person) => {
    return people.some((one) => { return one.id === person.id; });
  };

  let title = i18n.t('messages:write.title');
  if (chat) {
    title = i18n.t('messages:details.addTitle');
  } else if (group) {
    title = i18n.t('messages:write.several');
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      fullScreen={isMobile}
      fullWidth
      maxWidth="xs"
      aria-labelledby="new-chat-title"
      // As tall whatever is shown in it, so that nothing jumps as
      // somebody types.
      slotProps={{ paper: { sx: { height: isMobile ? '100%' : 640 } } }}
    >
      <ListDialogHeader id="new-chat-title" title={title} onClose={close} />
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <InputBase
          inputRef={field}
          autoFocus={!isMobile}
          fullWidth
          value={typed}
          onChange={(event) => { search(event.target.value); }}
          placeholder={i18n.t('messages:write.search')}
          startAdornment={<SearchIcon color="action" sx={{ mr: 2 }} />}
          endAdornment={typed ? (
            <IconButton
              size="small"
              edge="end"
              aria-label={i18n.t('messages:write.clear')}
              onClick={() => {
                search('');
                if (field.current) {
                  field.current.focus();
                }
              }}
            >
              <ClearIcon fontSize="small" />
            </IconButton>
          ) : null}
          slotProps={{ input: { 'aria-label': i18n.t('messages:write.search'), enterKeyHint: 'search' } }}
          sx={{ px: 2, py: 1 }}
        />
        {ticks && people.length > 0 &&
          <Box sx={{
            display: 'flex', flexWrap: 'wrap', gap: 1, px: 2, pb: 2,
          }}
          >
            {people.map((person) => {
              return (
                <Chip
                  key={person.id}
                  label={person.name || person.alias}
                  avatar={<ActorAvatar actor={person} size="small" linked={false} />}
                  onDelete={() => { toggle(person); }}
                />
              );
            })}
          </Box>}
      </Box>
      <DialogContent id="new-chat-people" sx={{ px: 0, pt: 0 }}>
        {(chat || group) &&
          <Typography variant="body2" color="textSecondary" sx={{ px: 2, pt: 2 }}>
            {chat ?
              i18n.t(chat.direct ? 'messages:details.addNew' : 'messages:details.addFromNow') :
              i18n.t('messages:write.toHelp')}
          </Typography>}
        {!searching && !ticks &&
          <List disablePadding>
            <ListItem disablePadding>
              <ListItemButton onClick={() => { setGroup(true); }} sx={{ px: 2 }}>
                <ListItemAvatar>
                  <Avatar sx={{
                    width: 48, height: 48, bgcolor: 'action.selected', color: 'text.primary',
                  }}
                  >
                    <GroupIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText primary={i18n.t('messages:write.several')} />
                <ChevronIcon color="action" />
              </ListItemButton>
            </ListItem>
          </List>}
        {showsHint &&
          <ListItemButton
            component={Link}
            to={`/people/${viewer.alias}/settings/fediverse`}
            onClick={close}
            sx={{ px: 2, py: 1, borderBottom: 1, borderColor: 'divider' }}
          >
            <ListItemText
              primary={i18n.t('messages:blueskyAccount')}
              slotProps={{ primary: { variant: 'body2', color: 'textSecondary' } }}
            />
            <ChevronIcon color="action" />
          </ListItemButton>}
        {!searching && offers.isLoading && offered.length === 0 && <Progress />}
        {!searching && offered.length > 0 &&
          <InfiniteScroll
            dataLength={offered.length}
            next={offers.loadMore}
            hasMore={offers.hasMore}
            loader={<Progress key="more" />}
            scrollableTarget="new-chat-people"
            style={{ overflow: 'visible' }}
          >
            <List
              disablePadding
              subheader={
                <ListSubheader disableSticky sx={{ px: 2, bgcolor: 'transparent', lineHeight: '40px' }}>
                  {i18n.t('messages:write.suggested')}
                </ListSubheader>
              }
            >
              {offered.map((person) => {
                return (
                  <PersonRow
                    key={person.id}
                    person={person}
                    onChoose={choose}
                    checked={ticks ? isChosen(person) : null}
                    cannot={cannotHere(person)}
                  />
                );
              })}
            </List>
          </InfiniteScroll>}
        {searching && near.length > 0 &&
          <List disablePadding>
            {near.map((person) => {
              return (
                <PersonRow
                  key={person.id}
                  person={person}
                  onChoose={choose}
                  checked={ticks ? isChosen(person) : null}
                  cannot={cannotHere(person)}
                />
              );
            })}
          </List>}
        {searching && isFinding && near.length === 0 && found.length === 0 && <Progress />}
        {searching && !isFinding && near.length === 0 && found.length === 0 &&
          <Typography variant="body2" color="textSecondary" sx={{ px: 2, py: 3 }}>
            {i18n.t('messages:write.nobody')}
          </Typography>}
        {searching && farther.length > 0 &&
          <List disablePadding>
            {farther.map((person) => {
              return (
                <PersonRow
                  key={person.id}
                  person={person}
                  onChoose={choose}
                  checked={ticks ? isChosen(person) : null}
                  cannot={cannotHere(person)}
                />
              );
            })}
          </List>}
      </DialogContent>
      {ticks &&
        <DialogActions>
          <Button fullWidth onClick={close}>{i18n.t('actions:cancel')}</Button>
          <Button
            fullWidth
            variant="contained"
            disabled={people.length === 0 || isOpening}
            onClick={adds ? add : () => { begin(people); }}
          >
            {i18n.t(adds ? 'messages:details.add' : 'messages:write.chat')}
          </Button>
        </DialogActions>}
    </Dialog>
  );
};

NewChat.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  // The chat people are added to; left out, a new one.
  chat: PropTypes.object,
  // Given the chat with them added, or null to read it again.
  onAdded: PropTypes.func,
};

export default NewChat;
