import React from 'react';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet-async';
import { withStyles } from 'tss-react/mui';

import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import CloseIcon from '@mui/icons-material/Close';
import HomeIcon from '@mui/icons-material/Home';

import PersonType from '../../../proptypes/Person';
import MediumType from '../../../proptypes/Medium';

import RepliesThread from '../../replies/Thread';
import LocationsGadget from '../../locations/Gadget';
import Likes from '../../likes';
import MediaMenu from '../MediaMenu';
import ControlRepost from '../../controls/Repost';
import { ShareAction, ofNode } from '../../controls/Share';
import Lightbox from './Lightbox';
import useAlone from './Lightbox/useAlone';
import hasPicture from './Lightbox/hasPicture';
import MediumForm from '../EditForm';

import i18n from '../../../languages';
import utils from '../../../utils';
import postCounts from '../../../components/PostCounts';
import warnings from '../../../utils/warnings';
import plainText from '../../../utils/plainText';

const { getURL } = utils.node;

const styles = (theme) => {
  return {
    // Room for its first and last buttons' `edge`, which take 12 pixels
    // of it: with 8, Home stood 4 pixels past the screen's edge, and the
    // lightbox scrolled sideways by as much, cut off on the left.
    toolbar: {
      flexShrink: 0,
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(2),
    },
    title: {
      flexGrow: 1,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      marginLeft: theme.spacing(1),
      marginRight: theme.spacing(1),
    },
    position: {
      flexShrink: 0,
      marginRight: theme.spacing(1),
      color: theme.palette.text.secondary,
      fontVariantNumeric: 'tabular-nums',
    },
  };
};

// A post behind a content warning is called by its warning (row 122).
const getTitle = (medium) => {
  const warning = warnings.of(medium);
  if (warnings.has(warning)) {
    return warnings.say(warning, i18n.t.bind(i18n));
  }
  // Its words, not its Markdown: a link's words, not "[…](https://…)".
  return medium.title || plainText(medium.content).substring(0, 60);
};

const MediaStepperView = ({
  classes,
  open,
  handleClose,
  medium,
  current,
  fields,
  index,
  itemCount,
  fileIndex = 0,
  handleFileIndex = null,
  namespace,
  viewer,
  isAuthenticated,
  isFetching,
  isEditing,
  hasNext,
  hasPrev,
  Like = null,
  handleNext,
  handlePrev,
  handleEdit = null,
  handleCancel,
  handleOnChange,
  handleOnSubmit,
}) => {
  const url = getURL(medium);
  const title = getTitle(medium);
  // On a mobile the lightbox has the whole screen, its own bars over the
  // picture (Lightbox/Immersive.jsx); this bar is for a wider screen, the
  // post being edited, or a post with no picture, read as a card.
  const isStacked = useMediaQuery(useTheme().breakpoints.down('md'));
  // The picture alone in the window has no bar either (row 202).
  const {
    alone,
    canAlone,
    toggleAlone,
    closeWith,
  } = useAlone({ medium, editing: isEditing });
  const hasBar = (!isStacked || isEditing || !hasPicture(medium)) && !alone;

  return (
    <Dialog
      open={open}
      onClose={closeWith(handleClose)}
      fullScreen
      aria-labelledby="medium-stepper-title"
    >
      <Helmet>
        <title>
          {title}
        </title>
        <meta name="description" content={plainText(medium.content)} />
      </Helmet>
      {hasBar &&
      <Toolbar className={classes.toolbar} variant="dense">
        <Tooltip title={i18n.t('commons:close')}>
          <IconButton
            aria-label={i18n.t('commons:close')}
            onClick={handleClose}
            edge="start"
            size="large"
          >
            <CloseIcon />
          </IconButton>
        </Tooltip>
        <Typography
          id="medium-stepper-title"
          variant="subtitle1"
          className={classes.title}
        >
          {title}
        </Typography>
        {itemCount > 1 && index > -1 &&
          <Typography variant="body2" className={classes.position}>
            {i18n.t('media:stepper.position', {
              index: index + 1,
              total: itemCount,
            })}
          </Typography>}
        {/* In plain words: "permalink" is a word few people know. */}
        <Button
          component="a"
          href={url}
          variant="outlined"
          size="small"
          sx={{ flexShrink: 0, whiteSpace: 'nowrap', mx: 1 }}
        >
          {i18n.t('media:stepper.viewPost')}
        </Button>
        <Tooltip title={i18n.t('media:stepper.home')}>
          <IconButton
            aria-label={i18n.t('media:stepper.home')}
            component="a"
            href="/"
            edge="end"
            size="large"
          >
            <HomeIcon />
          </IconButton>
        </Tooltip>
      </Toolbar>}
      {hasBar && <Divider />}
      <Lightbox
        medium={medium}
        handleClose={handleClose}
        alone={alone}
        toggleAlone={canAlone ? toggleAlone : null}
        index={index}
        fileIndex={fileIndex}
        handleFileIndex={handleFileIndex}
        editing={isEditing}
        hasNext={hasNext}
        hasPrev={hasPrev}
        handleNext={handleNext}
        handlePrev={handlePrev}
        form={
          <MediumForm
            medium={current}
            fields={fields}
            handleOnChange={handleOnChange}
            handleOnSubmit={handleOnSubmit}
            handleCancel={handleCancel}
            isFetching={isFetching}
          />
        }
        menu={isAuthenticated &&
          <MediaMenu
            medium={medium}
            viewer={viewer}
            handleEdit={handleEdit}
            key={`${namespace}-menu-${medium.id}`}
          />}
        // As on the post's own page; Download is in the menu. No Reply:
        // the Replies tab below has the box.
        actions={!isAuthenticated ? postCounts(medium, { replies: false }) : [
          Like && <Like node={medium} key={`like-${medium.id}`} />,
          // A reply is not passed on without its thread.
          !medium.rootId &&
            <ControlRepost parent={medium} key={`repost-${medium.id}`} />,
          <ShareAction what={ofNode(medium)} key={`share-${medium.id}`} />,
        ]}
        stats={
          <Likes node={medium} key={`likes-${medium.id}`} />
        }
        // The thread of replies, a new one for each post stepped to.
        replies={
          <RepliesThread
            root={medium}
            key={`${namespace}-replies-${medium.id}`}
          />
        }
        locations={
          <LocationsGadget
            node={medium}
            viewer={viewer}
            key={`${namespace}-locations-${medium.id}`}
          />
        }
      />
    </Dialog>
  );
};

MediaStepperView.propTypes = {
  classes: PropTypes.object.isRequired,
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  medium: MediumType.isRequired,
  current: PropTypes.object.isRequired,
  fields: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  itemCount: PropTypes.number.isRequired,
  namespace: PropTypes.string.isRequired,
  viewer: PersonType.isRequired,
  isAuthenticated: PropTypes.bool.isRequired,
  isFetching: PropTypes.bool.isRequired,
  isEditing: PropTypes.bool.isRequired,
  // Which image of a post with several is on show.
  fileIndex: PropTypes.number,
  // Told which image has been swiped to.
  handleFileIndex: PropTypes.func,
  hasNext: PropTypes.bool.isRequired,
  hasPrev: PropTypes.bool.isRequired,
  Like: PropTypes.elementType,
  handleNext: PropTypes.func.isRequired,
  handlePrev: PropTypes.func.isRequired,
  // None where the posts are of several kinds, as a collection's.
  handleEdit: PropTypes.func,
  handleCancel: PropTypes.func.isRequired,
  handleOnChange: PropTypes.func.isRequired,
  handleOnSubmit: PropTypes.func.isRequired,
};

export default withStyles(MediaStepperView, styles);
