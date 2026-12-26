import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import InfiniteScroll from 'react-infinite-scroll-component';

import Checkbox from '@mui/material/Checkbox';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';

import ChatAvatar from './ChatAvatar';
import Progress from '../../components/Progress';
import messages from '../../utils/messages';
import socialgraph from '../../utils/socialgraph';
import api from '../../api';
import i18n from '../../languages';

const LIMIT = 20;

// The people the viewer follows, the ones they are likeliest to write to
// (roadmap row 123): here and on the fediverse, from their following list,
// its groups and its people on Bluesky left out (utils/messages.js,
// isWritable). Under New message's field, ticked to be chosen (`chosen`),
// and under the chats, where one tap opens a chat. Nothing is drawn while
// there is nobody.
const Following = ({
  chosen = null, selectedId = 0, onChoose, scrollId = '', inset = 2, bleed = false,
  without = [],
}) => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const [people, setPeople] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const asked = useRef(0);
  // How far into the list it has read: more than the people kept, for its
  // groups are left out.
  const read = useRef(0);

  const load = (start) => {
    asked.current += 1;
    const mine = asked.current;
    return api.socialgraph.browse({
      filter: socialgraph.LEADERS, actor: viewer, start, limit: LIMIT,
    }).then(({ data }) => {
      if (mine !== asked.current) {
        return;
      }
      const all = data.data || [];
      const page = all.filter((node) => { return messages.isWritable(node) && !node.restricted; });
      const more = all.length === LIMIT;
      read.current = start + all.length;
      setPeople((before) => { return start === 0 ? page : [...before, ...page]; });
      setHasMore(more);
      // A page of groups alone shows nobody to scroll past: the next is
      // read at once.
      if (page.length === 0 && more) {
        load(read.current);
      }
    }).catch(() => {
      // Nobody to offer: New message's field is there all the same.
    });
  };

  useEffect(() => {
    load(0);
  }, [viewer.id]);

  const shown = people.filter((person) => { return !without.includes(person.id); });
  if (shown.length === 0) {
    return null;
  }

  return (
    <InfiniteScroll
      dataLength={people.length}
      next={() => { return load(read.current); }}
      hasMore={hasMore}
      loader={<Progress key="more" />}
      scrollableTarget={scrollId || undefined}
      style={{ overflow: 'visible' }}
    >
      <List
        disablePadding
        sx={{ mx: bleed ? -inset : 0 }}
        subheader={
          <ListSubheader disableSticky sx={{ px: inset, bgcolor: 'transparent', lineHeight: '40px' }}>
            {i18n.t('messages:following')}
          </ListSubheader>
        }
      >
        {shown.map((person) => {
          const label = person.name || person.alias;
          return (
            <ListItem key={person.id} disablePadding>
              <ListItemButton
                selected={person.id === selectedId}
                onClick={() => { onChoose(person); }}
                sx={{ px: inset }}
              >
                <ListItemAvatar>
                  <ChatAvatar chat={messages.draftOf([person])} />
                </ListItemAvatar>
                <ListItemText
                  primary={label}
                  secondary={`@${person.alias}`}
                  slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
                  sx={{ minWidth: 0 }}
                />
                {chosen &&
                  <Checkbox
                    edge="end"
                    tabIndex={-1}
                    disableRipple
                    checked={chosen.includes(person.id)}
                    slotProps={{ input: { 'aria-label': label } }}
                  />}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </InfiniteScroll>
  );
};

Following.propTypes = {
  // The ids ticked, when people are chosen; left out, a tap opens a chat.
  chosen: PropTypes.arrayOf(PropTypes.number),
  // The person whose chat, not begun yet, is open beside the list.
  selectedId: PropTypes.number,
  onChoose: PropTypes.func.isRequired,
  // The box that scrolls, for the next page.
  scrollId: PropTypes.string,
  // The rows' padding, in 8 pixels: its container's.
  inset: PropTypes.number,
  // Out over that padding, so the rows meet the container's edges.
  bleed: PropTypes.bool,
  // The ids left out: the people in the chat already.
  without: PropTypes.arrayOf(PropTypes.number),
};

export default Following;
