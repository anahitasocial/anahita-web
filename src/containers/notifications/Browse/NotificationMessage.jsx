import React from 'react';
import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Trans } from 'react-i18next';
import _ from '../../../utils/lodash';
import utils from '../../../utils';
import i18n from '../../../languages';
import wordFilters from '../../../utils/wordFilters';

const {
  getActorName,
  getURL,
  getStorySubject,
  getStoryObjectName,
} = utils.node;

// A link inside the app, which does not load the page again; none, but the
// words, where there is nowhere to go.
const To = ({ url, children }) => {
  if (!url || url === '/') {
    return <span>{children}</span>;
  }
  return (
    <Link component={RouterLink} to={url}>
      {children}
    </Link>
  );
};

To.propTypes = {
  url: PropTypes.string,
  children: PropTypes.node,
};

// A decision of the server's administrators (roadmap row 158 of
// anahita-services), told as `moderated` with what was decided: words for
// each action (`moderatedPostDeleted`), and for one about a group, an event
// or a channel, not the reader themselves, its own (`...Profile`). The post
// is named by its words then, being gone or warned; a warned one is linked.
//
// An appeal answered, `appeal_answered`, comes with the decision too, and
// says whether the appeal was accepted (`appealAccepted`), with its own
// words for a post brought back on this server only.
const decided = (notification) => {
  const decision = ['moderated', 'appeal_answered'].includes(notification.type) &&
    notification.decision;
  if (!decision) {
    return null;
  }
  if (notification.type === 'appeal_answered') {
    const answer = decision.appeal === 'accepted' ? 'appealAccepted' : 'appealRejected';
    const own = `notifications:${_.camelCase(`${answer}_${decision.action}`)}`;
    return {
      key: i18n.exists(own) ? own : `notifications:${answer}`,
      object: {},
      objectName: decision.targetName || '',
    };
  }
  const action = `notifications:${_.camelCase(`moderated_${decision.action}`)}`;
  const target = notification.target || {};
  const aboutProfile = target.type && !target.type.includes('.person.');
  const key = aboutProfile && i18n.exists(`${action}Profile`) ? `${action}Profile` : action;
  const post = decision.action === 'warning-set' && decision.targetId ?
    { id: decision.targetId, type: decision.targetType } :
    {};
  return {
    key: i18n.exists(key) ? key : 'notifications:moderated',
    object: post,
    objectName: decision.targetName || '',
  };
};

// A post a group's admins, or an event's hosts, removed (anahita-services
// row 158, item 9), told as `removed_by_group` with the removal: the group
// is its subject, and the post is named by its opening words, not linked,
// being gone.
const removed = (notification) => {
  const removal = notification.type === 'removed_by_group' && notification.removal;
  if (!removal) {
    return null;
  }
  return {
    key: removal.targetName ?
      'notifications:removedByGroup' :
      'notifications:removedByGroupUntitled',
    object: {},
    objectName: removal.targetName || '',
  };
};

// Why, as the administrator said it: the rule and their words, either, or
// nothing.
//
// For an appeal answered, what the administrator said with the answer; for
// a removal, why, as a group of another server said it.
export const decisionWhy = (notification) => {
  if (notification.type === 'removed_by_group') {
    const reason = notification.removal && notification.removal.reason;
    return reason ? i18n.t('notifications:decisionWhy', { why: reason }) : '';
  }
  const decision = ['moderated', 'appeal_answered'].includes(notification.type) &&
    notification.decision;
  if (!decision) {
    return '';
  }
  if (notification.type === 'appeal_answered') {
    return decision.appealNote ?
      i18n.t('notifications:appealNote', { note: decision.appealNote }) :
      '';
  }
  const why = [decision.rule, decision.reason].filter(Boolean).join(' — ');
  return why ? i18n.t('notifications:decisionWhy', { why }) : '';
};

// What a notification says: who did what, to what, where, in the words for
// its kind (`notifications:replyAdd` for `reply_add`), each a link. A kind
// the app does not know says only who it is from (`notifications:other`).
const NotificationMessage = ({ notification }) => {
  const subject = getStorySubject(notification);
  // A profile with no name yet goes by its handle, as everywhere else.
  const subjectName = subject.id ? getActorName(subject) : i18n.t('actor:unknown');
  // A post one of the reader's Warn filters matches is named by the
  // filter, not by its words (row 211); its link opens it whole.
  const filter = wordFilters.of(notification);
  const objectName = filter.action === wordFilters.WARN ?
    i18n.t('warnings:filtered', { name: filter.names }) :
    getStoryObjectName(notification) || '';
  const decision = decided(notification) || removed(notification);
  const object = decision ? decision.object : notification.object || {};
  const target = notification.target || {};
  const targetName = target.id ? (target.title || getActorName(target)) :
    (decision && decision.objectName) || i18n.t('actor:unknown');

  // Several who did the same (roadmap row 97, part 3): "Worf and 2
  // others liked your post", the others counted.
  const others = (notification.others || []).length + (notification.othersCount || 0);
  const kind = `notifications:${_.camelCase(notification.type)}`;
  // Several of one's posts put in one collection by one person, each a row
  // of the group: "Worf added 3 of your posts to Mornings aboard".
  const several = others === 0 && (notification.ids || []).length > 1 &&
    i18n.exists(`${kind}Several_other`) ? notification.ids.length : 0;
  let known = kind;
  if (others > 0 && i18n.exists(`${kind}Others_other`)) {
    known = `${kind}Others`;
  } else if (several > 0) {
    known = `${kind}Several`;
  }
  let i18nKey = notification.type && (i18n.exists(known) || i18n.exists(`${known}_other`)) ?
    known :
    'notifications:other';
  if (decision) {
    i18nKey = decision.key;
  }
  const count = others > 0 ? others : several || undefined;

  return (
    <Typography variant="body1" component="span">
      <Trans
        i18nKey={i18nKey}
        count={count}
        values={{
          subject: subjectName,
          object: decision ? decision.objectName : objectName,
          target: targetName,
        }}
      >
        <To url={subject.id ? getURL(subject) : ''}>
          {subjectName}
        </To>
        <To url={object.id ? getURL(object) : ''}>
          {decision ? decision.objectName : objectName}
        </To>
        <To url={target.id ? getURL(target) : ''}>
          {targetName}
        </To>
      </Trans>
    </Typography>
  );
};

NotificationMessage.propTypes = {
  notification: PropTypes.object.isRequired,
};

export default NotificationMessage;
