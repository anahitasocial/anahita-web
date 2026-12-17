import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

import Box from '@mui/material/Box';

import actions from '../../../actions';

import MediumStepper from '../Stepper';
import MediaList from './List';
import useBrowse from '../../browse/useBrowse';
import collectionKinds from '../../../utils/collectionKinds';
import usePins from '../../collections/usePins';
import AddCollection, { mayMake } from '../../collections/AddCollection';
import useDrafts from '../../collections/useDrafts';
import { RunningRecordings } from '../../collections/RunningRecordings';
import useLightboxParam from '../useLightboxParam';

// A profile's notes, photos, articles or topics, by `namespace`: the list
// through useBrowse, drawn by MediaList, and a post opened over it in the
// stepper.
//
// No alert on an error: the list stays as it was, and does not call itself
// empty (`isEmpty` below).
const MediaBrowse = ({
  namespace, queryFilters, tab = '', owner = null,
}) => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const error = useSelector((state) => { return state[namespace].error || ''; });

  const list = useMemo(() => {
    return {
      browse: (params) => { return actions[namespace].browse(params, namespace); },
      reset: () => { return actions[namespace].reset(namespace); },
      select: (state) => {
        const {
          total, isFetching, skipped, shortPage,
        } = state[namespace];
        return {
          items: state[namespace][namespace], total, isFetching, skipped, shortPage,
        };
      },
    };
  }, [namespace]);

  // The filters by what they say, not by the object, which the page makes
  // anew each time it draws.
  const queryKey = JSON.stringify(queryFilters);
  const {
    items, hasMore, answered, next,
  } = useBrowse({
    ...list,
    params: queryFilters,
    queryKey,
  });

  // A profile's pinned collections come first in its Collections tab, in
  // its order, and are left out of the rest (roadmap row 66).
  // A profile's pinned collections of this tab's kind, first in it.
  const pinsHere = collectionKinds.isKind(namespace);
  const pinned = usePins(namespace, queryFilters.oid, pinsHere);
  // The viewer's own drafts, first, for them alone.
  const kind = collectionKinds.byNamespace(namespace);
  const makes = Boolean(pinsHere && owner && mayMake(viewer, owner, kind.name));
  const drafts = useDrafts(namespace, queryFilters.oid, makes);
  // Which of a profile's timelines record now, asked once for a page, for
  // those its viewer may change (roadmap row 220).
  const recorded = Boolean(kind && kind.dated && viewer && viewer.id);
  const listed = recorded ?
    [...drafts, ...((pinsHere && pinned) || [])].map((node) => { return node.id; })
      .concat(items.allIds) :
    [];

  // The post open in the lightbox, in the address (`?lightbox=<id>`), once
  // it is among those read.
  const lightbox = useLightboxParam();
  const currentId = lightbox.id && items.byId[lightbox.id] ? lightbox.id : null;

  const Stepper = useMemo(() => {
    return MediumStepper(namespace);
  }, [namespace]);

  const empty = answered && !error && !hasMore && items.allIds.length === 0 && drafts.length === 0;

  const handleView = (mediumId, at) => {
    lightbox.open(mediumId, typeof at === 'number' ? at : 0);
  };

  return (
    <>
      {currentId && (
        <Stepper
          mediumId={currentId}
          startFile={lightbox.photo}
          open
          handleClose={lightbox.close}
          onStep={(postId, at) => { lightbox.open(postId, at); }}
        />
      )}
      {/* Add collection, or Add timeline (roadmap row 66), the + of a
          card at the head of the list. */}
      {makes &&
        <Box sx={{ mb: 2 }}>
          <AddCollection ns={namespace} owner={owner} viewer={viewer} />
        </Box>}
      <RunningRecordings ids={listed} on={recorded}>
        <MediaList
          items={items}
          pinned={pinsHere ? pinned : []}
          drafts={drafts}
          namespace={namespace}
          tab={tab}
          viewer={viewer}
          hasMore={hasMore}
          fetchList={next}
          handleView={handleView}
          isEmpty={empty}
        />
      </RunningRecordings>
    </>
  );
};

MediaBrowse.propTypes = {
  namespace: PropTypes.string.isRequired,
  // oid is the profile whose posts are listed. It is required: the server
  // has no list of every post of a type.
  queryFilters: PropTypes.shape({
    oid: PropTypes.number.isRequired,
    // `audio`: a profile's audio posts, from its videos' address.
    type: PropTypes.string,
  }).isRequired,
  // The profile's tab it is listed in, where it is not the namespace's:
  // `audio`, in `videos`.
  tab: PropTypes.string,
  // The profile itself, where it is read: for whether the viewer may make
  // a collection there.
  owner: PropTypes.object,
};

// One component for each namespace, made once: callers ask for it while
// drawing, and a new component each time would empty and read the list again
// on every unrelated redraw of the page.
const byNamespace = {};

export default (namespace) => {
  if (!byNamespace[namespace]) {
    const ForNamespace = (props) => {
      return <MediaBrowse {...props} namespace={namespace} />;
    };
    byNamespace[namespace] = ForNamespace;
  }

  return byNamespace[namespace];
};
