import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import RemoveIcon from '@mui/icons-material/Close';

import TagType from '../../../../proptypes/Location';
import NodeType from '../../../../proptypes/Node';
import actions from '../../../../actions';
import i18n from '../../../../languages';

const ControlsTagsLocationDelete = React.forwardRef((props, ref) => {
  const {
    deleteTag,
    node,
    tag,
    callback = null,
  } = props;

  const [isWaiting, setIsWaiting] = useState(false);

  return (
    <IconButton
      edge="end"
      // Untied, not deleted: the location stays for everybody else.
      aria-label={i18n.t('actions:remove')}
      ref={ref}
      onClick={() => {
        setIsWaiting(true);
        deleteTag(node, tag)
          .then(() => {
            setIsWaiting(false);
            if (callback) {
              callback();
            }
          })
          .catch((err) => {
            setIsWaiting(false);
            console.error(err);
          });
      }}
      size="large"
    >
      {!isWaiting && <RemoveIcon />}
      {isWaiting && <CircularProgress size={20} />}
    </IconButton>
  );
});

// An icon alone: in a list's row it stays over the row's end, inside the
// row's hover, as an IconButton does (styles/index.js, MuiListItem).
ControlsTagsLocationDelete.iconAction = true;

ControlsTagsLocationDelete.propTypes = {
  deleteTag: PropTypes.func.isRequired,
  node: NodeType.isRequired,
  tag: TagType.isRequired,
  callback: PropTypes.func,
};

const mapStateToProps = () => {
  return {};
};

const mapDispatchToProps = (dispatch) => {
  return {
    deleteTag: (node, tag) => {
      return dispatch(actions.locationsGraph.deleteItem(node)(tag));
    },
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(ControlsTagsLocationDelete);
