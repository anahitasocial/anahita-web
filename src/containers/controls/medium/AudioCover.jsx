import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import MenuItem from '@mui/material/MenuItem';

import AddCoverIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import RemoveCoverIcon from '@mui/icons-material/HideImageOutlined';

import MenuItemLabel from '../../../components/MenuItemLabel';
import actions from '../../../actions';
import api from '../../../api';
import i18n from '../../../languages';
import NodeType from '../../../proptypes/Node';
import upload from '../../../utils/upload';
import utils from '../../../utils';

// An audio post's cover, in its menu, for whoever may edit it (roadmap row
// 184, phase 2): Add cover, or Change cover and Remove cover. A picture of
// any shape is taken and shown square, centred, as SoundCloud shows one;
// without one, the player shows the author's profile photo. It is kept by
// identity-image-service as any post's cover is (`/covers/:id/`).
const AudioCoverMenuItemsBase = ({
  medium,
  changed,
  alertError,
  onDone = null,
}) => {
  const [isWaiting, setIsWaiting] = useState(false);
  // A cover set here, which can be removed here; and any cover, one sent
  // with the sound included, which can be changed (roadmap row 184).
  const hasCover = Boolean(utils.node.getCoverURL(medium, 'medium'));
  const anyCover = hasCover || Boolean(medium.audio && medium.audio.cover);
  const namespace = utils.node.getNamespace(medium);

  const done = () => {
    setIsWaiting(false);
    if (onDone) {
      onDone();
    }
  };

  const handleFile = (event) => {
    const file = event.target.files && event.target.files[0];
    // The same picture may be chosen again after it is removed.
    // eslint-disable-next-line no-param-reassign
    event.target.value = '';
    if (!file) {
      return;
    }
    setIsWaiting(true);
    api.cover.add(medium, file).then((result) => {
      changed(namespace, { ...medium, coverUrls: result.data });
    }).catch((failure) => {
      alertError(i18n.t(upload.refusalKey(failure)));
    }).finally(done);
  };

  const handleRemove = () => {
    setIsWaiting(true);
    api.cover.deleteItem(medium).then(() => {
      changed(namespace, { ...medium, coverUrls: null });
    }).catch(() => {
      alertError(i18n.t('media:image.failed'));
    }).finally(done);
  };

  return [
    <MenuItem key="audio-cover-add" component="label" disabled={isWaiting}>
      <MenuItemLabel icon={<AddCoverIcon fontSize="small" />}>
        {i18n.t(anyCover ? 'audio:cover.change' : 'audio:cover.add')}
      </MenuItemLabel>
      <input type="file" accept="image/*" hidden onChange={handleFile} />
    </MenuItem>,
    hasCover &&
      <MenuItem key="audio-cover-remove" onClick={handleRemove} disabled={isWaiting}>
        <MenuItemLabel icon={<RemoveCoverIcon fontSize="small" />}>
          {i18n.t('audio:cover.remove')}
        </MenuItemLabel>
      </MenuItem>,
  ];
};

AudioCoverMenuItemsBase.propTypes = {
  medium: NodeType.isRequired,
  changed: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  // Called when it is over, either way: to close the menu.
  onDone: PropTypes.func,
};

const mapDispatchToProps = (dispatch) => {
  return {
    // Told to the store as any change to the post is, so that every player
    // of it shows the new picture.
    changed: (namespace, node) => {
      return dispatch({ type: `${namespace.toUpperCase()}_EDIT_ACCESS_SUCCESS`, node });
    },
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
  };
};

export default connect(null, mapDispatchToProps)(AudioCoverMenuItemsBase);
