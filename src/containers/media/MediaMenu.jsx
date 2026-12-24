import React from 'react';
import PropTypes from 'prop-types';

import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/EditOutlined';
import RemoveIcon from '@mui/icons-material/PlaylistRemoveOutlined';
import TagPeopleIcon from '@mui/icons-material/PersonAddOutlined';
import CaptionsIcon from '@mui/icons-material/ClosedCaptionOutlined';
import ActivityIcon from '@mui/icons-material/BarChartOutlined';
import RepliesIcon from '@mui/icons-material/ForumOutlined';
import ReportIcon from '@mui/icons-material/FlagOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import RecordIcon from '@mui/icons-material/RadioButtonChecked';

import MenuItemLabel from '../../components/MenuItemLabel';

import permissions from '../../permissions/medium';
import utils from '../../utils';

import ControlNotificationSub from '../controls/medium/NotificationSub';
import ControlReplyAccess from '../controls/medium/ReplyAccess';
import ControlContentWarning from '../controls/medium/ContentWarning';
import warnings from '../../utils/warnings';
import ControlDelete from '../controls/Delete';
import ControlPin from '../controls/medium/Pin';
import useMute from '../controls/useMute';
import useFilterPost from '../wordFilters/useFilterPost';
import ControlBlockFromOwner from '../controls/BlockFromOwner';
import ControlSave from '../controls/medium/Save';
import { DownloadMenuItem, DownloadSwitchMenuItem } from '../controls/medium/Download';
import ControlAudioCover from '../controls/medium/AudioCover';
import PostActivity from '../activity/PostActivity';
import useReport from '../reports/useReport';
import useAddToCollection from '../collections/useAddToCollection';
import useRemoveFromCollection from '../collections/useRemoveFromCollection';
import DialogConfirm from '../../components/DialogConfirm';
import useAddLocation from '../locations/useAddLocation';
import useArrange from '../collections/useArrange';
import useCollectionPin from '../collections/useCollectionPin';
import TagPeopleDialog from './TagPeopleDialog';
import VideoCaptionsDialog from './VideoCaptionsDialog';

import PersonType from '../../proptypes/Person';
import MediumType from '../../proptypes/Medium';
import i18n from '../../languages';

const { withRef } = utils.component;
const {
  getNamespace,
  getURL,
  // isLikeable,
  isCommentable,
  isSubscribable,
} = utils.node;

const NotificationSubActionWithRef = withRef(ControlNotificationSub);
const DeleteActionWithRef = withRef(ControlDelete);

const MediaMenu = ({
  medium,
  viewer,
  handleEdit,
  inline = false,
  record = null,
}) => {
  const [menuAnchorEl, setAnchorEl] = React.useState(null);
  const [isTagging, setIsTagging] = React.useState(false);
  const [isCaptioning, setIsCaptioning] = React.useState(false);
  // Remove from collection, asked first (the user, 2026-12-07).
  const [isRemoving, setIsRemoving] = React.useState(false);
  const [isSettingReplies, setIsSettingReplies] = React.useState(false);
  const [isSettingWarning, setIsSettingWarning] = React.useState(false);
  const [isShowingActivity, setIsShowingActivity] = React.useState(false);

  const handleOpenMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const canEdit = permissions.canEdit(viewer, medium);
  // A video of this server's, not a GIF made a clip (roadmap row 231).
  const canCaptions = canEdit && Boolean(medium.video) && !medium.video.loop &&
    !medium.audio && !utils.federation.isRemote(medium);
  // Who can reply is the post's own setting, changed by whoever may edit
  // the post.
  // Not on a reply, which follows the post at the top of its thread.
  const canSetReplies = canEdit && isCommentable(medium) && !medium.rootId;
  // Its content warning (row 122), for whoever may edit it, on a post made
  // here, and not one the administrators gave; or for a site administrator,
  // as a moderator, on any post (phase 4).
  const warning = warnings.of(medium);
  const canSetWarning = permissions.canSetWarning(viewer, medium);
  const moderating = permissions.isWarningModerator(viewer, medium);
  // Pinning is the profile's: the server says whether this viewer may.
  const canPin = Boolean(medium.authorized && medium.authorized.pin);
  // Whoever runs the group it is in, or a site administrator, may block
  // its writer from there.
  const canBlockFromOwner = Boolean(medium.authorized && medium.authorized.blockFromOwner);
  // Whoever wrote it, unless it is the viewer (roadmap row 133).
  const mute = useMute(viewer, medium.author);
  const report = useReport(viewer, medium);
  // Put in one of the viewer's word filters (row 211).
  const filter = useFilterPost(viewer, medium);
  // Put in one of the viewer's collections (roadmap row 66).
  const collect = useAddToCollection(viewer, medium);
  // Or in one of their timelines, at its own date (decision 57).
  const toTimeline = useAddToCollection(viewer, medium, 'timeline');
  // Out of the collection whose page it is shown on.
  const takeOut = useRemoveFromCollection(viewer, medium);
  // Tie it to a location; its Locations card shows once it has one.
  const locate = useAddLocation(viewer, medium);
  // A collection's posts dragged into a new order.
  const arrange = useArrange(viewer, medium);
  // A collection pinned first in its profile's Collections tab.
  const collectionPin = useCollectionPin(viewer, medium);
  // Who is in a photo or a video is its author's to say (roadmap row 103).
  const canTagPeople = Boolean(viewer && medium.author && medium.author.id === viewer.id) &&
    ['photos', 'videos'].includes(getNamespace(medium)) && !utils.federation.isRemote(medium);

  // Somebody who may do nothing else here may still report it, so the
  // menu is drawn for them too.
  // Always drawn for a post: its activity is there for anybody who can
  // see it.

  return (
    <>
      <IconButton
        aria-owns={menuAnchorEl ? `medium-card-menu-${medium.id}` : undefined}
        aria-haspopup="true"
        aria-label={i18n.t('actions:more')}
        onClick={handleOpenMenu}
        size="large"
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        id={`medium-menu-${medium.id}`}
        anchorEl={menuAnchorEl}
        keepMounted
        open={Boolean(menuAnchorEl)}
        onClose={handleClose}
      >
        {utils.federation.isRemote(medium) && utils.federation.pageOf(medium) &&
          <MenuItem
            component="a"
            href={utils.federation.pageOf(medium)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClose}
          >
            <MenuItemLabel icon={<OpenInNewIcon fontSize="small" />}>
              {i18n.t('federation:remote.viewOriginal', { domain: utils.federation.domainOf(medium) })}
            </MenuItemLabel>
          </MenuItem>}
        {handleEdit && !utils.federation.isRemote(medium) &&
          <MenuItem
            onClick={() => {
              handleEdit();
              handleClose();
            }}
            disabled={!canEdit}
          >
            <MenuItemLabel icon={<EditIcon fontSize="small" />}>
              {i18n.t('actions:edit')}
            </MenuItemLabel>
          </MenuItem>}
        {arrange.canArrange &&
          <MenuItem
            onClick={() => {
              handleClose();
              arrange.open();
            }}
          >
            <MenuItemLabel icon={arrange.icon}>
              {i18n.t('collections:arrange.menu')}
            </MenuItemLabel>
          </MenuItem>}
        {/* A timeline's Record, or Change what it gathers (roadmap row
            220), from its page. */}
        {record &&
          <MenuItem
            onClick={() => {
              handleClose();
              record.open();
            }}
          >
            <MenuItemLabel icon={<RecordIcon fontSize="small" color="error" />}>
              {record.label}
            </MenuItemLabel>
          </MenuItem>}
        {canEdit && medium.audio && !utils.federation.isRemote(medium) &&
          <ControlAudioCover medium={medium} onDone={handleClose} />}
        {/* A video's caption files, made elsewhere (roadmap row 231). */}
        {canCaptions &&
          <MenuItem
            onClick={() => {
              handleClose();
              setIsCaptioning(true);
            }}
          >
            <MenuItemLabel icon={<CaptionsIcon fontSize="small" />}>
              {i18n.t('videos:captions.title')}
            </MenuItemLabel>
          </MenuItem>}
        {canTagPeople &&
          <MenuItem
            onClick={() => {
              handleClose();
              setIsTagging(true);
            }}
          >
            <MenuItemLabel icon={<TagPeopleIcon fontSize="small" />}>
              {i18n.t('peopleTags:menu')}
            </MenuItemLabel>
          </MenuItem>}
        {isSubscribable(medium) &&
          <NotificationSubActionWithRef
            medium={medium}
            isSubscribedByViewer={medium.isSubscribedByViewer}
            key={`medium-notification-${medium.id}`}
          />}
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
          medium={medium}
          onDone={handleClose}
          key={`post-save-${medium.id}`}
        />
        <DownloadMenuItem
          node={medium}
          onDone={handleClose}
          key={`medium-download-${medium.id}`}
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
        {takeOut.canRemove &&
          <MenuItem
            disabled={takeOut.waiting}
            onClick={() => {
              handleClose();
              setIsRemoving(true);
            }}
          >
            <MenuItemLabel icon={<RemoveIcon fontSize="small" />}>
              {takeOut.label}
            </MenuItemLabel>
          </MenuItem>}
        {locate.canAdd &&
          <MenuItem
            onClick={() => {
              handleClose();
              locate.open();
            }}
          >
            <MenuItemLabel icon={locate.icon}>
              {i18n.t('locations:add.menu')}
            </MenuItemLabel>
          </MenuItem>}
        {canPin &&
          <ControlPin
            medium={medium}
            onDone={handleClose}
            key={`medium-pin-${medium.id}`}
          />}
        {collectionPin.canPin &&
          <MenuItem
            disabled={collectionPin.waiting}
            onClick={() => {
              handleClose();
              collectionPin.toggle();
            }}
          >
            <MenuItemLabel icon={collectionPin.icon}>
              {collectionPin.label}
            </MenuItemLabel>
          </MenuItem>}
        {canEdit &&
          <DownloadSwitchMenuItem
            medium={medium}
            onDone={handleClose}
            key={`medium-download-switch-${medium.id}`}
          />}
        {canSetReplies &&
          <MenuItem
            onClick={() => {
              handleClose();
              setIsSettingReplies(true);
            }}
          >
            <MenuItemLabel icon={<RepliesIcon fontSize="small" />}>
              {i18n.t('replies:access.menu')}
            </MenuItemLabel>
          </MenuItem>}
        {canSetWarning &&
          <MenuItem
            onClick={() => {
              handleClose();
              setIsSettingWarning(true);
            }}
          >
            <MenuItemLabel icon={warnings.iconOf(warning.kind, { fontSize: 'small' })}>
              {i18n.t('warnings:label')}
            </MenuItemLabel>
          </MenuItem>}
        {canBlockFromOwner &&
          <ControlBlockFromOwner
            node={medium}
            onDone={handleClose}
            key={`medium-block-from-owner-${medium.id}`}
          />}
        {mute.canMute &&
          <MenuItem
            key={`medium-mute-${medium.id}`}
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
        <DeleteActionWithRef
          node={medium}
          key={`medium-delete-${medium.id}`}
          redirect={inline ? '' : getURL(medium.owner)}
          component="menuitem"
          confirmMessage={i18n.t('media:confirm.delete')}
        />
      </Menu>
      {report.dialog}
      {collect.dialog}
      {toTimeline.dialog}
      {locate.dialog}
      {arrange.dialog}
      {mute.dialog}
      {filter.dialog}
      <PostActivity
        post={medium}
        open={isShowingActivity}
        onClose={() => {
          setIsShowingActivity(false);
        }}
      />
      {canSetReplies &&
        <ControlReplyAccess
          medium={medium}
          open={isSettingReplies}
          onClose={() => {
            setIsSettingReplies(false);
          }}
        />}
      {canSetWarning &&
        <ControlContentWarning
          medium={medium}
          moderator={moderating}
          open={isSettingWarning}
          onClose={() => {
            setIsSettingWarning(false);
          }}
        />}
      {takeOut.canRemove &&
        <DialogConfirm
          open={isRemoving}
          onClose={() => { setIsRemoving(false); }}
          onConfirm={() => {
            setIsRemoving(false);
            takeOut.remove();
          }}
          title={takeOut.confirmTitle}
          message={takeOut.confirmMessage}
          confirm={takeOut.confirmLabel}
        />}
      {canCaptions &&
        <VideoCaptionsDialog
          medium={medium}
          open={isCaptioning}
          onClose={() => {
            setIsCaptioning(false);
          }}
        />}
      {canTagPeople &&
        <TagPeopleDialog
          medium={medium}
          open={isTagging}
          onClose={() => {
            setIsTagging(false);
          }}
        />}
    </>
  );
};

MediaMenu.propTypes = {
  medium: MediumType.isRequired,
  viewer: PersonType.isRequired,
  handleEdit: PropTypes.func,
  inline: PropTypes.bool,
  // A timeline's Record from its page: { label, open }.
  record: PropTypes.shape({
    label: PropTypes.string.isRequired,
    open: PropTypes.func.isRequired,
  }),
};

export default MediaMenu;
