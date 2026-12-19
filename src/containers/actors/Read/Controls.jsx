import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import IconButton from '@mui/material/IconButton';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import ReportIcon from '@mui/icons-material/FlagOutlined';
import SpamIcon from '@mui/icons-material/ReportGmailerrorredOutlined';
import RefuseIcon from '@mui/icons-material/BlockOutlined';
import MenuItemLabel from '../../../components/MenuItemLabel';
import ControlBlock from '../../controls/Block';
import useMute from '../../controls/useMute';
import useBlockServer from '../../controls/useBlockServer';
import ControlFeature from '../../controls/Feature';
import { ShareMenuItem, ofNode } from '../../controls/Share';
import useReport from '../../reports/useReport';
import useAddLocation from '../../locations/useAddLocation';
import useRemoveAsSpam from '../../moderation/useRemoveAsSpam';
import useRefuseAccount from '../../moderation/useRefuseAccount';

import ActorType from '../../../proptypes/Actor';
import PersonType from '../../../proptypes/Person';
import utils from '../../../utils';
import i18n from '../../../languages';
import perms from '../../../permissions/actor';
import LinkBehavior from '../../../components/LinkBehavior';

const { node } = utils;

const ActorsReadControls = ({
  actor,
  isAuthenticated = false,
  viewer,
  onChanged = null,
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [featured, setFeatured] = useState(Boolean(actor.featuredAt));

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleOpen = (event) => {
    const { currentTarget } = event;
    setAnchorEl(currentTarget);
  };

  const showBlock = isAuthenticated && perms.canBlock(actor, viewer);
  const mute = useMute(isAuthenticated ? viewer : null, actor, () => {
    if (onChanged) {
      onChanged();
    }
  });
  // Its server, for a profile on the fediverse (roadmap row 152).
  const server = useBlockServer(isAuthenticated ? viewer : null, actor, onChanged);
  const showEdit = perms.canEdit(actor);
  const showFeature = isAuthenticated && perms.canFeature(actor, viewer);
  const report = useReport(viewer, actor);
  // Where it is; its Locations card shows once it has one.
  const locate = useAddLocation(isAuthenticated ? viewer : null, actor);
  // An administrator removing spam at once (roadmap row 102), then the
  // page read again, which finds it gone.
  const spam = useRemoveAsSpam(viewer, actor, onChanged);
  // An administrator refusing a profile from another network for the
  // whole site, which removes it: the page is then left for home.
  const navigate = useNavigate();
  const refuse = useRefuseAccount(viewer, actor, () => { navigate('/'); });

  return (
    <>
      <IconButton
        aria-label={i18n.t('actions:more')}
        aria-owns={anchorEl ? 'long-menu' : null}
        aria-haspopup="true"
        onClick={handleOpen}
        size="large"
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        id="long-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        // No height of its own: a profile's menu is a few items, and an
        // administrator's (with Remove as spam) were cut short by one, behind
        // a scrollbar.
        slotProps={{
          paper: {
            style: {
              minWidth: 200,
            },
          },
        }}
      >
        <ShareMenuItem
          what={ofNode(actor)}
          onDone={handleClose}
          key="actor-share"
        />
        {showBlock &&
          <ControlBlock
            actor={actor}
            key="actor-socialgraph-block"
            component="menuitem"
            onChange={() => {
              handleClose();
              if (onChanged) {
                onChanged();
              }
            }}
          />}
        {mute.canMute &&
          <MenuItem
            key="actor-socialgraph-mute"
            onClick={() => {
              handleClose();
              mute.toggle();
            }}
          >
            <MenuItemLabel icon={mute.icon}>
              {mute.label}
            </MenuItemLabel>
          </MenuItem>}
        {server.canBlock &&
          <MenuItem
            key="actor-block-server"
            onClick={() => {
              handleClose();
              server.ask();
            }}
          >
            <MenuItemLabel icon={server.icon}>
              {server.label}
            </MenuItemLabel>
          </MenuItem>}
        {showFeature &&
          <ControlFeature
            actor={actor}
            featured={featured}
            onFeatured={setFeatured}
            key="actor-featured"
          />}
        {locate.canAdd &&
          <MenuItem
            key="actor-add-location"
            onClick={() => {
              handleClose();
              locate.open();
            }}
          >
            <MenuItemLabel icon={locate.icon}>
              {i18n.t('locations:add.menu')}
            </MenuItemLabel>
          </MenuItem>}
        {showEdit &&
          <MenuItem
            key={`actor-edit-${actor.id}`}
            component={LinkBehavior}
            href={`${node.getKindURL(actor)}settings`}
          >
            <MenuItemLabel icon={<SettingsIcon fontSize="small" />}>
              {i18n.t('commons:settings')}
            </MenuItemLabel>
          </MenuItem>}
        {/* No delete here. It deleted a whole profile behind a generic
            "Are you sure?", routing around the Danger zone card that states
            what is destroyed, what is recoverable and by when — so the
            ceremony there was decorative while this existed. Deleting a
            profile is now a deliberate trip to settings. */}
        {report.canReport &&
          <MenuItem
            onClick={() => {
              handleClose();
              report.open();
            }}
          >
            <MenuItemLabel icon={<ReportIcon fontSize="small" />}>
              {i18n.t('abuseReports:report')}
            </MenuItemLabel>
          </MenuItem>}
        {spam.canRemove &&
          <MenuItem
            onClick={() => {
              handleClose();
              spam.open();
            }}
          >
            <MenuItemLabel icon={<SpamIcon fontSize="small" />}>
              {i18n.t('abuseReports:spam.action')}
            </MenuItemLabel>
          </MenuItem>}
        {refuse.canRefuse &&
          <MenuItem
            onClick={() => {
              handleClose();
              refuse.open();
            }}
          >
            <MenuItemLabel icon={<RefuseIcon fontSize="small" />}>
              {i18n.t('abuseReports:refuse.action')}
            </MenuItemLabel>
          </MenuItem>}
      </Menu>
      {mute.dialog}
      {server.dialog}
      {report.dialog}
      {locate.dialog}
      {spam.dialog}
      {refuse.dialog}
    </>
  );
};

ActorsReadControls.propTypes = {
  // Told when the profile has changed, as by blocking, to read it again.
  onChanged: PropTypes.func,
  actor: ActorType,
  isAuthenticated: PropTypes.bool,
  viewer: PersonType.isRequired,
};

export default ActorsReadControls;
