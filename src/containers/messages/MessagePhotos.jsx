import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import DownloadIcon from '@mui/icons-material/FileDownloadOutlined';

import appActions from '../../actions';
import api from '../../api';
import AltBadge from '../../components/AltBadge';
import PhotoSlideshow from '../../components/PhotoSlideshow';
import i18n from '../../languages';
import messagePhotos from '../../utils/messagePhotos';

// One photo, saved as a file: fetched with the viewer's sign-in, for it
// opens for nobody else, then handed to the browser.
const save = (photo) => {
  const address = messagePhotos.urlOf(photo, 'original') || messagePhotos.urlOf(photo, 'xxlarge');
  return api.messages.readPhoto(address).then(({ data }) => {
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = messagePhotos.fileNameOf(photo, data.type);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => { URL.revokeObjectURL(url); }, 1000);
  });
};

// A message's photos, in its bubble (roadmap row 250): one alone at its own
// shape, two to four in a grid of two columns (messagePhotos.layoutOf), in
// a frame as round as a bubble. The room each takes is kept from its width
// and height before it arrives. Pressed, one opens the slide show, still,
// at that photo, its description over its foot, with Download; "ALT" on a
// photo shows its description in place. No Share: a message's photo is
// not a post.
const MessagePhotos = ({
  photos,
  corners = {},
  width = 320,
  sending = false,
}) => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(-1);
  const layout = messagePhotos.layoutOf(photos.length);
  const alone = photos.length === 1;

  return (
    <>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2px',
          width,
          maxWidth: '100%',
          overflow: 'hidden',
          borderRadius: '18px',
          ...corners,
          opacity: sending ? 0.6 : 1,
        }}
      >
        {photos.map((photo, index) => {
          const place = layout[index];
          const ratio = alone ? messagePhotos.ratioOf(photo) : place.ratio;
          const src = messagePhotos.urlOf(photo, alone ? 'medium' : 'small');
          return (
            <Box
              key={photo.id || index}
              sx={{
                position: 'relative',
                gridColumn: `span ${place.column}`,
                aspectRatio: String(ratio),
                bgcolor: 'action.hover',
              }}
            >
              <ButtonBase
                aria-label={photo.description || i18n.t('messages:chat.openPhoto')}
                disabled={sending}
                onClick={() => { setOpen(index); }}
                sx={{ position: 'absolute', inset: 0 }}
              >
                {src &&
                  <Box
                    component="img"
                    src={src}
                    alt={photo.description || ''}
                    loading="lazy"
                    draggable={false}
                    sx={{
                      width: '100%', height: '100%', objectFit: 'cover', display: 'block',
                    }}
                  />}
              </ButtonBase>
              <AltBadge text={photo.description} />
            </Box>
          );
        })}
      </Box>
      {open >= 0 &&
        <PhotoSlideshow
          slides={messagePhotos.slidesOf(photos)}
          label={i18n.t('messages:chat.photosTitle')}
          start={open}
          still
          onClose={() => { setOpen(-1); }}
          actions={(index, button) => {
            return button(i18n.t('actions:download'), <DownloadIcon />, () => {
              save(photos[index]).catch(() => {
                dispatch(appActions.app.alert.error(i18n.t('messages:chat.photoNotSaved')));
              });
            });
          }}
        />}
    </>
  );
};

MessagePhotos.propTypes = {
  // As the server sends them, { id, width, height, description, urls }; or,
  // being sent, with the browser's own copy, `previewUrl`.
  photos: PropTypes.arrayOf(PropTypes.object).isRequired,
  // The bubble's corners, as its run has them.
  corners: PropTypes.object,
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  sending: PropTypes.bool,
};

export default MessagePhotos;
