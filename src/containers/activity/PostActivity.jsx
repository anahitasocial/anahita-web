import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import LikeIcon from '@mui/icons-material/Favorite';
import RepostIcon from '@mui/icons-material/Repeat';
import QuoteIcon from '@mui/icons-material/FormatQuote';
import ReplyIcon from '@mui/icons-material/Comment';

import ActorAvatar from '../../components/ActorAvatar';
import Progress from '../../components/Progress';
import ControlFollow from '../controls/Follow';
import api from '../../api';
import i18n from '../../languages';
import NodeType from '../../proptypes/Node';
import PersonType from '../../proptypes/Person';
import utils from '../../utils';
import activity from '../../utils/activity';
import LinkBehavior from '../../components/LinkBehavior';
import useCloseOnLeave from '../../utils/useCloseOnLeave';

const { getActorName, getURL } = utils.node;

// The icon on each tab: the one the same thing has under a post.
const ICONS = {
  [activity.LIKES]: <LikeIcon fontSize="small" />,
  [activity.REPOSTS]: <RepostIcon fontSize="small" />,
  [activity.QUOTES]: <QuoteIcon fontSize="small" />,
  [activity.REPLIES]: <ReplyIcon fontSize="small" />,
};

// What reads each list. Likers and reposters come as people; quotes and
// replies come as notes, each with who wrote it.
const READERS = {
  [activity.LIKES]: (post) => {
    return api.likes.browse({ node: post, limit: 100 }).then((result) => {
      return activity.peopleRows(result.data.data);
    });
  },
  [activity.REPOSTS]: (post) => {
    return api.repost.browse({ node: post }).then((result) => {
      return activity.peopleRows(result.data.data);
    });
  },
  [activity.QUOTES]: (post) => {
    return api.quotes.browse(post).then((result) => {
      return activity.noteRows(result.data.data);
    });
  },
  [activity.REPLIES]: (post) => {
    return api.replies.thread(post).then((result) => {
      return activity.noteRows(result.data.data);
    });
  },
};

// A post's interactions ("Interactions" on the page): how many times it was
// liked, reposted, quoted and replied to, and who did each.
//
// Four lists, one at a time, each read when its tab is first opened. A tab
// is an icon and a number, the post's own count; its name is there for a
// screen reader and on hover. A list can be shorter than its number:
// everybody is shown only the people and the notes they may
// see.
//
// There is nothing here about who has looked at the post. That is not
// counted anywhere.
const PostActivity = ({
  post,
  open,
  onClose,
  startOn = activity.LIKES,
  viewer,
  isAuthenticated,
}) => {
  const [kind, setKind] = useState(activity.startOn(post, startOn));
  // By kind: undefined while not read, an array once it is.
  const [rows, setRows] = useState({});
  const [failed, setFailed] = useState({});

  // Each time it is opened it starts over: what was liked a minute ago may
  // not be now.
  useEffect(() => {
    if (open) {
      setKind(activity.startOn(post, startOn));
      setRows({});
      setFailed({});
    }
  }, [open, post.id]);

  useEffect(() => {
    if (!open || rows[kind] || failed[kind]) {
      return undefined;
    }

    let current = true;
    READERS[kind](post).then((read) => {
      if (current) {
        setRows((before) => {
          return { ...before, [kind]: read };
        });
      }
    }).catch((err) => {
      if (current) {
        // Not signed in, where the list is for members: said as such, not
        // as something gone wrong.
        const why = err && err.response && err.response.status === 401 ? 'signIn' : 'failed';
        setFailed((before) => {
          return { ...before, [kind]: why };
        });
      }
    });

    return () => {
      current = false;
    };
  }, [open, kind, rows[kind], failed[kind]]);

  const counts = activity.counts(post);
  const list = rows[kind];

  // Closed by following a link in it (utils/useCloseOnLeave).
  useCloseOnLeave(open, onClose);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby={`post-activity-title-${post.id}`}
    >
      <DialogTitle id={`post-activity-title-${post.id}`}>
        {i18n.t('media:activity.title')}
      </DialogTitle>
      <Tabs
        value={kind}
        onChange={(event, value) => {
          setKind(value);
        }}
        variant="fullWidth"
        aria-label={i18n.t('media:activity.title')}
      >
        {activity.KINDS.map((each) => {
          return (
            <Tab
              key={each}
              value={each}
              icon={ICONS[each]}
              iconPosition="start"
              // As words, not a number: a tab that is given 0 takes it
              // for no label at all, and sets the icon hard against it.
              label={String(counts[each])}
              aria-label={i18n.t(`media:activity.${each}`, { count: counts[each] })}
              title={i18n.t(`media:activity.${each}`, { count: counts[each] })}
              sx={{ minHeight: 48, minWidth: 0 }}
            />
          );
        })}
      </Tabs>
      <DialogContent dividers sx={{ p: 0, minHeight: 240 }}>
        {!list && !failed[kind] && <Progress />}
        {failed[kind] &&
          <Typography
            variant="body2"
            color="textSecondary"
            role={failed[kind] === 'failed' ? 'alert' : undefined}
            sx={{ p: 2 }}
          >
            {i18n.t(failed[kind] === 'signIn' ? 'media:activity.signIn' : 'media:activity.failed')}
          </Typography>}
        {/* Empty with a number above it: everybody in it keeps their
            profile from the viewer. Said so, not as nothing there. */}
        {list && list.length === 0 &&
          <Typography variant="body2" color="textSecondary" sx={{ p: 2 }}>
            {i18n.t(counts[kind] > 0 ? 'media:activity.private' : 'media:activity.none')}
          </Typography>}
        {list && list.length > 0 &&
          <List disablePadding>
            {list.map((row) => {
              const { actor, note } = row;
              return (
                <ListItem
                  key={row.key}
                  divider
                  disablePadding
                  secondaryAction={
                    isAuthenticated && viewer.id !== actor.id && !note ?
                      <ControlFollow actor={actor} /> :
                      null
                  }
                >
                  {/* The whole row leads somewhere: to the note for a quote
                      or a reply, to the person for a like or a repost. The
                      Follow button beside it is its own. */}
                  <ListItemButton
                    component={LinkBehavior}
                    href={note ? getURL(note) : getURL(actor)}
                  >
                    <ListItemAvatar>
                      <ActorAvatar actor={actor} />
                    </ListItemAvatar>
                    <ListItemText
                      primary={getActorName(actor)}
                      secondary={note ? (row.excerpt || i18n.t('media:activity.open')) : null}
                      slotProps={{
                        primary: { noWrap: true },
                        secondary: { dir: 'auto', sx: { overflowWrap: 'anywhere' } },
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          {i18n.t('commons:close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

PostActivity.propTypes = {
  post: NodeType.isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  // Which list to open on: likes, reposts, quotes or replies.
  startOn: PropTypes.string,
  viewer: PersonType.isRequired,
  isAuthenticated: PropTypes.bool.isRequired,
};

const mapStateToProps = (state) => {
  const { viewer, isAuthenticated } = state.session;
  return { viewer, isAuthenticated };
};

export default connect(mapStateToProps)(PostActivity);
