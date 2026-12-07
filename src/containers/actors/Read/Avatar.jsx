import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import api from '../../../api/avatar';
import AvatarForm from '../Forms/Avatar';
import NodeType from '../../../proptypes/Node';
import focal from '../../../utils/focal';

const ActorsAvatar = (props) => {
  const {
    node,
    canEdit,
    onChange = () => {},
    onError = () => {},
    prominent = false,
    viewable = false,
  } = props;

  const [anchorEl, setAnchorEl] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [waiting, setWaiting] = useState(false);

  // The picture of the profile it is given, again whenever another profile
  // or another picture comes in. It was read once, so a page moved from one
  // profile to another went on showing the first one's picture: the
  // viewer's own on somebody else's profile (the user, 2026-11-07).
  const given = node.avatarUrls && node.avatarUrls.large && node.avatarUrls.large.url;
  // Where its subject is (roadmap row 136), kept here as it is moved.
  const givenPoint = focal.pointOf(node.avatarUrls);
  const [point, setPoint] = useState(givenPoint);
  const [focusing, setFocusing] = useState(false);
  const [savingPoint, setSavingPoint] = useState(false);
  useEffect(() => {
    setAvatar(given || null);
    setPoint(givenPoint);
    if (!given) {
      setIsLoading(false);
    }
  }, [node.id, given, givenPoint[0], givenPoint[1]]);

  useEffect(() => {
    if (avatar) {
      // eslint-disable-next-line no-undef
      const image = new Image();

      setIsLoading(true);
      image.src = avatar;

      image.onload = () => {
        setIsLoading(false); // Image loaded successfully
      };

      // `onerror`, as the browser names it. Spelt `onError` it was never
      // called, so an avatar whose file was missing left the spinner
      // turning, and the button to upload another disabled, for good.
      image.onerror = () => {
        setIsLoading(false);
      };
    }
  }, [avatar]);

  const handleFieldChange = (event) => {
    const { files } = event.target;

    setAnchorEl(null);
    if (!files.length) {
      return;
    }

    setWaiting(true);
    api.add(node, files[0])
      .then((result) => {
        const { data } = result;
        setAvatar(data.large.url);
        setPoint(focal.pointOf(data));
        onChange(data);
      })
      // Stop spinning either way. On a failed upload the avatar was left
      // spinning for good, with nothing to say the upload had not happened.
      .catch(onError)
      .then(() => { setWaiting(false); });
  };

  const handleDelete = () => {
    setAnchorEl(null);
    setWaiting(true);
    api.deleteItem(node)
      .then(() => {
        setAvatar(null);
        onChange(null);
      })
      .catch(onError)
      .then(() => { setWaiting(false); });
  };

  const handleFocalPoint = (chosen) => {
    setSavingPoint(true);
    api.editFocalPoint(node, chosen)
      .then((result) => {
        setPoint(focal.pointOf(result.data));
        setFocusing(false);
        onChange(result.data);
      })
      .catch(onError)
      .then(() => { setSavingPoint(false); });
  };

  const handleOpen = (event) => {
    const { currentTarget } = event;
    setAnchorEl(currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <AvatarForm
      isFetching={waiting || isLoading}
      node={node}
      avatar={avatar}
      anchorEl={anchorEl}
      canEdit={canEdit}
      handleOpen={handleOpen}
      handleClose={handleClose}
      handleFieldChange={handleFieldChange}
      handleDelete={handleDelete}
      focalPoint={point}
      focusing={focusing}
      savingFocalPoint={savingPoint}
      handleFocusOpen={() => {
        setAnchorEl(null);
        setFocusing(true);
      }}
      handleFocusClose={() => {
        setFocusing(false);
      }}
      handleFocalPoint={handleFocalPoint}
      prominent={prominent}
      viewable={viewable}
      size="large"
    />
  );
};

ActorsAvatar.propTypes = {
  node: NodeType.isRequired,
  canEdit: PropTypes.bool.isRequired,
  // Called with the new image URLs after an upload, and with null after a
  // delete. Onboarding re-reads the session on it, so the viewer's avatar
  // updates everywhere without a reload.
  onChange: PropTypes.func,
  // Called when an upload or a delete fails.
  onError: PropTypes.func,
  prominent: PropTypes.bool,
  // Whether the picture may be seen larger, from the menu for somebody who
  // can change it and by pressing it for everybody else.
  viewable: PropTypes.bool,
};

export default ActorsAvatar;
