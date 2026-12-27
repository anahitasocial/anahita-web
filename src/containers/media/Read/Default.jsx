import React, { useContext, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { withStyles } from 'tss-react/mui';

import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import StepperIcon from '@mui/icons-material/ViewCarouselOutlined';
import PlayIcon from '@mui/icons-material/PlayArrow';
import PostActionsRow from '../../../components/PostActionsRow';
import MediumType from '../../../proptypes/Medium';
import ActorTitle from '../../../components/ActorTitle';
import ActorAvatar from '../../../components/ActorAvatar';
import CardHeaderOwner from '../../../components/MediumOwnerCardHeader';
import PinnedLabel from '../../../components/PinnedLabel';
import LinkPreviewCard from '../../../components/LinkPreviewCard';
import VideoPlayer from '../../../components/VideoPlayer';
import AudioPlayer from '../../../components/AudioPlayer';
import linkPreviews from '../../../utils/linkPreviews';
import EntityBody from '../../../components/NodeBody';
import TranslateLine from '../../../components/TranslateLine';
import usePostTranslation from '../../../components/usePostTranslation';
import Citations from '../../../components/Citations';
import CitedByTab, { useIsCited } from './CitedByTab';
import { RelatedPosts, hasRelated, useRelatedPosts } from '../../recommendations/Related';
import SignInPrompt from '../../../components/SignInPrompt';
import utils from '../../../utils';
import collectionKinds from '../../../utils/collectionKinds';
import WarningCover, { Blurred, PreviewCover } from '../../../components/WarningCover';
import styles from './styles';
import PageColumn from '../../../components/PageColumn';
import { useStickyColumn } from '../../../components/SideTabs';
import PeopleInPost from '../PeopleInPost';
import InPostDialog from '../../../routes/postDialogContext';
import WrittenBy from '../../../components/WrittenBy';
import SubheaderRow from '../../../components/SubheaderRow';
import Pictures from './Pictures';
import useMediumRead from './useMediumRead';
import CollectionLayout from '../../collections/Layout';
import useFeedView, { COLLECTIONS } from '../../feeds/useFeedView';
import FeedViewToggle from '../../../components/FeedViewToggle';
import PhotoViewToggle from '../../../components/PhotoViewToggle';
import PhotoSlideshow from '../../../components/PhotoSlideshow';
import useSlideshowParam from '../useSlideshowParam';
import usePhotoView, { CAROUSEL } from './usePhotoView';
import cameraDetails from '../../../utils/cameraDetails';
import photoFiles from '../../../utils/photoFiles';
import i18n from '../../../languages';
import useItemCount from '../../collections/useItemCount';
import useCollectionPosts from '../../collections/useCollectionPosts';
import WaitingRequests, { seesWaiting } from '../../collections/WaitingRequests';
import { NarrowButton, NarrowDialog } from '../../collections/Narrow';
import TimelineOrder, { canTurnOrder } from '../../collections/TimelineOrder';

const { getAuthor } = utils.node;

// A post on its own page: its pictures, who wrote it, its words, what it
// plays and its buttons, in a card; then its replies, and what it is tied
// to, beside them on a wide screen. What it shows of the post is worked out
// by useMediumRead.
const MediumReadDefault = ({
  classes,
  medium,
  access = null,
  actions = null,
  menu = null,
  locations = null,
  replies = null,
  items = null,
  context = null,
  quote = null,
  editing = false,
  form = null,
  stats = null,
  handleView = null,
  // An article's cover as its author may change it (containers/cover), in
  // place of the picture alone.
  cover = null,
  isLocated = false,
  publish = null,
  // A recorded timeline's recorder, above its actions (roadmap row 220).
  recorder = null,
}) => {
  // Opened over a list, it is the post and its replies alone, in one
  // column: its places and what cites it are on its own page.
  const inDialog = useContext(InPostDialog);
  const isWide = useMediaQuery((theme) => {
    return theme.breakpoints.up('md');
  }) && !inDialog;
  const isMobile = useMediaQuery((theme) => {
    return theme.breakpoints.down('sm');
  });
  // Whether anything goes beside it: its locations, or posts citing it.
  // Asked only where there is a side to put them in.
  // A collection asks on a mobile too, for its Cited by tab.
  const isCited = useIsCited(medium, (isWide && !items) || Boolean(items));
  // The posts related to it (roadmap row 215), on its own page; not for a
  // collection, whose posts are its own, nor in a dialog.
  const related = useRelatedPosts(medium, !items && !inDialog);
  const hasSide = isLocated || Boolean(isCited) || hasRelated(related);
  // Each keeps its place beside the other, however long the other is.
  const [postRef, postTop] = useStickyColumn(isWide, 64);
  const [talkRef, talkTop] = useStickyColumn(isWide, 64);

  // A collection's details beside its posts, or its posts alone.
  const collectionView = useFeedView(COLLECTIONS, {
    dated: Boolean(collectionKinds.of(medium)?.dated),
    inAddress: !inDialog,
  });
  const viewer = useSelector((state) => { return state.session.viewer; });
  const itemCount = useItemCount(items ? medium : null);

  const read = useMediumRead(medium, cover);
  const {
    elsewhere,
    content,
    warned,
    media,
    isLong,
  } = read;
  // Translate under its words (row 62), but for a video from elsewhere,
  // whose words lose a line.
  const translating = usePostTranslation(elsewhere ? null : medium);
  const { translation } = translating;
  const own = medium.language && medium.language !== 'und' ? medium.language : undefined;
  const lang = translation ? i18n.language : own;
  const title = (translation && translation.title) || medium.title;
  const words = (translation && translation.content) || content;
  const Top = read.coversPictures ? WarningCover : Blurred;
  const Playing = read.coversPlaying ? WarningCover : Blurred;
  const author = getAuthor(medium);
  const createdAt = moment.utc(medium.createdAt).local().format('LLL').toString();

  // The photo in view, and how it was taken, where its author shares it
  // (roadmap row 192): under it, and when beside when it was posted.
  const [inView, setInView] = useState(0);
  useEffect(() => {
    setInView(0);
  }, [medium.id]);
  const camera = photoFiles.cameraOf(medium, inView);
  const takenOn = cameraDetails.takenOf(camera);

  // How a collection's posts are laid out, on a wide screen.
  const showViews = Boolean(items) && collectionView.isWide && !inDialog;
  // A collection's posts, read here with their tags, for the Narrow button
  // on its card and its posts below to share (roadmap row 204), in both
  // views and on a mobile (the user, 2026-12-08).
  const collectionPosts = useCollectionPosts(medium, Boolean(items), !inDialog);
  const [narrowing, setNarrowing] = useState(false);
  // On a mobile, its Posts or its Replies (collections/Layout.jsx).
  const [collectionTab, setCollectionTab] = useState('posts');
  const narrowable = Boolean(items) && collectionPosts.narrowable;
  const narrowButton = narrowable ? (
    <NarrowButton
      count={collectionPosts.chosen.size}
      onClick={() => {
        setCollectionTab('posts');
        setNarrowing(true);
      }}
    />
  ) : null;
  // Its posts one after another in the light box, from the first that
  // stays (the user, 2026-12-08), as a card's picture or words open it: a
  // third way to see them, after the two views. Not on a mobile, where the
  // posts are read one under another already (the user, 2026-12-09).
  const firstShown = items && !isMobile && collectionPosts.shown.length > 0 ?
    collectionPosts.shown[0] :
    null;
  const stepButton = firstShown ? (
    <IconButton
      size="small"
      aria-label={i18n.t('media:stepper.open')}
      title={i18n.t('media:stepper.open')}
      onClick={() => { collectionPosts.setViewing(firstShown.id); }}
    >
      <StepperIcon fontSize="small" />
    </IconButton>
  ) : null;
  // Its audio and video, played one after the other in the light box
  // (roadmap row 245): a play button after the light box's, on a mobile
  // too (the user, 2026-12-24); a collection's, never a timeline's, which
  // has its own viewer.
  const playButton = items && !collectionKinds.of(medium)?.dated &&
    collectionPosts.playable.allIds.length > 0 ? (
      <IconButton
        size="small"
        aria-label={i18n.t('collections:playlist.play')}
        title={i18n.t('collections:playlist.play')}
        onClick={() => {
          setCollectionTab('posts');
          collectionPosts.play();
        }}
      >
        <PlayIcon fontSize="small" />
      </IconButton>
    ) : null;
  // Which posts, then how they are seen (the user, 2026-12-08): Narrow
  // first, a line, then the two views and the lightbox, the third way, at
  // the end.
  const ways = showViews || stepButton || playButton;
  // A timeline's order, for whoever may change it, first: which posts and
  // in what order, then how they are seen.
  const orderButton = items && !inDialog && canTurnOrder(viewer, medium) ?
    <TimelineOrder timeline={medium} /> :
    null;
  // What followers asked to put in it, for whoever may change it, before
  // everything else (decision 60): nothing shows while nothing waits.
  const waitingButton = items && !inDialog && seesWaiting(viewer, medium) ?
    <WaitingRequests collection={medium} /> :
    null;
  const switcher = narrowButton || ways || orderButton || waitingButton ? (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {waitingButton}
      {orderButton}
      {narrowButton}
      {narrowButton && ways &&
      <Divider orientation="vertical" flexItem sx={{ my: 1 }} />}
      {showViews &&
      <FeedViewToggle
        view={collectionView.view}
        onChoose={collectionView.chooseView}
        collection
        dated={Boolean(collectionKinds.of(medium)?.dated)}
      />}
      {stepButton}
      {playButton}
    </Box>
  ) : null;

  // A post of several photos, on its own page: how they are laid out, one
  // choice for every photo post, and a slide show of them (roadmap row 66;
  // the user, 2026-12-07). In the theatre over a list, the carousel.
  const photoView = usePhotoView(!inDialog);
  // In the address, `?slideshow=<photo>` (useSlideshowParam.js).
  const slideshow = useSlideshowParam();
  const hasPhotoViews = !inDialog &&
    utils.node.getNamespace(medium) === 'photos' &&
    photoFiles.hasSeveral(medium);
  const photoSwitcher = hasPhotoViews ? (
    <PhotoViewToggle
      view={photoView.view}
      onChoose={photoView.chooseView}
      onSlideshow={() => { slideshow.open(0); }}
    />
  ) : null;

  // Who wrote it.
  const header = (
    <CardHeader
      avatar={
        <ActorAvatar
          actor={author}
          linked={Boolean(author.id)}
        />
        }
      title={
        <ActorTitle
          actor={author}
          linked={Boolean(author.id)}
          withHandle
          isAuthor
        />
        }
      subheader={
        <SubheaderRow>
          <time dateTime={moment.utc(medium.createdAt).toISOString()}>
            {takenOn ? i18n.t('photos:camera.postedOn', { date: createdAt }) : createdAt}
          </time>
          {takenOn &&
          <span>{i18n.t('photos:camera.takenOn', { date: takenOn })}</span>}
          {/* A collection's size: the posts in it the viewer may see. */}
          {items && itemCount != null &&
          <span>{i18n.t(`${utils.node.getNamespace(medium)}:count`, { count: itemCount })}</span>}
          {access}
          <WrittenBy node={medium} />
        </SubheaderRow>
        }
      action={
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {menu}
        </Box>
      }
    />
  );

  const post = (
    <Card component="article">
      <PinnedLabel show={Boolean(medium.pinned)} />
      {context}
      {/* The profile it was posted on, when that is not its author's
            own: a group, or somebody else's profile. A reply says where
            it was said in its context, below. */}
      {!context && medium.owner && medium.owner.id !== author.id &&
      <CardHeaderOwner owner={medium.owner} author={medium.author} roomy />}
      {/* A photo post being edited shows its pictures in its form, each
          with what it shows: not twice. */}
      {!(editing && utils.node.getNamespace(medium) === 'photos' && photoFiles.countOf(medium) > 0) &&
      <Top state={warned}>
        <Pictures
          classes={classes}
          medium={medium}
          read={read}
          cover={cover}
          handleView={handleView}
          camera={camera}
          onIndexChange={setInView}
          view={hasPhotoViews ? photoView.view : CAROUSEL}
        />
      </Top>}
      {header}
      {editing && form}
      {!editing &&
      <>
        <Playing state={warned}>
          {medium.video && !elsewhere && <VideoPlayer video={medium.video} title={medium.title} />}
          {medium.audio && <AudioPlayer audio={medium.audio} post={medium} title={medium.title} />}
          {medium.video && <PeopleInPost medium={medium} />}
        </Playing>
        <WarningCover state={warned} off={media || warned.previewOnly}>
          {/* The card is the <article>; this is its text. One article,
            with an h1 and a byline, is what reading views (Safari's
            Reader, Firefox's) look for: an article within an article
            read as none. */}
          <CardContent>
            {title &&
            <Typography
              variant="h2"
              component="h1"
              dir="auto"
              lang={lang}
              className={classes.title}
            >
              {title}
            </Typography>}
            {words &&
            // A collection's card is as wide as the page; its description
            // stays at a length of line that is easy to read.
            <Box sx={items ? { maxWidth: '70ch' } : null}>
              <EntityBody
                contentFilter
            // Long writing is read at length, in larger type.
                size={isLong ? 'reading' : 'body1'}
                lang={lang}
            // Long writing shows what an address on a line of its own
            // is to: a post here as itself, a page by its card.
                embeds={isLong}
                cards={medium.linkPreviews || []}
              >
                {words}
              </EntityBody>
            </Box>}
            <TranslateLine state={translating} from={medium.language} />
            {isLong && medium.content &&
            <Citations text={medium.content} cards={medium.linkPreviews || []} />}
            {linkPreviews.isShown(medium.linkPreview) &&
            <PreviewCover state={warned} media={media}>
              <LinkPreviewCard preview={medium.linkPreview} />
            </PreviewCover>}
            {quote}
            <SignInPrompt show={Boolean(medium.truncated)} />
            {/* A collection's views, at the foot of its card, at the
                right, as a profile's are (the user, 2026-12-07). */}
            {/* A photo post's, there too. */}
            {(switcher || photoSwitcher) &&
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
              {switcher || photoSwitcher}
            </Box>}
          </CardContent>
        </WarningCover>
      </>}
      {!editing && recorder}
      {!editing && !publish && <PostActionsRow actions={actions} stats={stats} />}
      {!editing && publish}
      {hasPhotoViews && slideshow.isOpen &&
      <PhotoSlideshow
        medium={medium}
        start={slideshow.photo}
        onStep={slideshow.step}
        onClose={slideshow.close}
      />}
    </Card>
  );

  // What is said about the post, and what it is tied to: its places, and the
  // posts that cite or quote it. Each a card, one under another.
  const about = (
    <>
      {locations}
      <CitedByTab medium={medium} titled />
      <RelatedPosts answer={related} medium={medium} />
    </>
  );

  // A collection is laid out as a profile is: itself across the page, then
  // its posts, replies and the rest in tabs.
  if (items) {
    return (
      <CollectionLayout
        medium={medium}
        post={post}
        items={items}
        view={collectionView}
        posts={collectionPosts}
        narrowable={narrowable}
        tab={collectionTab}
        onTab={setCollectionTab}
        replies={replies}
        locations={locations}
        located={isLocated}
        cited={Boolean(isCited)}
      >
        {narrowable &&
        <NarrowDialog
          open={narrowing}
          onClose={() => { setNarrowing(false); }}
          tags={collectionPosts.tags}
          chosen={collectionPosts.chosen}
          onChange={collectionPosts.setChosen}
          shown={collectionPosts.shown.length}
          total={collectionPosts.items.length}
          posts={collectionPosts.shown}
        />}
      </CollectionLayout>
    );
  }

  // A post's page stands 16 below the app bar on a wider screen, every
  // corner of its cards round, where other pages meet the bar (App.jsx's
  // `data-apart`; the user, 2026-12-11). Not in a dialog.
  const apart = (page) => {
    return inDialog ? page : (
      <Box data-apart sx={{ pt: { xs: 0, sm: 2 } }}>
        {page}
      </Box>
    );
  };

  if (!isWide) {
    return apart(
      <PageColumn width={800}>
        <Stack spacing={2}>
          {post}
          {replies}
          {!inDialog && about}
        </Stack>
      </PageColumn>,
    );
  }

  // With nothing beside it, the post and its replies in the middle, a sixth
  // of the page on either side, 2:8:2 (the user, 2026-12-07): until
  // something is known to cite it, and for a post with no location.
  if (!hasSide) {
    return apart(
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 4fr) minmax(0, 1fr)',
          columnGap: 2,
        }}
      >
        <Stack spacing={2} sx={{ gridColumn: 2, minWidth: 0 }}>
          {post}
          {replies}
        </Stack>
      </Box>,
    );
  }

  // Two thirds for the post and its replies, read one after the other, and a
  // third for what it is tied to, 8:4.
  return apart(
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
        columnGap: 2,
        alignItems: 'start',
      }}
    >
      <Stack ref={postRef} spacing={2} sx={{ position: 'sticky', top: postTop, minWidth: 0 }}>
        {post}
        {replies}
      </Stack>
      <Stack ref={talkRef} spacing={2} sx={{ position: 'sticky', top: talkTop, minWidth: 0 }}>
        {about}
      </Stack>
    </Box>,
  );
};

MediumReadDefault.propTypes = {
  classes: PropTypes.object.isRequired,
  actions: PropTypes.node,
  menu: PropTypes.node,
  medium: MediumType.isRequired,
  access: PropTypes.node,
  locations: PropTypes.node,
  // The post a note quotes, under the note's own words.
  quote: PropTypes.node,
  // What a reply is a reply to, above a reply shown on its own.
  context: PropTypes.node,
  // The thread of replies under the post.
  replies: PropTypes.node,
  // A collection's posts, between it and its replies.
  items: PropTypes.element,
  form: PropTypes.node,
  stats: PropTypes.node,
  editing: PropTypes.bool,
  handleView: PropTypes.func,
  cover: PropTypes.node,
  // Whether it is tied to a location, whose card is beside it.
  isLocated: PropTypes.bool,
  // A draft collection's Publish, in place of a post's actions.
  publish: PropTypes.node,
  recorder: PropTypes.node,
};

export default withStyles(MediumReadDefault, styles);
