import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

import Card from '@mui/material/Card';
import List from '@mui/material/List';
import useMediaQuery from '@mui/material/useMediaQuery';
import RelatedIcon from '@mui/icons-material/HubOutlined';

import ActorAvatar from '../../components/ActorAvatar';
import GadgetHeader from '../../components/GadgetHeader';
import { CitationRow, PostRow } from '../../components/Citations';
import api from '../../api';
import i18n from '../../languages';
import recommendations from '../../utils/recommendations';
import utils from '../../utils';

const { getActorName, getURL } = utils.node;

// Related posts under a post, and similar profiles on a profile (roadmap
// row 215): what the same edges lead to, from the graph alone, each with
// why. A post's are RELATED, of any kind; a profile's are SIMILAR, of its
// own kind (the user, 2026-12-12). Rows as Cited by has them, in a card
// beside the post or the profile. Nothing at all when there is nothing,
// nor while it is asked: no card that appears only to go.

const NOTHING = { items: [], related: [] };

// What the service answers for one post or profile: null while it is
// asked, and nothing where there is no recommendation service.
const useAnswer = (read, node, enabled) => {
  const [answer, setAnswer] = useState(null);
  const id = node && node.id;

  useEffect(() => {
    let current = true;
    setAnswer(null);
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
  }, [id, enabled]);

  return answer;
};

// The posts related to a post, for the page to know whether it has a side
// column, and to give to RelatedPosts.
export const useRelatedPosts = (medium, enabled = true) => {
  return useAnswer(api.recommendations.relatedPosts, medium, enabled);
};

// Whether an answer has anything to show.
export const hasRelated = (answer) => {
  return Boolean(answer && answer.items && answer.items.length > 0);
};

export const RelatedPosts = ({ answer = null }) => {
  if (!hasRelated(answer)) {
    return null;
  }

  return (
    <Card>
      <GadgetHeader icon={RelatedIcon} title={i18n.t('recommendations:similar.posts')} />
      <List>
        {answer.items.map((item) => {
          return item.post && (
            <PostRow
              key={`related-${item.postId}`}
              post={item.post}
              secondary={recommendations.similarReasonText(item, answer.related, i18n.t)}
            />
          );
        })}
      </List>
    </Card>
  );
};

RelatedPosts.propTypes = {
  // What useRelatedPosts gives.
  answer: PropTypes.shape({
    items: PropTypes.arrayOf(PropTypes.object),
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

// On a mobile, where the card is above the profile's posts, three: the
// posts are what the page is for.
const ON_A_MOBILE = 3;

export const SimilarProfiles = ({ actor }) => {
  const kind = kindOfProfile(actor);
  const answer = useAnswer(api.recommendations.similarProfiles, actor, Boolean(kind));
  const isMobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });

  if (!hasRelated(answer)) {
    return null;
  }
  const items = isMobile ? answer.items.slice(0, ON_A_MOBILE) : answer.items;

  return (
    <Card>
      <GadgetHeader icon={RelatedIcon} title={i18n.t(`recommendations:similar.${kind}`)} />
      <List>
        {items.map((item) => {
          const profile = item.actor;
          return profile && (
            <CitationRow
              key={`similar-${item.actorId}`}
              url={getURL(profile)}
              to={getURL(profile)}
              avatar={<ActorAvatar actor={profile} />}
              primary={getActorName(profile)}
              secondary={recommendations.similarReasonText(item, answer.related, i18n.t, kind)}
            />
          );
        })}
      </List>
    </Card>
  );
};

SimilarProfiles.propTypes = {
  actor: PropTypes.object.isRequired,
};
