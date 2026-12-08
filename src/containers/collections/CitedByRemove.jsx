import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';

import MoreVertIcon from '@mui/icons-material/MoreVert';
import RemoveIcon from '@mui/icons-material/PlaylistRemoveOutlined';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import utils from '../../utils';
import collectionKinds from '../../utils/collectionKinds';
import DialogConfirm from '../../components/DialogConfirm';
import MenuItemLabel from '../../components/MenuItemLabel';

// Whether a post that cites another, in the other's Cited by, is a
// collection the viewer may take the other out of: it is theirs, as its
// author (roadmap row 66, decision 54; the server's own rule).
export const canTakeOut = (viewer, citing, cited) => {
  return Boolean(viewer && viewer.id && cited && cited.author &&
    cited.author.id === viewer.id && collectionKinds.of(citing));
};

// A collection's row in its author's post's Cited by: a ⋮ with Remove from
// collection, asked first as on the collection's page, so that it is done
// without opening the collection. Then the row goes.
const CitedByRemove = ({ collection, post, onRemoved }) => {
  const dispatch = useDispatch();
  const [anchor, setAnchor] = useState(null);
  const [asking, setAsking] = useState(false);
  const ns = utils.node.getNamespace(collection);

  const remove = () => {
    setAsking(false);
    apis[ns].deleteItemFrom(collection.id, post.id).then(() => {
      dispatch(actions.app.alert.success(i18n.t(`${ns}:remove.removed`)));
      onRemoved(collection);
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${ns}:remove.failed`)));
    });
  };

  return (
    <>
      <IconButton
        edge="end"
        aria-label={i18n.t('actions:more')}
        aria-haspopup="menu"
        onClick={(event) => { setAnchor(event.currentTarget); }}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => { setAnchor(null); }}>
        <MenuItem
          onClick={() => {
            setAnchor(null);
            setAsking(true);
          }}
        >
          <MenuItemLabel icon={<RemoveIcon fontSize="small" />}>
            {i18n.t(`${ns}:remove.menu`)}
          </MenuItemLabel>
        </MenuItem>
      </Menu>
      <DialogConfirm
        open={asking}
        onClose={() => { setAsking(false); }}
        onConfirm={remove}
        title={i18n.t(`${ns}:remove.title`)}
        message={i18n.t(`${ns}:remove.message`)}
        confirm={i18n.t(`${ns}:remove.confirm`)}
      />
    </>
  );
};

CitedByRemove.propTypes = {
  // The collection citing the post.
  collection: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.string,
  }).isRequired,
  // The post it is cited by, the viewer's own.
  post: PropTypes.shape({ id: PropTypes.number.isRequired }).isRequired,
  onRemoved: PropTypes.func.isRequired,
};

export default CitedByRemove;
