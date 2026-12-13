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
  const object = notification.object || {};
  const target = notification.target || {};
  const targetName = target.id ? (target.title || getActorName(target)) : i18n.t('actor:unknown');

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
  const i18nKey = notification.type && (i18n.exists(known) || i18n.exists(`${known}_other`)) ?
    known :
    'notifications:other';
  const count = others > 0 ? others : several || undefined;

  return (
    <Typography variant="body1" component="span">
      <Trans
        i18nKey={i18nKey}
        count={count}
        values={{
          subject: subjectName,
          object: objectName,
          target: targetName,
        }}
      >
        <To url={subject.id ? getURL(subject) : ''}>
          {subjectName}
        </To>
        <To url={object.id ? getURL(object) : ''}>
          {objectName}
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
