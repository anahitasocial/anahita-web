import React, { useRef } from 'react';
import PropTypes from 'prop-types';

import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import AddPhotoIcon from '@mui/icons-material/AddPhotoAlternateOutlined';

import i18n from '../../languages';
import permissions from '../../permissions/medium';
import utils from '../../utils';
import { PHOTO_TYPES } from '../../utils/preparePhoto';
import { addPhotos } from './useAlbumUpload';

// Whether the viewer may put photos up into an album from its page:
// whoever may change it, on an album made here.
export const canAddPhotos = (viewer, album) => {
  return Boolean(viewer && viewer.id && album && album.id && album.owner) &&
    utils.node.getNamespace(album) === 'albums' &&
    !utils.federation.isRemote(album) &&
    permissions.canEdit(viewer, album);
};

// Add photos (roadmap row 66): a + in an album's header, as adding to a
// list that grows long is, its words in the tooltip and the accessible
// name. It picks many photos at once, which open a dialog where they are
// put in order before they go in (useAlbumUpload and AddPhotosDialog, on
// the album's page).
const AddPhotos = ({ album }) => {
  const picker = useRef(null);
  const label = i18n.t('albums:upload.add');

  return (
    <>
      <Tooltip title={label}>
        <IconButton aria-label={label} onClick={() => { picker.current.click(); }}>
          <AddPhotoIcon />
        </IconButton>
      </Tooltip>
      <input
        ref={picker}
        type="file"
        accept={PHOTO_TYPES.join(',')}
        multiple
        hidden
        onChange={(event) => {
          addPhotos(album.id, event.target.files);
          // Picked again, the same files are still a change.
          picker.current.value = '';
        }}
      />
    </>
  );
};

AddPhotos.propTypes = {
  album: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }).isRequired,
};

export default AddPhotos;
