import React, { useContext, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import { withStyles } from 'tss-react/mui';

import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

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
import Citations from '../../../components/Citations';
import CitedByTab from './CitedByTab';
import SignInPrompt from '../../../components/SignInPrompt';
import utils from '../../../utils';
import WarningCover, { Blurred } from '../../../components/WarningCover';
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
import useFeedView, { COLLECTIONS, COLUMNS, GRID } from '../../feeds/useFeedView';
import FeedViewToggle from '../../../components/FeedViewToggle';
import cameraDetails from '../../../utils/cameraDetails';
import photoFiles from '../../../utils/photoFiles';
import i18n from '../../../languages';
import useItemCount from '../../collections/useItemCount';
import { canPlay, playAlbum } from '../../collections/playAlbum';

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
  adder = null,
  context = null,
  quote = null,
  editing = false,
  form = null,
  stats = null,
  handleView = null,
  // An article's cover as its author may change it (containers/cover), in
  // place of the picture alone.
  cover = null,
}) => {
  // Opened over a list, it is the post and its replies alone, in one
  // column: its places and what cites it are on its own page.
  const inDialog = useContext(InPostDialog);
  const isWide = useMediaQuery((theme) => {
    return theme.breakpoints.up('md');
  }) && !inDialog;
  // Each keeps its place beside the other, however long the other is.
  const [postRef, postTop] = useStickyColumn(isWide, 64);
  const [talkRef, talkTop] = useStickyColumn(isWide, 64);

  // A collection's details beside its posts, or its posts alone.
  const collectionView = useFeedView(COLLECTIONS);
  const itemCount = useItemCount(items ? medium : null);

  const read = useMediumRead(medium, cover);
  const {
    elsewhere,
    content,
    warned,
    media,
    isLong,
  } = read;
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

  // How a collection's posts are laid out, and an album's slide show.
  const isAlbum = utils.node.getNamespace(medium) === 'albums';
  const showViews = Boolean(items) && collectionView.isWide && !inDialog;
  const showSlides = Boolean(items) && isAlbum && canPlay(itemCount) && !inDialog;
  const switcher = (showViews || showSlides) ? (
    <FeedViewToggle
      // One choice is kept for every collection; Grid, an album's alone,
      // is Masonry on a collection of posts.
      view={!isAlbum && collectionView.view === GRID ? COLUMNS : collectionView.view}
      onChoose={collectionView.chooseView}
      views={showViews}
      collection
      grid={isAlbum}
      onSlideshow={showSlides ? () => { playAlbum(medium.id); } : null}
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
          {/* A collection's size: the posts in it the viewer may see, or
              an album's photos. */}
          {items && itemCount != null &&
          <span>{i18n.t(`${utils.node.getNamespace(medium)}:count`, { count: itemCount })}</span>}
          {access}
          <WrittenBy node={medium} />
        </SubheaderRow>
        }
      action={
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {adder}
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
      <Top state={warned}>
        <Pictures
          classes={classes}
          medium={medium}
          read={read}
          cover={cover}
          handleView={handleView}
          camera={camera}
          onIndexChange={setInView}
        />
      </Top>
      {header}
      {editing && form}
      {!editing &&
      <>
        <Playing state={warned}>
          {medium.video && !elsewhere && <VideoPlayer video={medium.video} title={medium.title} />}
          {medium.audio && <AudioPlayer audio={medium.audio} post={medium} title={medium.title} />}
          {medium.video && <PeopleInPost medium={medium} />}
        </Playing>
        <WarningCover state={warned} off={media}>
          {/* The card is the <article>; this is its text. One article,
            with an h1 and a byline, is what reading views (Safari's
            Reader, Firefox's) look for: an article within an article
            read as none. */}
          <CardContent>
            {medium.title &&
            <Typography
              variant="h2"
              component="h1"
              dir="auto"
              lang={medium.language && medium.language !== 'und' ? medium.language : undefined}
              className={classes.title}
            >
              {medium.title}
            </Typography>}
            {content &&
            // A collection's card is as wide as the page; its description
            // stays at a length of line that is easy to read.
            <Box sx={items ? { maxWidth: '70ch' } : null}>
              <EntityBody
                contentFilter
            // Long writing is read at length, in larger type.
                size={isLong ? 'reading' : 'body1'}
                lang={medium.language}
            // Long writing shows what an address on a line of its own
            // is to: a post here as itself, a page by its card.
                embeds={isLong}
                cards={medium.linkPreviews || []}
              >
                {content}
              </EntityBody>
            </Box>}
            {isLong && medium.content &&
            <Citations text={medium.content} cards={medium.linkPreviews || []} />}
            {linkPreviews.isShown(medium.linkPreview) &&
            <Blurred state={warned} off={!media}>
              <LinkPreviewCard preview={medium.linkPreview} />
            </Blurred>}
            {quote}
            <SignInPrompt show={Boolean(medium.truncated)} />
            {/* A collection's views, at the foot of its card, at the
                right, as a profile's are; an album's with its slide show
                (the user, 2026-12-07). */}
            {switcher &&
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
              {switcher}
            </Box>}
          </CardContent>
        </WarningCover>
      </>}
      {!editing && <PostActionsRow actions={actions} stats={stats} />}
    </Card>
  );

  // What is said about the post, and what it is tied to: its places, and the
  // posts that cite or quote it. Each a card, one under another.
  const about = (
    <>
      {locations}
      <CitedByTab medium={medium} titled />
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
        replies={replies}
        locations={locations}
      />
    );
  }

  if (!isWide) {
    return (
      <PageColumn width={800}>
        <Stack spacing={2}>
          {post}
          {replies}
          {!inDialog && about}
        </Stack>
      </PageColumn>
    );
  }

  // Two thirds for the post and its replies, read one after the other, and a
  // third for what it is tied to.
  return (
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
    </Box>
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
  // What adds to it, beside its menu: an album's Add photos.
  adder: PropTypes.node,
  form: PropTypes.node,
  stats: PropTypes.node,
  editing: PropTypes.bool,
  handleView: PropTypes.func,
  cover: PropTypes.node,
};

export default withStyles(MediumReadDefault, styles);
