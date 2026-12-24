import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';

import MenuItemLabel from '../../components/MenuItemLabel';

import actions from '../../actions';
import NodeType from '../../proptypes/Node';
import i18n from '../../languages';
import utils from '../../utils';
import DialogConfirm from '../../components/DialogConfirm';
import { isModerating } from '../../permissions/moderation';
import { EMPTY } from '../../utils/moderation';
import ModerationWhy from '../moderation/ModerationWhy';

const ControlsDelete = React.forwardRef(({
  deleteItem,
  node,
  viewer = null,
  redirect = '',
  component = 'button',
  alertSuccess,
  alertError,
  confirmTitle = i18n.t('prompts:confirm.title'),
  confirmMessage = i18n.t('prompts:confirm.message'),
}, ref) => {
  const [waiting, setWaiting] = useState(false);
  // A moderator deleting what is not theirs is asked why (roadmap row 158).
  const moderating = isModerating(viewer, node);
  const [why, setWhy] = useState(EMPTY);
  const content = moderating ? <ModerationWhy value={why} onChange={setWhy} /> : null;

  const navigate = useNavigate();

  const handleDelete = () => {
    setWaiting(true);
    deleteItem(node, moderating ? why : null)
      .then(() => {
        alertSuccess(i18n.t('prompts:deleted.success'));

        if (redirect !== '') {
          navigate(redirect);
        }
      }).catch((err) => {
        console.error(err);
        alertError(i18n.t('prompts:deleted.error'));
      });
  };

  const label = i18n.t('actions:delete');

  if (component === 'menuitem') {
    return (
      <DialogConfirm
        title={confirmTitle}
        message={confirmMessage}
        content={content}
      >
        <MenuItem
          onClick={handleDelete}
          disabled={waiting}
          aria-label={label}
          ref={ref}
        >
          <MenuItemLabel icon={<DeleteIcon fontSize="small" />} danger>
            {label}
          </MenuItemLabel>
        </MenuItem>
      </DialogConfirm>
    );
  }

  return (
    <DialogConfirm
      title={confirmTitle}
      message={confirmMessage}
      content={content}
    >
      <Button
        onClick={handleDelete}
        disabled={waiting}
        aria-label={label}
        ref={ref}
      >
        {label}
      </Button>
    </DialogConfirm>
  );
});

ControlsDelete.propTypes = {
  deleteItem: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  alertSuccess: PropTypes.func.isRequired,
  node: NodeType.isRequired,
  viewer: PropTypes.shape({
    id: PropTypes.number,
    personType: PropTypes.string,
  }),
  redirect: PropTypes.string,
  component: PropTypes.oneOf(['button', 'menuitem']),
  confirmTitle: PropTypes.string,
  confirmMessage: PropTypes.string,
};

const mapStateToProps = (state) => {
  return { viewer: state.session.viewer };
};

const mapDispatchToProps = (dispatch) => {
  return {
    deleteItem: (node, why) => {
      const namespace = utils.node.getNamespace(node);
      return dispatch(actions[namespace].deleteItem(node, why));
    },
    alertSuccess: (message) => {
      return dispatch(actions.app.alert.success(message));
    },
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(ControlsDelete);
