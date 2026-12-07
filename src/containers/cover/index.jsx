import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import api from '../../api/cover';
import CoverForm from '../../components/CoverForm';
import NodeType from '../../proptypes/Node';
import actions from '../../actions';
import i18n from '../../languages';
import upload from '../../utils/upload';
import focal from '../../utils/focal';

const Cover = (props) => {
  const {
    node,
    canEdit,
    alertError,
    band = false,
    ratio = null,
    viewable = false,
  } = props;

  const [anchorEl, setAnchorEl] = useState(null);
  const [cover, setCover] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [waiting, setWaiting] = useState(false);

  // The cover the node has, again whenever another node or another cover
  // comes in: it used to be read only once, so a page moved to another
  // post, or the post read again, went on showing the first.
  const given = node.coverUrls && node.coverUrls.large && node.coverUrls.large.url;
  // Where its subject is (roadmap row 136), kept here as it is moved.
  const givenPoint = focal.pointOf(node.coverUrls);
  const [point, setPoint] = useState(givenPoint);
  const [repositioning, setRepositioning] = useState(false);
  const [savingPoint, setSavingPoint] = useState(false);
  useEffect(() => {
    setCover(given || null);
    setPoint(givenPoint);
    setIsLoading(false);
  }, [node.id, given, givenPoint[0], givenPoint[1]]);

  useEffect(() => {
    if (cover) {
      // eslint-disable-next-line no-undef
      const image = new Image();

      setIsLoading(true);
      image.src = cover;

      image.onload = () => {
        setIsLoading(false); // Image loaded successfully
      };

      // `onerror`, as the browser names it: see actors/Read/Avatar.js.
      image.onerror = () => {
        setIsLoading(false); // Error loading image
      };
    }
  }, [cover]);

  const handleFieldChange = (event) => {
    const { files } = event.target;

    setAnchorEl(null);
    if (!files.length) {
      return;
    }

    setWaiting(true);
    api.add(node, files[0]).then((result) => {
      const { data } = result;
      setCover(data.large.url);
      setPoint(focal.pointOf(data));
      // A new cover is placed at once: dragged where it looks right, or
      // left in the middle with Cancel.
      setRepositioning(true);
    }).catch((failure) => {
      // Said, and why: too large, not an image. A refused upload used to
      // leave the cover spinning for good with nothing to explain it.
      alertError(i18n.t(upload.refusalKey(failure)));
    }).finally(() => {
      setWaiting(false);
    });
  };

  const handleDelete = () => {
    setAnchorEl(null);
    setWaiting(true);
    setRepositioning(false);
    api.deleteItem(node).then(() => {
      setCover(null);
    }).catch(() => {
      alertError(i18n.t('media:image.failed'));
    }).finally(() => {
      setWaiting(false);
    });
  };

  const handleFocalPoint = (chosen) => {
    setSavingPoint(true);
    api.editFocalPoint(node, chosen).then((result) => {
      setPoint(focal.pointOf(result.data));
      setRepositioning(false);
    }).catch(() => {
      alertError(i18n.t('media:reposition.failed'));
    }).finally(() => {
      setSavingPoint(false);
    });
  };

  const handleOpen = (event) => {
    const { currentTarget } = event;
    setAnchorEl(currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <CoverForm
      isFetching={waiting || isLoading}
      node={node}
      cover={cover}
      anchorEl={anchorEl}
      canEdit={canEdit}
      handleOpen={handleOpen}
      handleClose={handleClose}
      handleFieldChange={handleFieldChange}
      handleDelete={handleDelete}
      focalPoint={point}
      repositioning={repositioning}
      savingFocalPoint={savingPoint}
      handleRepositionOpen={() => {
        setAnchorEl(null);
        setRepositioning(true);
      }}
      handleRepositionClose={() => {
        setRepositioning(false);
      }}
      handleFocalPoint={handleFocalPoint}
      band={band}
      ratio={ratio}
      viewable={viewable}
    />
  );
};

Cover.propTypes = {
  node: NodeType.isRequired,
  canEdit: PropTypes.bool.isRequired,
  alertError: PropTypes.func.isRequired,
  // See CoverForm.
  band: PropTypes.bool,
  ratio: PropTypes.string,
  // See CoverForm.
  viewable: PropTypes.bool,
};

const mapDispatchToProps = (dispatch) => {
  return {
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
  };
};

export default connect(null, mapDispatchToProps)(Cover);
