import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import {
  Link as RouterLink, useLocation, useNavigate, useParams,
} from 'react-router-dom';

import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import CopyIcon from '@mui/icons-material/ContentCopyOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import EditIcon from '@mui/icons-material/EditOutlined';
import PinIcon from '@mui/icons-material/AddHomeOutlined';
import UnpinIcon from '@mui/icons-material/HomeOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';

import FeedCustomBrowse from '../feed/Custom';
import FeedDialog from './FeedDialog';
import useFeed from './useFeed';
import { ShareButton } from '../controls/Share';
import DialogConfirm from '../../components/DialogConfirm';
import MenuItemLabel from '../../components/MenuItemLabel';
import CustomFeedIcon from '../../components/CustomFeedIcon';
import Progress from '../../components/Progress';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';
import customFeeds from '../../utils/customFeeds';
import utils from '../../utils';
import PageColumn from '../../components/PageColumn';

const { getActorName, getURL } = utils.node;

// A custom feed's own page: what it is called, whose it is, what it shows in
// a sentence, and then the posts.
//
// Anybody who can see the feed can add it to their home page and copy it.
// Its owner can change it, in the form's dialog, and delete it. A copy opens
// with its form, to be made one's own; so does the feed reached by the old
// address of its edit page (FeedsMoved.jsx). The posts are the reader's own view of
// it: a feed of somebody else's shows only what the reader could see anyway.
const CustomFeedRead = ({
  viewer,
  alertSuccess,
  alertError,
}) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { feed, isMissing, reload } = useFeed(customFeeds.idOf(id));
  // The feed whose form is open, or 0.
  const [editingId, setEditingId] = useState(location.state && location.state.edit ?
    customFeeds.idOf(id) :
    0);

  // Reached by an older address, or by its id alone: shown at its own, as
  // it is shared and as search engines are told (roadmap row 176).
  // Only once the feed read is the one asked for: just after a copy is
  // opened, the one copied is still here for a moment, and would lead back.
  useEffect(() => {
    if (feed && feed.id === customFeeds.idOf(id) && `/feeds/${id}` !== customFeeds.urlOf(feed)) {
      navigate(customFeeds.urlOf(feed), { replace: true });
    }
  }, [feed, id]);
  const [waiting, setWaiting] = useState(false);
  // The menu at the card's head, and the question before Delete.
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isMissing) {
    return (
      <Typography variant="body1" sx={{ p: 2 }}>
        {i18n.t('customFeeds:read.notFound')}
      </Typography>
    );
  }

  if (!feed) {
    return <Progress />;
  }

  const authorized = feed.authorized || {};
  const isOwn = Boolean(feed.owner) && feed.owner.id === viewer.id;

  const failed = (response) => {
    const data = (response.response && response.response.data) || {};
    const reason = data.error || '';

    alertError(i18n.t(i18n.exists(`customFeeds:form.errors.${reason}`) ?
      `customFeeds:form.errors.${reason}` :
      'customFeeds:prompts.failed'));
  };

  const handlePin = () => {
    setWaiting(true);
    api.customFeeds.editPinned(feed, !feed.isPinned).then(() => {
      alertSuccess(i18n.t(feed.isPinned ? 'customFeeds:prompts.unpinned' : 'customFeeds:prompts.pinned'));
      return reload();
    }).catch(failed).finally(() => {
      setWaiting(false);
    });
  };

  const handleCopy = () => {
    setWaiting(true);
    const name = i18n.t('customFeeds:copyOf', { name: feed.name }).slice(0, 100);

    api.customFeeds.copy(feed, name).then((result) => {
      alertSuccess(i18n.t('customFeeds:prompts.copied'));
      setEditingId(result.data.id);
      navigate(customFeeds.urlOf(result.data));
    }).catch(failed).finally(() => {
      setWaiting(false);
    });
  };

  // The second button: Edit for whoever may edit it, Copy for anybody
  // else; what is left goes in the menu.
  const main = (authorized.edit && 'edit') || (authorized.copy && 'copy') || '';
  const inMenu = {
    copy: Boolean(authorized.copy) && main !== 'copy',
    delete: Boolean(authorized.delete),
  };

  const handleDelete = () => {
    setWaiting(true);
    api.customFeeds.deleteItem(feed).then(() => {
      alertSuccess(i18n.t('customFeeds:prompts.deleted'));
      navigate(`${getURL(viewer)}feeds`);
    }).catch((response) => {
      failed(response);
      setWaiting(false);
    });
  };

  return (
    <>
      <Helmet>
        <title>{feed.name}</title>
      </Helmet>
      <PageColumn>
        <Card sx={{ mb: 2 }}>
          <CardHeader
            avatar={
              <Avatar>
                <CustomFeedIcon name={feed.icon} />
              </Avatar>
              }
            title={feed.name}
            // One line on a mobile: its owner sees who can see it, as
            // in the list; anybody else, whose feed it is.
            subheader={isOwn ? i18n.t(`customFeeds:access.${feed.access}`) : feed.owner &&
            <>
              {`${i18n.t('customFeeds:list.by', { name: '' }).trim()} `}
              <Link component={RouterLink} to={getURL(feed.owner)} underline="hover">
                {getActorName(feed.owner)}
              </Link>
            </>}
            slotProps={{
              title: { variant: 'h5', component: 'h1' },
              subheader: { noWrap: true },
            }}
            action={
              <>
                {customFeeds.isShared(feed) && <ShareButton what={customFeeds.toShare(feed)} />}
                {(inMenu.copy || inMenu.delete) &&
                <IconButton
                  aria-label={i18n.t('actions:more')}
                  onClick={(event) => { setMenuAnchor(event.currentTarget); }}
                >
                  <MoreVertIcon />
                </IconButton>}
              </>
            }
          />
          <CardContent sx={{ pt: 0 }}>
            <Stack spacing={2}>
              {feed.body &&
              <Typography variant="body1">
                {feed.body}
              </Typography>}
              <Typography variant="body2" color="textSecondary">
                {customFeeds.summary(feed.definition, i18n.t.bind(i18n), {
                  names: customFeeds.namesOf(feed.references),
                  isOwn,
                })}
              </Typography>
            </Stack>
          </CardContent>
          {/* What can be done with the feed, at the foot of its card: two
              buttons at most, full width (AGENTS.md, rule 2), On your home
              and Edit for its owner, Copy for anybody else; the rest is in
              the menu at its head. Nothing there for one who may do none
              of it. */}
          {(authorized.pin || main) &&
          <CardActions>
            {authorized.pin &&
            <Button
              fullWidth
              variant={feed.isPinned ? 'outlined' : 'contained'}
              startIcon={feed.isPinned ? <UnpinIcon /> : <PinIcon />}
              disabled={waiting}
              onClick={handlePin}
            >
              {i18n.t(feed.isPinned ? 'customFeeds:actions.unpin' : 'customFeeds:actions.pin')}
            </Button>}
            {main === 'edit' &&
            <Button
              fullWidth
              color="inherit"
              startIcon={<EditIcon />}
              aria-haspopup="dialog"
              onClick={() => { setEditingId(feed.id); }}
            >
              {i18n.t('customFeeds:actions.edit')}
            </Button>}
            {main === 'copy' &&
            <Button
              fullWidth
              color="inherit"
              startIcon={<CopyIcon />}
              disabled={waiting}
              onClick={handleCopy}
            >
              {i18n.t('customFeeds:actions.copy')}
            </Button>}
          </CardActions>}
          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={() => { setMenuAnchor(null); }}
          >
            {inMenu.copy &&
            <MenuItem
              disabled={waiting}
              onClick={() => {
                setMenuAnchor(null);
                handleCopy();
              }}
            >
              <MenuItemLabel icon={<CopyIcon fontSize="small" />}>
                {i18n.t('customFeeds:actions.copy')}
              </MenuItemLabel>
            </MenuItem>}
            {inMenu.delete &&
            <MenuItem
              disabled={waiting}
              onClick={() => {
                setMenuAnchor(null);
                setConfirmDelete(true);
              }}
            >
              <MenuItemLabel icon={<DeleteIcon fontSize="small" />} danger>
                {i18n.t('customFeeds:actions.delete')}
              </MenuItemLabel>
            </MenuItem>}
          </Menu>
          <DialogConfirm
            open={confirmDelete}
            onClose={() => { setConfirmDelete(false); }}
            onConfirm={handleDelete}
            title={i18n.t('customFeeds:delete.title')}
            message={i18n.t('customFeeds:delete.message')}
            confirm={i18n.t('customFeeds:delete.confirm')}
            dismiss={i18n.t('customFeeds:delete.dismiss')}
          />
        </Card>
        {/* Keyed by when it was last changed, so that a feed just edited
            is read again from the top. */}
        <FeedCustomBrowse key={`feed-${feed.id}-${feed.updatedAt}`} feed={feed} />
      </PageColumn>
      {editingId > 0 && editingId === feed.id && authorized.edit &&
        <FeedDialog
          feedId={feed.id}
          onClose={() => { setEditingId(0); }}
          onSaved={() => {
            setEditingId(0);
            reload();
          }}
        />}
    </>
  );
};

CustomFeedRead.propTypes = {
  viewer: PropTypes.object.isRequired,
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
};

const mapStateToProps = (state) => {
  return {
    viewer: state.session.viewer,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    alertSuccess: (message) => {
      return dispatch(actions.app.alert.success(message));
    },
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(CustomFeedRead);
