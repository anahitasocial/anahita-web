import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/EditOutlined';
import ActivityIcon from '@mui/icons-material/BarChartOutlined';
import ReportIcon from '@mui/icons-material/FlagOutlined';

import MenuItemLabel from '../../components/MenuItemLabel';

import utils from '../../utils';
import i18n from '../../languages';

import ControlNotificationSub from '../controls/medium/NotificationSub';
import ControlDelete from '../controls/Delete';
import ViewPostMenuItem from '../controls/medium/View';
import ControlPin from '../controls/medium/Pin';
import ControlSave from '../controls/medium/Save';
import { DownloadMenuItem } from '../controls/medium/Download';
import PostActivity from '../activity/PostActivity';
import ControlFollow from '../controls/Follow';
import ControlBlockFromOwner from '../controls/BlockFromOwner';
import useMute from '../controls/useMute';
import useFilterPost from '../wordFilters/useFilterPost';
import useReport from '../reports/useReport';
import useAddToCollection from '../collections/useAddToCollection';

import PersonType from '../../proptypes/Person';
import NodeType from '../../proptypes/Node';
import permissions from '../../permissions';

const { withRef } = utils.component;
const {
  isSubscribable,
  getURL,
} = utils.node;

const FollowActionWithRef = withRef(ControlFollow);
const NotificationSubActionWithRef = withRef(ControlNotificationSub);
const DeleteActionWithRef = withRef(ControlDelete);

const FeedItemMenu = ({
  node,
  viewer,
}) => {
  const [menuAnchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const [isShowingActivity, setIsShowingActivity] = useState(false);

  const handleOpenMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const { id } = node;
  const canSubscribe = node.id && isSubscribable(node);
  const canFollow = permissions.actor.canFollow(node.owner, viewer);
  // Whether the viewer may edit and remove the post is the server's
  // answer, sent with it in the feed as on its own page.
  const canEdit = permissions.medium.canEdit(viewer, node);
  const canDelete = permissions.medium.canDelete(viewer, node);
  const canPin = Boolean(node.authorized && node.authorized.pin);
  // Whoever runs the group it is in may block its writer from there.
  const canBlockFromOwner = Boolean(node.authorized && node.authorized.blockFromOwner);
  // Whoever wrote it, unless it is the viewer (roadmap row 133).
  const mute = useMute(viewer, node.author);
  const report = useReport(viewer, node);
  // Put in one of the viewer's word filters (row 211).
  const filter = useFilterPost(viewer, node);
  // Put in one of the viewer's collections (roadmap row 66).
  const collect = useAddToCollection(viewer, node);
  // Or in one of their timelines, at its own date (decision 57).
  const toTimeline = useAddToCollection(viewer, node, 'timeline');

  return (
    <>
      <IconButton
        aria-owns={menuAnchorEl ? `node-card-menu-${id}` : undefined}
        aria-haspopup="true"
        aria-label={i18n.t('actions:more')}
        onClick={handleOpenMenu}
        size="large"
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        id={`node-menu-${id}`}
        anchorEl={menuAnchorEl}
        keepMounted
        open={Boolean(menuAnchorEl)}
        onClose={handleClose}
      >
        <ViewPostMenuItem post={node} onDone={handleClose} key={`feed-view-${id}`} />
        {canFollow &&
          <FollowActionWithRef
            actor={node.owner}
            component="menuitem"
            key={`feed-follow-${id}`}
          />}
        {canSubscribe &&
          <NotificationSubActionWithRef
            medium={node}
            isSubscribedByViewer={node.isSubscribedByViewer}
            key={`feed-notification-${id}`}
          />}
        {/* Editing is done on the post's own page, which is opened with
            its form already up. */}
        {canEdit &&
          <MenuItem
            onClick={() => {
              handleClose();
              navigate(`${getURL(node)}?edit=1`);
            }}
          >
            <MenuItemLabel icon={<EditIcon fontSize="small" />}>
              {i18n.t('actions:edit')}
            </MenuItemLabel>
          </MenuItem>}
        <MenuItem
          onClick={() => {
            handleClose();
            setIsShowingActivity(true);
          }}
        >
          <MenuItemLabel icon={<ActivityIcon fontSize="small" />}>
            {i18n.t('media:activity.title')}
          </MenuItemLabel>
        </MenuItem>
        <ControlSave
          medium={node}
          onDone={handleClose}
          key={`post-save-${node.id}`}
        />
        <DownloadMenuItem
          node={node}
          onDone={handleClose}
          key={`feed-download-${node.id}`}
        />
        {[collect, toTimeline].map((each) => {
          return each.canAdd &&
            <MenuItem
              key={each.label}
              onClick={() => {
                handleClose();
                each.open();
              }}
            >
              <MenuItemLabel icon={each.icon}>
                {each.label}
              </MenuItemLabel>
            </MenuItem>;
        })}
        {canPin &&
          <ControlPin
            medium={node}
            onDone={handleClose}
            key={`feed-pin-${id}`}
          />}
        {canBlockFromOwner &&
          <ControlBlockFromOwner
            node={node}
            onDone={handleClose}
            key={`feed-block-from-owner-${id}`}
          />}
        {mute.canMute &&
          <MenuItem
            key={`feed-mute-${id}`}
            onClick={() => {
              handleClose();
              mute.toggle();
            }}
          >
            <MenuItemLabel icon={mute.icon}>
              {mute.label}
            </MenuItemLabel>
          </MenuItem>}
        {filter.canFilter &&
          <MenuItem
            key={`feed-filter-${id}`}
            onClick={() => {
              handleClose();
              filter.open();
            }}
          >
            <MenuItemLabel icon={filter.icon}>
              {filter.label}
            </MenuItemLabel>
          </MenuItem>}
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
        {canDelete &&
          <DeleteActionWithRef
            node={node}
            key={`feed-delete-${id}`}
            component="menuitem"
            confirmMessage={i18n.t('media:confirm.delete')}
          />}
      </Menu>
      {report.dialog}
      {collect.dialog}
      {toTimeline.dialog}
      {mute.dialog}
      {filter.dialog}
      <PostActivity
        post={node}
        open={isShowingActivity}
        onClose={() => {
          setIsShowingActivity(false);
        }}
      />
    </>
  );
};

FeedItemMenu.propTypes = {
  node: NodeType.isRequired,
  viewer: PersonType.isRequired,
};

export default FeedItemMenu;
