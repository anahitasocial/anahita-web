import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { withStyles } from 'tss-react/mui';
import { useNavigate } from 'react-router-dom';
import ButtonBase from '@mui/material/ButtonBase';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardMedia from '@mui/material/CardMedia';
import Box from '@mui/material/Box';
import PlayCircleIcon from '@mui/icons-material/PlayCircleOutlined';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';

import PostActionsRow from './PostActionsRow';
import PostTitle from './PostTitle';
import MediumType from '../proptypes/Medium';
import ActorTitle from './ActorTitle';
import ActorAvatar from './ActorAvatar';
import PostedOn, { isElsewhere } from './PostedOn';
import PhotoSlides from './PhotoSlides';
import VideoElsewhere from './VideoElsewhere';
import videoElsewhere from '../utils/videoElsewhere';
import PinnedLabel from './PinnedLabel';
import QuoteEmbed from './QuoteEmbed';
import LinkPreviewCard from './LinkPreviewCard';
import VideoPlayer from './VideoPlayer';
import AudioPlayer from './AudioPlayer';
import videos from '../utils/videos';
import i18n from '../languages';
import linkPreviews from '../utils/linkPreviews';
import Progress from './Progress';
import LongSummary, { isLong, SummaryPicture } from './LongSummary';
import ReadMore from './ReadMore';
import SignInPrompt from './SignInPrompt';
import utils from '../utils';
import photoFiles from '../utils/photoFiles';
import openOnClick from '../utils/openOnClick';
import AltBadge from './AltBadge';
import RemovedPictures from './RemovedPictures';
import WarningCover, {
  Blurred, HiddenLine, PreviewCover, useWarning,
} from './WarningCover';
import warnings from '../utils/warnings';
import WrittenBy, { AddedBy } from './WrittenBy';
import SubheaderRow from './SubheaderRow';
import PostDate from './PostDate';
import TranslateLine from './TranslateLine';
import usePostTranslation from './usePostTranslation';

const {
  getAuthor,
  getURL,
  getPortraitURL,
  getCoverURL,
  getCoverPosition,
} = utils.node;

const styles = () => {
  return {
    // An article's cover, in the shape link cards show it (constants/cover).
    cover: {
      aspectRatio: '1.91 / 1',
    },
    content: {},
  };
};

const MediumCard = ({
  classes,
  medium,
  stats = null,
  actions = null,
  access = null,
  footer = null,
  menu = null,
  handleView = null,
  opensInView = false,
  pinned = false,
  cardProps = {
    component: 'section',
  },
}) => {
  const navigate = useNavigate();
  // Where its title and words lead: its page, or, in a list read one post
  // after another (a collection), the light box, as its picture does.
  const inView = opensInView && handleView ? () => { handleView(medium.id); } : null;
  const portrait = getPortraitURL(medium);
  // An audio post's cover is in its player, not across the top (row 184).
  const cover = medium.audio ? '' : getCoverURL(medium);
  const url = getURL(medium);
  const author = getAuthor(medium);

  // A post with several images is drawn as slides, which load their own.
  const hasSlides = photoFiles.hasSeveral(medium);
  // A video from elsewhere shows as its poster, leading to it, and its
  // words without the line that did.
  const elsewhere = videoElsewhere.of(medium);
  const content = elsewhere ? elsewhere.content : medium.content;

  const [isPortraitLoaded, setIsPortraitLoaded] = useState(!portrait);
  // Its content warning (row 122): over its pictures, its words shown; over
  // all of it, an article's cover too, when it has none. One View opens all.
  const warned = useWarning(medium);
  const media = warnings.hasMedia(medium);

  // Translate under its words (row 62), for a post read here whole: not
  // long writing, whose card shows its summary and its page Translate, nor
  // a video from elsewhere, whose words lose a line.
  const translating = usePostTranslation(elsewhere || isLong(medium) ? null : medium);
  const { translation } = translating;
  const lang = translation ? i18n.language : medium.language;
  const title = (translation && translation.title) || medium.title;
  const words = (translation && translation.content) || content;

  useEffect(() => {
    if (portrait) {
      // eslint-disable-next-line no-undef
      const image = new Image();

      image.src = portrait;

      image.onload = () => {
        setIsPortraitLoaded(true);
      };
    }
  }, [portrait]);

  // Of a kind the reader chose to hide: one line where it would be.
  if (warned.collapsed) {
    return (
      <Card {...cardProps}>
        <HiddenLine state={warned} />
      </Card>
    );
  }

  return (
    <Card {...cardProps}>
      <PinnedLabel show={Boolean(medium.pinned) || pinned} />
      <Blurred state={warned}>
        {cover &&
          <Link href={url}>
            <CardMedia
              className={classes.cover}
              image={cover}
              title={medium.title}
              src="picture"
              // Cut around where its subject is (roadmap row 136).
              style={{ backgroundPosition: getCoverPosition(medium) }}
            />
          </Link>}
        {!cover && isLong(medium) && <SummaryPicture node={medium} url={url} />}
      </Blurred>
      <CardHeader
        avatar={
          <ActorAvatar
            actor={author}
            linked={Boolean(author.id)}
          />
        }
        title={
          // Where it was made, in place of the handle, which would not fit
          // beside it on a mobile.
          isElsewhere(medium.owner, author) ? (
            <Box
              component="span"
              sx={{
                display: 'flex', alignItems: 'baseline', columnGap: 1, flexWrap: 'wrap', minWidth: 0,
              }}
            >
              <ActorTitle actor={author} linked={Boolean(author.id)} />
              <PostedOn owner={medium.owner} author={author} fontSize={16} />
            </Box>
          ) : (
            <ActorTitle
              actor={author}
              linked={Boolean(author.id)}
              withHandle
            />
          )
        }
        subheader={
          <SubheaderRow>
            <PostDate to={url} date={medium.createdAt} />
            {access}
            <WrittenBy node={medium} />
            <AddedBy node={medium} />
          </SubheaderRow>
        }
        action={menu}
      />
      <WarningCover state={warned} off={!media}>
        {medium.mediaRemoved && photoFiles.countOf(medium) === 0 &&
        <RemovedPictures medium={medium} />}
        {hasSlides &&
        <PhotoSlides
          medium={medium}
          onOpen={(at) => {
            if (handleView) {
              return handleView(medium.id, at);
            }
            return navigate(url);
          }}
        />}
        {elsewhere &&
        <VideoElsewhere
          node={medium}
          elsewhere={elsewhere}
          poster={photoFiles.hasSeveral(medium) ? '' : (portrait || '')}
          alt={photoFiles.altOf(medium)}
          description={photoFiles.descriptionOf(medium)}
          title={medium.title || ''}
        />}
        {!hasSlides && portrait && isPortraitLoaded && !elsewhere &&
        <Box sx={{ position: 'relative' }}>
          <ButtonBase
            style={{
              width: '100%',
              display: 'inline',
            }}
            // Named by its alt text, or with none, by the post's title or
            // "View" (roadmap row 148): a photo with no words is otherwise
            // a button with no name.
            aria-label={photoFiles.altOf(medium) ? undefined : (medium.title || i18n.t('actions:view'))}
            // In a list that steps through its photos (a profile's Photos
            // tab), one photo opens there too, as a post with several does;
            // anywhere else it opens its post, as its title does.
            onClick={() => {
              if (handleView) {
                return handleView(medium.id);
              }
              return navigate(url);
            }}
          >
            <CardMedia
              component="img"
              title={medium.title}
              alt={photoFiles.altOf(medium)}
              image={portrait}
            />
          </ButtonBase>
          <AltBadge text={photoFiles.descriptionOf(medium)} />
        </Box>}
        {!hasSlides && !isPortraitLoaded &&
        <CardContent>
          <Progress />
        </CardContent>}
        {/* In a list that steps through its posts (a profile's Videos tab), a
          video is its poster, opened in the stepper to play; elsewhere it
          plays where it is. */}
        {medium.video && handleView && !elsewhere &&
        <ButtonBase
          onClick={() => {
            return handleView(medium.id);
          }}
          aria-label={i18n.t('media:stepper.open')}
          sx={{
            display: 'block', width: '100%', position: 'relative', bgcolor: '#000',
          }}
        >
          {medium.video.poster &&
            <CardMedia
              component="img"
              image={videos.urlOf(medium.video.poster)}
              alt={medium.title || ''}
            />}
          <PlayCircleIcon
            sx={{
              position: 'absolute', inset: 0, m: 'auto', fontSize: 64, color: '#fff', opacity: 0.9,
            }}
          />
        </ButtonBase>}
        {medium.video && !handleView && !elsewhere &&
        <VideoPlayer video={medium.video} title={medium.title} />}
        {/* A sound plays where it is, in a list too: it is small. */}
        {medium.audio && <AudioPlayer audio={medium.audio} post={medium} title={medium.title} />}
      </WarningCover>
      <WarningCover state={warned} off={media || warned.previewOnly}>
        {/* The title and the text open the post when clicked, unless text
          is being selected or a link in it was clicked. */}
        <CardContent
          component="article"
          className={classes.content}
          {...openOnClick.handlersFor(url, inView || navigate)}
        >
          {title &&
          <PostTitle href={url} lang={lang} onOpen={inView}>
            {title}
          </PostTitle>}
          {medium.content && isLong(medium) && <LongSummary node={medium} url={url} />}
          {words && !isLong(medium) &&
          <ReadMore contentFilter lang={lang} to={url}>
            {words}
          </ReadMore>}
          <TranslateLine state={translating} from={medium.language} />
          {linkPreviews.isShown(medium.linkPreview) &&
          <PreviewCover state={warned} media={media}>
            <LinkPreviewCard preview={medium.linkPreview} />
          </PreviewCover>}
          <QuoteEmbed quote={medium.quote} />
          <SignInPrompt show={Boolean(medium.truncated)} />
        </CardContent>
      </WarningCover>
      {footer}
      <PostActionsRow actions={actions} stats={stats} />
    </Card>
  );
};

MediumCard.propTypes = {
  classes: PropTypes.object.isRequired,
  stats: PropTypes.node,
  actions: PropTypes.node,
  access: PropTypes.node,
  // Under its words, above its actions: a recorded timeline's clock.
  footer: PropTypes.node,
  menu: PropTypes.node,
  medium: MediumType.isRequired,
  handleView: PropTypes.func,
  // Its title and words open it with handleView too, not only its picture.
  opensInView: PropTypes.bool,
  // Pinned where it is listed, as a collection in its profile's
  // Collections tab, apart from the profile's one pinned post.
  pinned: PropTypes.bool,
  cardProps: PropTypes.objectOf(PropTypes.any),
};

export default withStyles(MediumCard, styles);
