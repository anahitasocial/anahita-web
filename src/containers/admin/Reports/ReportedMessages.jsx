import React, { useState } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import PhotoSlideshow from '../../../components/PhotoSlideshow';
import VoiceNote from '../../messages/VoiceNote';
import i18n from '../../../languages';
import messagePhotos from '../../../utils/messagePhotos';

// How large each photo of a reported message is, at most: enough to judge
// it by, and four in a row on a mobile.
const SIDE = 96;

// The messages copied into a report, oldest first, as the reporter saw
// them: those they picked, and before them, quieter, the few that came
// first. A photo of one picked was copied into the report at its medium
// size (anahita-services docs/messages.md, Reports), and opens larger,
// still, in the slide show; the photos of the others are only counted. A
// voice note of one picked was copied whole, and plays as in a chat; that
// of the others is only said to be there, with its length.
const ReportedMessages = ({ messages }) => {
  const [open, setOpen] = useState(null);

  if (!messages || messages.length === 0) {
    return null;
  }

  return (
    <Box component="ol" sx={{ listStyle: 'none', p: 0, my: 1 }}>
      {messages.map((message) => {
        const author = message.author ?
          (message.author.name || `@${message.author.alias}`) :
          `#${message.authorId}`;
        const photos = message.photos || [];
        const copied = photos.filter((photo) => { return photo.copied && photo.url; })
          .map((photo, index) => {
            return { ...photo, id: `${message.id}-${index}`, urls: { medium: photo.url } };
          });
        const counted = photos.length - copied.length;
        const voice = message.voiceNote;
        return (
          <Box
            component="li"
            key={message.id}
            sx={{ py: 0.5, color: message.picked ? 'text.primary' : 'text.secondary' }}
          >
            <Typography variant="caption" component="p" color="textSecondary">
              {`${author} · ${moment(message.createdAt).format('lll')}`}
            </Typography>
            {message.text &&
              <Typography variant="body2" dir="auto" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {message.text}
              </Typography>}
            {copied.length > 0 &&
              <Box sx={{
                display: 'grid', gridTemplateColumns: `repeat(4, minmax(0, ${SIDE}px))`, gap: 1, mt: 0.5,
              }}
              >
                {copied.map((photo, index) => {
                  return (
                    <ButtonBase
                      key={photo.id}
                      aria-label={photo.description || i18n.t('messages:chat.openPhoto')}
                      onClick={() => { setOpen({ photos: copied, at: index }); }}
                      sx={{
                        aspectRatio: '1', borderRadius: 1, overflow: 'hidden', bgcolor: 'action.hover',
                      }}
                    >
                      <Box
                        component="img"
                        src={messagePhotos.urlOf(photo, 'medium')}
                        alt={photo.description || ''}
                        loading="lazy"
                        sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </ButtonBase>
                  );
                })}
              </Box>}
            {voice && voice.copied && voice.url &&
              <Box sx={{
                maxWidth: 320, mt: 0.5, px: 1.5, py: 1, borderRadius: 2, bgcolor: 'action.hover',
              }}
              >
                <VoiceNote voiceNote={voice} />
              </Box>}
            {voice && !(voice.copied && voice.url) &&
              <Typography variant="caption" component="p" color="textSecondary">
                {`${i18n.t('messages:voiceNote')} · ${moment.utc(voice.duration * 1000).format('m:ss')}`}
              </Typography>}
            {counted > 0 &&
              <Typography variant="caption" component="p" color="textSecondary">
                {i18n.t('messages:photos', { count: counted })}
              </Typography>}
          </Box>
        );
      })}
      {open &&
        <PhotoSlideshow
          slides={messagePhotos.slidesOf(open.photos, 'reported')}
          label={i18n.t('messages:chat.photosTitle')}
          start={open.at}
          still
          onClose={() => { setOpen(null); }}
        />}
    </Box>
  );
};

ReportedMessages.propTypes = {
  // A report's messages, as moderation-service sends them.
  messages: PropTypes.arrayOf(PropTypes.object),
};

export default ReportedMessages;
