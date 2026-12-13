import React from 'react';
import PropTypes from 'prop-types';

import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';

// What goes inside a menu's item: an icon, then the words. Every item in
// the menus on posts, replies and feed items is written with it, so they
// line up and none is a bare line of text among ones with icons. Delete
// is `danger`: in red, and the last item of its menu (the user,
// 2026-12-13).
const MenuItemLabel = ({ icon, children, danger = false }) => {
  const sx = danger ? { color: 'error.main' } : undefined;
  return (
    <>
      <ListItemIcon sx={sx}>
        {icon}
      </ListItemIcon>
      <ListItemText sx={sx}>
        {children}
      </ListItemText>
    </>
  );
};

MenuItemLabel.propTypes = {
  // A small icon: <EditIcon fontSize="small" />.
  icon: PropTypes.node.isRequired,
  children: PropTypes.node.isRequired,
  // What cannot be undone, Delete: in red.
  danger: PropTypes.bool,
};

export default MenuItemLabel;
