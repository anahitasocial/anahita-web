import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import useMediaQuery from '@mui/material/useMediaQuery';

import actions from '../../../actions';
import useRulesFirst from '../../rules/useRulesFirst';
import useKeyboardRoom from './useKeyboardRoom';
import useOnFediverse, { useOnBluesky } from './useOnFediverse';
import usePostChoices from './usePostChoices';
import usePostLocations from './usePostLocations';

// What the short box (useShortComposer) and the extended composer
// (useLongComposer) have alike: who is writing and where, the post's
// choices and locations, the rules agreed to first, where the post will
// go, and how they say how it went.
//
//   actor        the profile it is posted on
//   open         whether the composer is open
//   withBluesky  whether to ask if the viewer is on Bluesky: only the short
//                box says what Bluesky will show of a post
//
// The locations offered are read again each time it opens: the other
// composer may have changed them (usePostLocations).
const useComposer = ({ actor, open, withBluesky = false }) => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const nodeInfo = useSelector((state) => { return state.app.nodeInfo; });
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });

  // Above the keyboard on a mobile, however much it leaves.
  const room = useKeyboardRoom(mobile && open);
  const choices = usePostChoices(actor, viewer);
  const postLocations = usePostLocations(actor.id);
  // Posting on a group or an event whose rules changed since the writer
  // agreed: agreed to again first (roadmap row 102, part 5c).
  const rules = useRulesFirst(actor, 'post');

  // A post open to everybody on the writer's own profile goes to their
  // followers on other servers, with its locations; said before posting
  // when it will not. And to Bluesky, where the writer has connected their
  // account there. Without a viewer, Bluesky is not asked.
  const onFediverse = useOnFediverse(viewer);
  const own = actor.id === viewer.id;
  // A channel's notes go to Bluesky as its own account, which the viewer,
  // who looks after it, may have connected (anahita-services'
  // docs/channels.md): asked of the channel, not of the viewer.
  const isChannel = !own && typeof actor.type === 'string' && actor.type.includes('.channel.');
  const onBluesky = useOnBluesky(
    withBluesky && (own || isChannel) ? viewer : null,
    open,
    isChannel ? actor.id : 0,
  );
  const isPublic = choices.access === 'public';

  useEffect(() => {
    if (open) {
      postLocations.reload();
    }
  }, [open]);

  return {
    actor,
    dispatch,
    viewer,
    // Who it is shown as written by: on a channel the channel, whose post it
    // is (anahita-services' docs/channels.md, Who wrote it); elsewhere the
    // viewer, a group's posts and a person's wall included.
    writer: isChannel ? actor : viewer,
    nodeInfo,
    mobile,
    room,
    choices,
    postLocations,
    rules,
    goesOut: onFediverse && own && isPublic,
    staysHere: onFediverse && own && !isPublic,
    goesToBluesky: onBluesky && (own || isChannel) && isPublic,
    // Connected to Bluesky, whatever the audience: a note is kept to
    // Bluesky's length from the first word, so that a choice made after
    // writing never sends it there too long.
    onBluesky: onBluesky && (own || isChannel),
    alertSuccess: (message) => {
      dispatch(actions.app.alert.success(message));
    },
    alertError: (message) => {
      dispatch(actions.app.alert.error(message));
    },
    // The locations, as they are sent with a post to be tied as it is made,
    // so that it goes to other servers with them.
    locationIds: () => {
      return postLocations.locations.length > 0 ? { location_ids: postLocations.ids() } : {};
    },
    // After posting: the choices asked again of the next post, the
    // locations let go.
    posted: () => {
      choices.posted();
      postLocations.clear();
    },
  };
};

export default useComposer;
