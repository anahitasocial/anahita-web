import React, { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';

import PostActionsRow from '../../../../components/PostActionsRow';
import MediumType from '../../../../proptypes/Medium';
import ActorTitle from '../../../../components/ActorTitle';
import ActorAvatar from '../../../../components/ActorAvatar';
import CardHeaderOwner from '../../../../components/MediumOwnerCardHeader';
import CitedByTab, { useIsCited } from '../../Read/CitedByTab';
import AudioPlayer from '../../../../components/AudioPlayer';
import EntityBody from '../../../../components/NodeBody';
import Citations from '../../../../components/Citations';
import LinkPreviewCard from '../../../../components/LinkPreviewCard';
import QuoteEmbed from '../../../../components/QuoteEmbed';
import linkPreviews from '../../../../utils/linkPreviews';
import kinds from '../../../../utils/postKinds';
import i18n from '../../../../languages';
import utils from '../../../../utils';
import PeopleInPost from '../../PeopleInPost';
import { Blurred } from '../../../../components/WarningCover';
import warnings from '../../../../utils/warnings';
import WrittenBy from '../../../../components/WrittenBy';
import StepButton from './StepButton';
import UpNext from './UpNext';
import useLocations from '../../../locations/useLocations';
import PostDate from '../../../../components/PostDate';
import ViewPostButton from '../../../../components/ViewPostButton';
import TranslateLine from '../../../../components/TranslateLine';
import usePostTranslation from '../../../../components/usePostTranslation';

const {
  getAuthor,
  getNamespace,
  getURL,
} = utils.node;

const TABS = {
  REPLIES: 'replies',
  LOCATIONS: 'locations',
  CITED_BY: 'cited-by',
};

// The lightbox's side panel, or what is under the picture where the two
// are stacked: the post, who wrote it and what it says, its buttons, the
// arrows to step where there is no picture to put them over, and its
// replies, places and what cites it, a tab each.
//
// `part` draws one half alone: `post`, the post and the arrows, or `about`,
// the tabs. A post with no picture on a wide screen has the two in columns
// of their own, as a photo has its picture and the rest (the user,
// 2026-12-08): what is said about a post is always on the right.
const Details = ({
  classes,
  medium,
  warned,
  hasPicture,
  hasPortrait,
  actions,
  menu,
  stats,
  locations,
  replies,
  editing,
  form,
  hasNext,
  hasPrev,
  handleNext,
  handlePrev,
  scrollableTarget,
  part = 'all',
}) => {
  const showPost = part !== 'about';
  const showAbout = part !== 'post';
  const [tab, setTab] = useState(TABS.REPLIES);
  // Cited by is a tab only when something cites the post.
  const isCited = useIsCited(medium);
  // And Locations only when it is tied to one.
  const located = useLocations(medium, Boolean(locations));
  const isLocated = Boolean(located && located.length > 0);
  const shown = (tab === TABS.LOCATIONS && !isLocated) ? TABS.REPLIES : tab;
  const url = getURL(medium);
  const author = getAuthor(medium);
  const isLong = kinds.isLong(medium);
  // Translated in its place, on request, as on its own page.
  const translating = usePostTranslation(medium);
  const { translation } = translating;
  const lang = translation ? i18n.language : medium.language;
  const title = (translation && translation.title) || medium.title;
  const words = (translation && translation.content) || medium.content;

  return (
    <div className={hasPicture || part === 'about' ? undefined : classes.detailsInner}>
      {/* A playlist's Up next first, where what is said about the post
          is (roadmap row 245). */}
      {showAbout && <UpNext />}
      {showPost &&
      <Card>
        {medium.owner && medium.owner.type &&
          getNamespace(medium.owner) !== 'people' &&
          <CardHeaderOwner owner={medium.owner} author={author} />}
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
            />
          }
          subheader={
            <>
              <PostDate to={url} date={medium.createdAt} />
              <WrittenBy node={medium} />
            </>
          }
          // The post's own page, in its top corner, beside the menu, and
          // alone for guests, who have none (the user, 2026-12-14).
          action={
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <ViewPostButton post={medium} />
              {menu}
            </Box>
          }
        />
        {editing && form}
        {!editing &&
          <>
            {/* Who is in it (roadmap row 103), above the words, as under
                the picture on its page. */}
            <PeopleInPost medium={medium} />
            {/* A sound has no pane of its own: it plays here. */}
            {medium.audio &&
              <AudioPlayer audio={medium.audio} post={medium} title={medium.title || ''} />}
            {/* Its words are shown when the veil is over its picture
                (row 122). */}
            <Blurred state={warned} off={warnings.hasMedia(medium)}>
              <CardContent component="article">
                {medium.title &&
                <Typography
                  variant="h2"
                  className={classes.title}
                  // Read on its own, with no picture beside it, at its own
                  // page's size, a step above the headings in its text.
                  sx={hasPicture ? null : { fontSize: { sm: 26 } }}
                >
                  {title}
                </Typography>}
                {/* As on its own page: long writing in larger type, an
                    address on a line of its own as what it is to, and
                    what it cites at the end; then its link's card and
                    the post it quotes, so that a post read here, in a
                    collection one after another, is all there. */}
                {medium.content && isLong &&
                <EntityBody
                  contentFilter
                  size="reading"
                  lang={lang}
                  embeds
                  cards={medium.linkPreviews || []}
                >
                  {words}
                </EntityBody>}
                {medium.content && !isLong &&
                <EntityBody lang={lang}>
                  {utils.contentfilter({
                    text: words,
                    filters: [
                      'hashtag',
                      'mention',
                      'url',
                    ],
                  })}
                </EntityBody>}
                <TranslateLine state={translating} from={medium.language} />
                {isLong && medium.content &&
                <Citations text={medium.content} cards={medium.linkPreviews || []} />}
                {linkPreviews.isShown(medium.linkPreview) &&
                <LinkPreviewCard preview={medium.linkPreview} />}
                <QuoteEmbed quote={medium.quote} />
              </CardContent>
            </Blurred>
            <PostActionsRow actions={actions} stats={stats} />
          </>}
      </Card>}
      {showPost && !hasPortrait && (hasPrev || hasNext) &&
        <Box className={classes.footerNav}>
          <StepButton way="prev" onClick={handlePrev} disabled={!hasPrev} />
          <StepButton way="next" onClick={handleNext} disabled={!hasNext} />
        </Box>}
      {/* A reply's pictures (replies/ReplyTheatre) come with no tabs: its
          thread is the post's. */}
      {showAbout && (replies || locations) &&
      <Tabs
        className={classes.tabs}
        value={shown}
        onChange={(event, value) => {
          setTab(value);
        }}
        indicatorColor="primary"
        textColor="primary"
        variant="fullWidth"
      >
        <Tab label={i18n.t('replies:cTitle')} value={TABS.REPLIES} />
        {isLocated &&
        <Tab label={i18n.t('locations:cTitle')} value={TABS.LOCATIONS} />}
        {isCited &&
        <Tab label={i18n.t('media:citations.citedBy')} value={TABS.CITED_BY} />}
      </Tabs>}
      {showAbout && shown === TABS.REPLIES && replies}
      {showAbout && shown === TABS.LOCATIONS && locations}
      {showAbout && shown === TABS.CITED_BY && isCited && (replies || locations) &&
        <CitedByTab
          medium={medium}
          scrollableTarget={scrollableTarget}
        />}
    </div>
  );
};

Details.propTypes = {
  classes: PropTypes.object.isRequired,
  // Which half to draw: the post, what is said about it, or both.
  part: PropTypes.oneOf(['all', 'post', 'about']),
  medium: MediumType.isRequired,
  // Its content warning, from useWarning.
  warned: PropTypes.object.isRequired,
  // Whether there is a pane beside it, a photo or a video; and whether that
  // is a photo, with the arrows over it.
  hasPicture: PropTypes.bool.isRequired,
  hasPortrait: PropTypes.bool.isRequired,
  actions: PropTypes.node,
  menu: PropTypes.node,
  stats: PropTypes.node,
  locations: PropTypes.node,
  replies: PropTypes.node,
  editing: PropTypes.bool,
  form: PropTypes.node,
  hasNext: PropTypes.bool.isRequired,
  hasPrev: PropTypes.bool.isRequired,
  handleNext: PropTypes.func.isRequired,
  handlePrev: PropTypes.func.isRequired,
  // The id of what scrolls, for Cited by's infinite scroll.
  scrollableTarget: PropTypes.string.isRequired,
};

export default Details;
