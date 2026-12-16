import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import moment from 'moment';

import PersonType from '../../../proptypes/Person';
import MediumType from '../../../proptypes/Medium';

import Default from './Default';
import HeaderMeta from '../../../components/HeaderMeta';
import Likes from '../../likes';
import LocationsGadget from '../../locations/Gadget';
import RepliesThread from '../../replies/Thread';
import ReplyContext from '../../replies/ReplyContext';
import ReplyParent from '../../replies/ReplyParent';
import postCounts from '../../../components/PostCounts';
import QuoteDetach from '../../controls/QuoteDetach';
import Cover from '../../cover';
import FromElsewhere from '../../federation/FromElsewhere';
import { ARTICLE_COVER_RATIO } from '../../../constants/cover';
import { DownloadAction } from '../../controls/medium/Download';
import ControlRepost from '../../controls/Repost';
import { ShareAction, ofNode } from '../../controls/Share';
import MediumMenu from '../MediaMenu';
import MediumForm from '../EditForm';

import actions from '../../../actions';
import i18n from '../../../languages';
import utils from '../../../utils';
import collectionKinds from '../../../utils/collectionKinds';
import kinds from '../../../utils/postKinds';
import CollectionItems from '../../collections/Items';
import PublishDraft, { DraftChip } from '../../collections/PublishDraft';
import Recorder, { useRecording } from '../../collections/Recorder';
import { RecordOnDialog } from '../../collections/AddCollection';
import { useRecordingLimits } from '../../collections/useGenerate';
import useLocations from '../../locations/useLocations';

const { getPortraitURL, getCoverURL } = utils.node;

const MediaReadView = ({
  medium,
  current,
  namespace,
  viewer,
  isAuthenticated,
  isEditing,
  isFetching,
  fields,
  Like,
  Access,
  canEdit,
  handleView,
  linkPreview = null,
  handleEdit,
  handleCancel,
  handleOnChange,
  handleOnSubmit,
}) => {
  const portrait = getPortraitURL(medium, 'large');
  const cover = getCoverURL(medium, 'large');
  // Its locations, read once: for their card, and for the page to know
  // whether it has anything beside the post.
  const located = useLocations(medium);

  // A reply opened on its own page. It is shown as the post, with what it
  // answers above it and what was said under it below. The thread it is in
  // is the root's; a reply the viewer was not sent the root of has none to
  // show.
  const isReply = Boolean(medium.rootId);
  const replyThread = isReply && medium.root ? (
    <RepliesThread
      root={medium.root}
      under={medium}
      key={`replies-${medium.id}`}
    />
  ) : null;

  const kind = kinds.byNamespace(namespace);
  // A timeline's recording, for whoever may change it (roadmap row 220):
  // its recorder, and Record in its menu, where the server records.
  const recordable = canEdit && namespace === 'timelines' && !utils.federation.isRemote(medium);
  const [recording, setRecording] = useRecording(medium.id, recordable);
  const limits = useRecordingLimits(namespace, recordable);
  const records = recordable && Boolean(limits && limits.every.length > 0);
  const [recordingOn, setRecordingOn] = useState(false);
  const dispatch = useDispatch();
  const isDraft = collectionKinds.isKind(namespace) && Boolean(medium.draft);

  const mediumProps = {
    medium,
    handleView: portrait ? handleView : null,
    access: (
      <>
        {/* A draft collection, said so (roadmap row 66, decision 50). */}
        {isDraft && <DraftChip medium={medium} />}
        {canEdit && medium.access && <Access medium={medium} />}
      </>
    ),
    publish: isDraft && canEdit ? <PublishDraft medium={medium} /> : null,
    // A recorded timeline's recorder, for whoever may change it (roadmap
    // row 220).
    recorder: recordable ? (
      <>
        <Recorder medium={medium} recording={recording} setRecording={setRecording} />
        {recordingOn &&
          <RecordOnDialog
            ns={namespace}
            timeline={medium}
            recording={recording}
            onClose={() => { setRecordingOn(false); }}
            onDone={(done) => {
              setRecording({ ...recording, ...done });
              // What it gathered at once is on the page.
              dispatch(actions[namespace].read(medium.id));
            }}
          />}
      </>
    ) : null,
    editing: isEditing,
    // An article's and a collection's cover, chosen by its author.
    cover: kind.withCover ? (
      <Cover
        node={medium}
        canEdit={canEdit}
        // A collection's is a band across its page, as a profile's is: no
        // ratio of its own.
        ratio={collectionKinds.isKind(namespace) ? null : ARTICLE_COVER_RATIO}
        // With none, the same place to put one as a profile has, a band
        // with its icon, not a thin line.
        band
        viewable
      />
    ) : null,
    form: (
      <MediumForm
        medium={current}
        fields={fields}
        handleOnChange={handleOnChange}
        handleOnSubmit={handleOnSubmit}
        handleCancel={handleCancel}
        isFetching={isFetching}
        linkPreview={linkPreview ? linkPreview.preview : null}
        onLinkPreviewRemove={linkPreview ? linkPreview.remove : null}
        onBodyPaste={linkPreview ? linkPreview.onPaste : null}
        // A photo or video post needs neither a title nor words.
        bodyOptional={Boolean(kind.wordsOptional || kind.bodyOptional)}
        nameOptional={Boolean(kind.wordsOptional)}
        // Long writing in the editor it was written in.
        richText={Boolean(kind.richText)}
        withMedia={Boolean(kind.withMedia)}
        orderable={isDraft && Boolean(collectionKinds.byNamespace(namespace)?.dated)}
      />
    ),
    menu: isAuthenticated && (
      <MediumMenu
        medium={medium}
        viewer={viewer}
        handleEdit={handleEdit}
        record={records ? {
          label: i18n.t(recording ? 'timelines:recorder.change' : 'timelines:recorder.record'),
          open: () => { setRecordingOn(true); },
        } : null}
      />
    ),
    actions: [
      // For somebody not signed in, what the buttons count, shown and not
      // offered: the replies are below.
      ...(isAuthenticated ? [] : postCounts(medium, { replies: false })),
      isAuthenticated && <Like node={medium} key={`medium-like-${medium.id}`} />,
      // Repost or quote. Not a reply: it is not passed on without its thread.
      isAuthenticated && !isReply && (
        <ControlRepost parent={medium} key={`medium-repost-${medium.id}`} />
      ),
      // Download is in the menu of whoever is signed in; a visitor, who has
      // no menu, has it here.
      !isAuthenticated && <DownloadAction node={medium} key={`medium-download-${medium.id}`} />,
      // Share is last, after whatever else there is.
      isAuthenticated && (
        <ShareAction what={ofNode(medium)} key={`medium-share-${medium.id}`} />
      ),
      // Somebody from another server, not signed in: answered, liked or
      // reposted from their own (roadmap row 134), when it went out.
      !isAuthenticated && !isReply && (
        <FromElsewhere node={medium} profile={medium.owner} kind="post" key={`medium-elsewhere-${medium.id}`} />
      ),
    ],
    stats: (
      <Likes node={medium} />
    ),
    // Every kind of post is answered with replies: notes, threaded, each
    // liked and removed like any post. What used to be comments are replies
    // now, made directly to the post. Keyed by the post, so a thread is not
    // carried from one post to the next.
    replies: medium.id && !isReply ? (
      <RepliesThread root={medium} key={`replies-${medium.id}`} />
    ) : replyThread,
    // The post this note quotes, with a way out of it for that post's
    // author.
    quote: medium.quote ? <QuoteDetach note={medium} viewer={viewer} /> : null,
    // Above a reply shown on its own: what it is a reply to.
    context: isReply && medium.root ? (
      <ReplyContext answered={medium.root} owner={medium.root.owner}>
        {medium.parentId !== medium.rootId &&
          <ReplyParent id={medium.parentId} />}
      </ReplyContext>
    ) : null,
    // A collection's posts, of any kind, in its order, under it (roadmap
    // row 66).
    items: collectionKinds.isKind(namespace) ? <CollectionItems collection={medium} /> : null,
    locations: (
      <LocationsGadget
        node={medium}
        viewer={viewer}
        locations={located}
      />
    ),
    isLocated: Boolean(located && located.length > 0),
  };

  // Long writing is an article to whatever reads the page's head.
  const isLong = kinds.isLong(medium);

  return (
    <>
      <HeaderMeta
        title={medium.title || medium.content}
        description={medium.content}
        image={portrait || cover}
        {...(isLong ? {
          type: 'article',
          author: utils.node.getActorName(utils.node.getAuthor(medium)),
          publishedTime: moment.utc(medium.createdAt).toISOString(),
        } : {})}
      />
      <Default {...mediumProps} />
    </>
  );
};

MediaReadView.propTypes = {
  // A note's card while it is edited, from useLinkPreview.
  linkPreview: PropTypes.object,
  medium: MediumType.isRequired,
  current: PropTypes.object.isRequired,
  namespace: PropTypes.string.isRequired,
  viewer: PersonType.isRequired,
  isAuthenticated: PropTypes.bool.isRequired,
  isEditing: PropTypes.bool.isRequired,
  isFetching: PropTypes.bool.isRequired,
  fields: PropTypes.object.isRequired,
  Like: PropTypes.elementType.isRequired,
  Access: PropTypes.elementType.isRequired,
  canEdit: PropTypes.bool.isRequired,
  handleView: PropTypes.func.isRequired,
  handleEdit: PropTypes.func.isRequired,
  handleCancel: PropTypes.func.isRequired,
  handleOnChange: PropTypes.func.isRequired,
  handleOnSubmit: PropTypes.func.isRequired,
};

export default MediaReadView;
