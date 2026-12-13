import React, {
  useEffect, useMemo, useRef, useState,
} from 'react';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import slugify from 'slugify';

import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
// Two circles that overlap: what two things have in common (the user,
// 2026-12-13: not the hub, which reads as the fediverse's).
import RelatedIcon from '@mui/icons-material/JoinInnerOutlined';
import TuneIcon from '@mui/icons-material/TuneOutlined';

import ActorAvatar from '../../components/ActorAvatar';
import GadgetHeader from '../../components/GadgetHeader';
import { PostRow, dividedRowsSx } from '../../components/Citations';
import { excerptOf } from '../../components/EmbedParts';
import MediumStepper from '../media/Stepper';
import WeightsDialog from './WeightsDialog';
import ControlFollow from '../controls/Follow';
import SimilarProfilesDialog, {
  DismissButton, SIMILAR_DISMISSED, useDismissSimilar,
} from './SimilarProfilesDialog';
import api from '../../api';
import i18n from '../../languages';
import focal from '../../utils/focal';
import photoFiles from '../../utils/photoFiles';
import recommendations from '../../utils/recommendations';
import utils from '../../utils';
import warnings from '../../utils/warnings';

const { getActorName, getURL } = utils.node;

// Related posts under a post, and similar profiles on a profile (roadmap
// row 215): what the same edges lead to, from the graph alone, each with
// why. A post's are RELATED, of any kind; a profile's are SIMILAR, of its
// own kind (the user, 2026-12-12). Rows as Cited by has them, in a card
// beside the post or the profile. Nothing at all when there is nothing,
// nor while it is asked: no card that appears only to go.

const NOTHING = { items: [], related: [], total: 0 };

// Said on the window when the viewer has saved their weights for related
// posts (roadmap row 216): whatever shows related posts reads them again.
export const RELATED_WEIGHTS_CHANGED = 'anahita:related-weights-changed';

const announceRelatedWeights = () => {
  window.dispatchEvent(new CustomEvent(RELATED_WEIGHTS_CHANGED));
};

// What the service answers for one post or profile: null while it is
// asked, and nothing where there is no recommendation service. Read again
// when `changed` is said on the window, keeping what is shown until the new
// answer comes, so that nothing jumps.
const useAnswer = (read, node, enabled, changed = '') => {
  const [answer, setAnswer] = useState(null);
  const [round, setRound] = useState(0);
  const id = node && node.id;
  const shownFor = useRef(null);

  useEffect(() => {
    if (!changed) {
      return () => {};
    }
    const again = () => { setRound((before) => { return before + 1; }); };
    window.addEventListener(changed, again);
    return () => { window.removeEventListener(changed, again); };
  }, [changed]);

  useEffect(() => {
    let current = true;
    if (shownFor.current !== id) {
      setAnswer(null);
      shownFor.current = id;
    }
    if (!enabled || !id) {
      return () => { current = false; };
    }
    read(node).then((result) => {
      if (current) {
        setAnswer((result.data && Array.isArray(result.data.items)) ? result.data : NOTHING);
      }
    }).catch(() => {
      if (current) {
        setAnswer(NOTHING);
      }
    });
    return () => { current = false; };
  }, [id, enabled, round]);

  return answer;
};

const isPhotoPost = (post) => {
  return Boolean(post && post.type && post.type.includes('.photo.'));
};

// The most rows the card shows, the rest a step away in See all (the user,
// 2026-12-13); under a photo, these are under its grid of photos.
const ROWS = 3;

// The posts related to a post the card shows, for the page to know whether
// it has a side column, and to give to RelatedPosts: the photos among
// them, nine at most, for a grid, and as `others` three of every other
// kind, for rows under it, whatever kind of post it is beside (the user,
// 2026-12-13: a note's related photos are a grid too).
const readRelated = (medium) => {
  const read = api.recommendations.relatedPosts;
  const nothing = () => { return { data: NOTHING }; };
  return Promise.all([
    read(medium, { kind: 'photo' }).catch(nothing),
    read(medium, { kind: 'other', limit: ROWS }).catch(nothing),
  ]).then(([photos, others]) => {
    const data = photos.data || NOTHING;
    const rest = others.data || NOTHING;
    return {
      data: {
        items: data.items || [],
        others: rest.items || [],
        related: (data.related || []).concat(rest.related || []),
        total: Math.max(data.total || 0, rest.total || 0),
      },
    };
  });
};

export const useRelatedPosts = (medium, enabled = true) => {
  return useAnswer(readRelated, medium, enabled, RELATED_WEIGHTS_CHANGED);
};

// Whether an answer has anything to show.
export const hasRelated = (answer) => {
  return Boolean(answer &&
    ((answer.items && answer.items.length > 0) || (answer.others && answer.others.length > 0)));
};

// Whether a post is a photo post with a picture to show for it: not one
// behind a content warning, which is shown behind it on its own page.
const isPicture = (post) => {
  return isPhotoPost(post) &&
    photoFiles.filesOf(post).length > 0 && !warnings.has(warnings.of(post));
};

// How many pictures the grid shows of those there are: nine at most, in
// rows of three (the user, 2026-12-13), never a row half full.
export const picturesShown = (count) => {
  if (count >= 9) return 9;
  if (count >= 3) return Math.floor(count / 3) * 3;
  return count;
};

// Related photos under a photo, as pictures, by their first image, each
// opening its post (the user, 2026-12-13: a grid, not rows), three a row.
const PictureGrid = ({ posts }) => {
  const shown = posts.slice(0, picturesShown(posts.length));
  const columns = Math.min(3, shown.length);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gap: 1,
        px: 2,
        pb: 2,
      }}
    >
      {shown.map((post) => {
        const file = photoFiles.filesOf(post)[0];
        return (
          <Box
            key={`related-picture-${post.id}`}
            component={RouterLink}
            to={getURL(post)}
            sx={{
              display: 'block', borderRadius: 1, overflow: 'hidden', lineHeight: 0,
            }}
          >
            <Box
              component="img"
              src={photoFiles.urlOf(file, 'medium')}
              alt={photoFiles.altOf(post)}
              loading="lazy"
              sx={{
                width: '100%',
                aspectRatio: '1',
                objectFit: 'cover',
                objectPosition: focal.position(focal.pointOf(file && file.urls)),
              }}
            />
          </Box>
        );
      })}
    </Box>
  );
};

PictureGrid.propTypes = {
  posts: PropTypes.arrayOf(PropTypes.object).isRequired,
};

// See all reads every one, a hundred at most, in pages of the most the
// service sends at once.
const PAGE = 50;

const readAll = (medium) => {
  const read = (start, before) => {
    return api.recommendations.relatedPosts(medium, { start, limit: PAGE }).then((result) => {
      const data = result.data || NOTHING;
      const all = before.concat((data.items || []).filter((item) => { return item.post; }));
      const more = (data.items || []).length === PAGE && all.length < (data.total || 0);
      return more ? read(start + PAGE, all) : all;
    });
  };
  return read(0, []);
};

// Every post related to a post, of every kind, by how related it is, one
// at a time in the light box a collection's posts open in (the user,
// 2026-12-13), from the most related. `open` asks for them; nothing shows
// until they are read.
const RelatedPostsStepper = ({ medium, open, onClose }) => {
  const [posts, setPosts] = useState(null);
  const [viewing, setViewing] = useState(null);
  const Stepper = useMemo(() => {
    return MediumStepper(utils.node.getNamespace(medium));
  }, [medium.type]);

  useEffect(() => {
    let current = true;
    setPosts(null);
    if (!open) {
      return () => { current = false; };
    }
    readAll(medium).then((items) => {
      if (!current) return;
      if (items.length === 0) {
        onClose();
        return;
      }
      setPosts({
        allIds: items.map((item) => { return item.post.id; }),
        byId: Object.fromEntries(items.map((item) => { return [item.post.id, item.post]; })),
      });
      setViewing(items[0].post.id);
    }).catch(() => {
      if (current) onClose();
    });
    return () => { current = false; };
  }, [open, medium.id]);

  if (!open || !posts || !viewing) {
    return null;
  }

  return (
    <Stepper
      mediumId={viewing}
      onStep={(id) => { setViewing(id); }}
      items={posts}
      // "Related to:", quieter, then the post's title (the user, 2026-12-13:
      // not read as part of the title).
      origin={(
        <>
          <Box component="span" sx={{ opacity: 0.7 }}>
            {i18n.t('recommendations:similar.relatedTo')}
          </Box>
          {` ${medium.title || excerptOf(medium.content, 60)}`}
        </>
      )}
      open
      handleClose={onClose}
    />
  );
};

RelatedPostsStepper.propTypes = {
  medium: PropTypes.object.isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

// `medium` is the post they are related to. Its related photos as a grid
// of nine at most, and up to three of other kinds as rows under it. See
// all steps through every one of them, of every kind, in the light box.
export const RelatedPosts = ({ answer = null, medium = null }) => {
  const [all, setAll] = useState(false);
  // What counts in them, the viewer's own (roadmap row 216): for somebody
  // signed in, who has weights to keep.
  const [isTuning, setIsTuning] = useState(false);
  const isAuthenticated = useSelector((state) => { return state.session.isAuthenticated; });
  const mediumId = medium && medium.id;

  // Going to another post closes the light box See all opened.
  useEffect(() => {
    setAll(false);
  }, [mediumId]);

  if (!hasRelated(answer)) {
    return null;
  }

  const posted = (item) => { return Boolean(item.post); };
  const photos = answer.items.filter(posted);
  const others = (answer.others || []).filter(posted);
  const pictures = photos.filter((item) => { return isPicture(item.post); })
    .map((item) => { return item.post; });
  // Photos behind a content warning, when no other is a picture, are rows,
  // before the other kinds.
  const rows = (pictures.length > 0 ? others : photos.concat(others)).slice(0, ROWS);
  const shown = (pictures.length > 0 ? picturesShown(pictures.length) : 0) + rows.length;

  return (
    <Card>
      <GadgetHeader
        icon={RelatedIcon}
        title={i18n.t('recommendations:similar.posts')}
        action={isAuthenticated &&
          <Tooltip title={i18n.t('recommendations:relatedWeights.action')}>
            <IconButton
              aria-label={i18n.t('recommendations:relatedWeights.action')}
              onClick={() => { setIsTuning(true); }}
            >
              <TuneIcon />
            </IconButton>
          </Tooltip>}
      />
      {isTuning &&
        <WeightsDialog
          set="related"
          onClose={() => { setIsTuning(false); }}
          onSaved={() => {
            setIsTuning(false);
            announceRelatedWeights();
          }}
        />}
      {pictures.length > 0 && <PictureGrid posts={pictures} />}
      {rows.length > 0 &&
        <List sx={pictures.length > 0 ? { pt: 0, ...dividedRowsSx } : dividedRowsSx}>
          {rows.map((item) => {
            return (
              <PostRow
                key={`related-${item.postId}`}
                post={item.post}
                // The text alone, the card's whole width (the user,
                // 2026-12-13): the row says why it is related.
                avatar={false}
                secondary={recommendations.similarReasonText(item, answer.related, i18n.t)}
              />
            );
          })}
        </List>}
      {(answer.total || 0) > shown && medium &&
        <>
          <CardActions>
            <Button fullWidth onClick={() => { setAll(true); }}>
              {i18n.t('recommendations:similar.seeAll')}
            </Button>
          </CardActions>
          <RelatedPostsStepper medium={medium} open={all} onClose={() => { setAll(false); }} />
        </>}
    </Card>
  );
};

RelatedPosts.propTypes = {
  medium: PropTypes.object,
  // What useRelatedPosts gives.
  answer: PropTypes.shape({
    items: PropTypes.arrayOf(PropTypes.object),
    // Under a photo, a few related posts of other kinds, for rows.
    others: PropTypes.arrayOf(PropTypes.object),
    related: PropTypes.arrayOf(PropTypes.object),
  }),
};

// The kind of profile a node is, by its type: people, groups, events or
// channels, here and on other servers.
export const kindOfProfile = (actor) => {
  const type = (actor && actor.type) || '';
  return ['person', 'group', 'event', 'channel'].find((kind) => {
    return type.endsWith(`.${kind}.v1`);
  }) || '';
};

const readSimilar = (actor) => {
  return api.recommendations.similarProfiles(actor);
};

// A profile's similar profiles: three, the best, as rows of photo, name and
// handle, no reason (who to follow needs no case made for them), each with
// its Follow button and an ✕ to turn it down for good (the user,
// 2026-12-13); See all, when there are more, opens every one as cards in a
// dialog. Read again when one is turned down, here or there, so that the
// next takes its place.
export const SimilarProfiles = ({ actor }) => {
  const kind = kindOfProfile(actor);
  const answer = useAnswer(readSimilar, actor, Boolean(kind), SIMILAR_DISMISSED);
  const isAuthenticated = useSelector((state) => { return state.session.isAuthenticated; });
  const dismissSimilar = useDismissSimilar();
  const [all, setAll] = useState(false);
  const actorId = actor && actor.id;

  // Going to another profile closes the dialog See all opened.
  useEffect(() => {
    setAll(false);
  }, [actorId]);

  if (!hasRelated(answer)) {
    return null;
  }
  const items = answer.items.filter((item) => { return item.actor; });

  return (
    <Card>
      <GadgetHeader icon={RelatedIcon} title={i18n.t(`recommendations:similar.${kind}`)} />
      <List sx={dividedRowsSx}>
        {items.map((item) => {
          const profile = item.actor;
          return (
            // The ✕ alone at the end of the row, and Follow under the
            // handle: beside a profile's posts the column is narrow, and
            // the name keeps the row's width.
            <ListItem
              key={`similar-${item.actorId}`}
              component="div"
              sx={{ alignItems: 'flex-start' }}
              secondaryAction={isAuthenticated &&
                <DismissButton onClick={() => { dismissSimilar(profile).catch(() => {}); }} />}
            >
              <ListItemAvatar>
                <ActorAvatar actor={profile} linked />
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Link component={RouterLink} to={getURL(profile)} color="inherit" underline="hover">
                    {getActorName(profile)}
                  </Link>
                }
                secondary={
                  <>
                    <Box component="span" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }} dir="ltr">
                      {utils.federation.displayHandle(profile, slugify)}
                    </Box>
                    {/* An event is answered on its own page, as on
                        Recommendations. */}
                    {isAuthenticated && kind !== 'event' &&
                      <Box component="span" sx={{ display: 'block', mt: 1 }}>
                        <ControlFollow actor={profile} size="small" variant="outlined" />
                      </Box>}
                  </>
                }
                slotProps={{
                  primary: { noWrap: true },
                  secondary: { component: 'div' },
                }}
              />
            </ListItem>
          );
        })}
      </List>
      {(answer.total || 0) > items.length &&
        <>
          <CardActions>
            <Button fullWidth onClick={() => { setAll(true); }}>
              {i18n.t('recommendations:similar.seeAll')}
            </Button>
          </CardActions>
          <SimilarProfilesDialog
            actor={actor}
            kind={kind}
            open={all}
            onClose={() => { setAll(false); }}
          />
        </>}
    </Card>
  );
};

SimilarProfiles.propTypes = {
  actor: PropTypes.object.isRequired,
};
