import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ReplyIcon from '@mui/icons-material/ReplyOutlined';
import { Link as RouterLink } from 'react-router-dom';

import ControlFollow from '../../controls/Follow';
import actions from '../../../actions';
import api from '../../../api';
import i18n from '../../../languages';
import utils from '../../../utils';

// What a reader can do from a notification (roadmap row 97, part 2), as the
// server says it is still to be done (`actions`): accept or decline a
// request to follow, being tagged, or a post waiting to go in a collection;
// + Follow whoever followed, or reply. Using any of them
// reads it (`onActed`). Reply leads to the post, to be read before it is
// answered, and not to a box here (the user, 2026-11-22).
//
// Where: a pair to answer with, Decline and Accept, `under` the words; a
// single button, + Follow back or Reply, small, at the row's `end`, so
// that the row is as high as one with none (the user, 2026-12-13).
const PAIRS = ['answer_request', 'answer_tag', 'answer_item'];
const SINGLES = ['follow', 'reply'];

// Where a decision of the server's administrators, or the answer to an
// appeal of one, is seen and appealed (roadmap row 158 of
// anahita-services): the Decisions tab of the reader's settings, or of the
// group's, the event's or the channel's it was about. View leads there, at
// the row's end, as Reply does.
export const decisionsLink = (item, viewer) => {
  const decision = ['moderated', 'appeal_answered'].includes(item.type) && item.decision;
  if (!decision || !viewer || !viewer.alias) {
    return null;
  }
  const target = item.target || {};
  if (target.id && target.type && target.type.includes('.actor.') &&
    !target.type.includes('.person.')) {
    return { to: `${utils.node.getKindURL(target)}settings`, state: { tab: 'decisions' } };
  }
  return { to: `/people/${viewer.alias}/settings/decisions`, state: undefined };
};

const NotificationActions = ({
  item,
  viewer,
  onActed,
  alertError,
  at = 'under',
}) => {
  const [answered, setAnswered] = useState('');
  const [waiting, setWaiting] = useState(false);
  const here = at === 'end' ? SINGLES : PAIRS;
  const can = (item.actions || []).filter((each) => { return here.includes(each); });
  const decisions = at === 'end' ? decisionsLink(item, viewer) : null;

  if (can.length === 0 && !decisions) {
    return null;
  }

  // A request to follow: the profile asked (the viewer, or one they look
  // after) lets the asker follow, or does not.
  const answer = (accept) => {
    const params = { actor: item.target, followRequest: item.subject };
    setWaiting(true);
    (accept ? api.person.followRequests.add(params) : api.person.followRequests.deleteItem(params))
      .then(() => {
        setAnswered(accept ? 'accepted' : 'declined');
        onActed(item);
      }).catch(() => {
        alertError(i18n.t('notifications:answerFailed'));
      }).finally(() => {
        setWaiting(false);
      });
  };

  // Being tagged in a photo or a video (roadmap row 103): in it, or not.
  const answerTag = (accept) => {
    const post = { id: item.object && item.object.id };
    setWaiting(true);
    (accept ? api.peopleTags.approve(viewer, post) : api.peopleTags.deleteItem(viewer, post))
      .then(() => {
        setAnswered(accept ? 'accepted' : 'declined');
        onActed(item);
      }).catch(() => {
        alertError(i18n.t('notifications:answerFailed'));
      }).finally(() => {
        setWaiting(false);
      });
  };

  // A follower's post waiting to go in a collection the viewer looks
  // after (decision 60): in it, or not.
  const answerItem = (approve) => {
    const collection = item.object || {};
    const post = item.target || {};
    const ns = utils.node.getNamespace(collection);
    setWaiting(true);
    (approve ?
      api[ns].approveRequest(collection.id, post.id) :
      api[ns].deleteRequest(collection.id, post.id))
      .then(() => {
        setAnswered(approve ? 'approved' : 'declined');
        onActed(item);
      }).catch(() => {
        alertError(i18n.t('notifications:answerFailed'));
      }).finally(() => {
        setWaiting(false);
      });
  };

  if (at === 'end') {
    return (
      <>
        {can.includes('follow') &&
          // Any press reads it; the button says the rest.
          <Box
            component="span"
            sx={{ display: 'inline-block' }}
            onClickCapture={() => {
              onActed(item);
            }}
          >
            {/* They follow the viewer, so: + Follow back. */}
            <ControlFollow
              actor={{ ...item.subject, isLeadingViewer: false, isFollowingViewer: true }}
              size="small"
            />
          </Box>}
        {can.includes('reply') && item.object && item.object.id &&
          // To the post a reply, a mention or a quote is in: read first.
          <Button
            component={RouterLink}
            to={utils.node.getURL(item.object)}
            size="small"
            startIcon={<ReplyIcon />}
            onClick={() => {
              onActed(item);
            }}
          >
            {i18n.t('replies:reply')}
          </Button>}
        {decisions &&
          <Button
            component={RouterLink}
            to={decisions.to}
            state={decisions.state}
            size="small"
            onClick={() => {
              onActed(item);
            }}
          >
            {i18n.t('actions:view')}
          </Button>}
      </>
    );
  }

  return (
    <Box component="span" sx={{ display: 'block', pt: 1 }}>
      {can.includes('answer_request') && (answered ?
        <Typography variant="body2" color="textSecondary" component="span">
          {i18n.t(`notifications:${answered}`)}
        </Typography> :
        // Side by side, the one that turns it down on the left.
        <Stack direction="row" spacing={1} sx={{ maxWidth: 320 }}>
          <Button
            fullWidth
            variant="outlined"
            disabled={waiting}
            onClick={() => {
              answer(false);
            }}
          >
            {i18n.t('notifications:decline')}
          </Button>
          <Button
            fullWidth
            variant="contained"
            disabled={waiting}
            onClick={() => {
              answer(true);
            }}
          >
            {i18n.t('notifications:accept')}
          </Button>
        </Stack>)}
      {can.includes('answer_tag') && (answered ?
        <Typography variant="body2" color="textSecondary" component="span">
          {i18n.t(`notifications:${answered}`)}
        </Typography> :
        <Stack direction="row" spacing={1} sx={{ maxWidth: 320 }}>
          <Button
            fullWidth
            variant="outlined"
            disabled={waiting}
            onClick={() => {
              answerTag(false);
            }}
          >
            {i18n.t('notifications:decline')}
          </Button>
          <Button
            fullWidth
            variant="contained"
            disabled={waiting}
            onClick={() => {
              answerTag(true);
            }}
          >
            {i18n.t('notifications:accept')}
          </Button>
        </Stack>)}
      {can.includes('answer_item') && (answered ?
        <Typography variant="body2" color="textSecondary" component="span">
          {i18n.t(`notifications:${answered}`)}
        </Typography> :
        <Stack direction="row" spacing={1} sx={{ maxWidth: 320 }}>
          <Button
            fullWidth
            variant="outlined"
            disabled={waiting}
            onClick={() => {
              answerItem(false);
            }}
          >
            {i18n.t('notifications:decline')}
          </Button>
          <Button
            fullWidth
            variant="contained"
            disabled={waiting}
            onClick={() => {
              answerItem(true);
            }}
          >
            {i18n.t('notifications:approve')}
          </Button>
        </Stack>)}
    </Box>
  );
};

NotificationActions.propTypes = {
  item: PropTypes.object.isRequired,
  viewer: PropTypes.object.isRequired,
  onActed: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  // The pairs under the words, or the single button at the row's end.
  at: PropTypes.oneOf(['under', 'end']),
};

const mapStateToProps = (state) => {
  return {
    viewer: state.session.viewer,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(NotificationActions);
