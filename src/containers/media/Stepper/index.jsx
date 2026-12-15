/* eslint-disable no-undef */
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import ControlLike from '../../likes/controls/Like';
import MediaStepperView from './Stepper';
import MEDIUM_DEFAULT from '../../../proptypes/MediumDefault';
import PersonType from '../../../proptypes/Person';
import MediaType from '../../../proptypes/Media';
import actions from '../../../actions';
import apis from '../../../api';
import form from '../../../utils/form';
import utils from '../../../utils';
import photoFiles from '../../../utils/photoFiles';
// Arrow keys belong to whatever the viewer is typing in — a comment box, the
// edit form — before they belong to the stepper.
import { isTypingTarget } from './Lightbox/useAlone';
import { StepGlide, useStepLeaving } from './Lightbox/useStepGlide';

const { getPortraitURL, getNamespace } = utils.node;

const formFields = form.createFormFields(['title', 'content']);

const MediaStepper = ({
  editItem,
  alertError,
  alertSuccess,
  handleClose,
  mediumId,
  items,
  namespace,
  viewer,
  isAuthenticated,
  error,
  success,
  isFetching,
  open,
  given = false,
  startFile = 0,
  onEdited = null,
  onStep = null,
  origin = null,
  like = null,
}) => {
  const nextImageRef = useRef(new Image());
  const prevImageRef = useRef(new Image());

  const [isEditing, setIsEditing] = useState(false);
  const [fields, setFields] = useState(formFields);
  const [currentId, setCurrentId] = useState(mediumId);
  // Which image of the post is on show. A photo post can hold several, and
  // Next goes through them before it goes to the next post.
  const [fileIndex, setFileIndex] = useState(startFile);
  const [current, setCurrent] = useState({ ...MEDIUM_DEFAULT });

  // byId is a plain object, so its keys are strings while allIds holds whatever
  // the API sent — numbers, here. Compare as strings so the index resolves
  // either way; a -1 would send Next to the top of the list.
  const currentIndex = items.allIds.findIndex((id) => {
    return String(id) === String(currentId);
  });
  const medium = items.byId[currentId];

  // The browse list reuses one mounted stepper, so a second thumbnail click
  // only changes this prop.
  useEffect(() => {
    setCurrentId(mediumId);
    setFileIndex(startFile);
  }, [mediumId, startFile]);

  // Where it has stepped to, the post and its photo, for the address
  // (useLightboxParam.js).
  useEffect(() => {
    if (onStep && currentId) onStep(currentId, fileIndex);
  }, [currentId, fileIndex]);

  useEffect(() => {
    if (error) alertError('Something went wrong!');
    if (success) alertSuccess('Updated successfully.');
  }, [error, success]);

  const fileCount = photoFiles.countOf(medium);
  const hasNextFile = fileIndex < fileCount - 1;
  const hasPrevFile = fileIndex > 0;

  const hasNext = hasNextFile ||
    (currentIndex > -1 && currentIndex < items.allIds.length - 1);
  const hasPrev = hasPrevFile || currentIndex > 0;

  // Another post is gone to as a photo of the same post is: the one on
  // show slides away first (Lightbox/useStepGlide.js).
  const glide = useStepLeaving();

  const handleNext = useCallback(() => {
    if (hasNextFile) {
      setFileIndex(fileIndex + 1);
      return;
    }
    const nextId = items.allIds[currentIndex + 1];
    if (nextId) {
      glide.leave(1, () => {
        setCurrentId(nextId);
        setFileIndex(0);
      });
    }
  }, [currentIndex, items, fileIndex, hasNextFile]);

  const handlePrev = useCallback(() => {
    if (hasPrevFile) {
      setFileIndex(fileIndex - 1);
      return;
    }
    const prevId = items.allIds[currentIndex - 1];
    if (prevId) {
      // Going back lands on the last image of the post before, so stepping
      // back and forth passes every image in both directions.
      glide.leave(-1, () => {
        setCurrentId(prevId);
        setFileIndex(Math.max(photoFiles.countOf(items.byId[prevId]) - 1, 0));
      });
    }
  }, [currentIndex, items, fileIndex, hasPrevFile]);

  const handleKeydown = useCallback((event) => {
    if (isEditing) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (isTypingTarget(event.target)) return;
    if (event.code === 'ArrowRight') handleNext();
    if (event.code === 'ArrowLeft') handlePrev();
  }, [isEditing, handleNext, handlePrev]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeydown);
    return () => {
      window.removeEventListener('keydown', handleKeydown);
    };
  }, [handleKeydown]);

  // Warm the neighbours so stepping through a gallery does not flash a spinner.
  useEffect(() => {
    const nextImage = nextImageRef.current;
    const prevImage = prevImageRef.current;
    const nextId = items.allIds[currentIndex + 1];
    const prevId = items.allIds[currentIndex - 1];

    if (nextId) nextImage.src = getPortraitURL(items.byId[nextId], 'large');
    if (prevId) prevImage.src = getPortraitURL(items.byId[prevId], 'large');

    return () => {
      nextImage.src = '';
      prevImage.src = '';
    };
  }, [currentIndex, items]);

  const handleEdit = useCallback(() => {
    setCurrent({ ...items.byId[currentId] });
    setIsEditing(true);
  }, [currentId, items]);

  const handleCancel = useCallback(() => {
    setCurrent({ ...MEDIUM_DEFAULT });
    setIsEditing(false);
  }, []);

  // Stepping away from a medium mid-edit would submit the change against the
  // one now on screen.
  useEffect(() => {
    handleCancel();
  }, [currentId, handleCancel]);

  const handleOnChange = useCallback((event) => {
    const { name, value } = event.target;
    setCurrent((prev) => {
      return { ...prev, [name]: value };
    });
    setFields((prev) => {
      return { ...form.validateField(event.target, prev) };
    });
  }, []);

  const handleOnSubmit = useCallback((event) => {
    event.preventDefault();
    const newFields = form.validateForm(event.target, fields);
    if (form.isValid(newFields)) {
      const formData = form.fieldsToData(newFields);
      const node = { id: current.id, ...formData };
      if (given) {
        // Posts given, as a collection's, of any kind: each saved through
        // its own kind's address, and the list read again by whoever gave
        // them.
        apis[getNamespace(current)].edit(node).then(() => {
          handleCancel();
          alertSuccess('Updated successfully.');
          if (onEdited) onEdited(node);
        }, () => {
          alertError('Something went wrong!');
        });
        return;
      }
      editItem(node).then(handleCancel);
    }
    setFields({ ...newFields });
  }, [fields, current, editItem, handleCancel, given, onEdited]);

  const Like = useMemo(() => {
    if (like) return like;
    if (!medium) return null;
    return ControlLike(getNamespace(medium));
  }, [like, medium && medium.type]);

  if (!medium) return null;

  return (
    <StepGlide.Provider value={glide}>
      <MediaStepperView
        open={open}
        handleClose={handleClose}
        medium={medium}
        fileIndex={fileIndex}
        handleFileIndex={setFileIndex}
        current={current}
        fields={fields}
        index={currentIndex}
        itemCount={items.allIds.length}
        namespace={namespace}
        viewer={viewer}
        isAuthenticated={isAuthenticated}
        isFetching={isFetching}
        isEditing={isEditing}
        hasNext={hasNext}
        hasPrev={hasPrev}
        Like={Like}
        handleNext={handleNext}
        handlePrev={handlePrev}
        handleEdit={given && !onEdited ? null : handleEdit}
        handleCancel={handleCancel}
        handleOnChange={handleOnChange}
        handleOnSubmit={handleOnSubmit}
        origin={origin}
      />
    </StepGlide.Provider>
  );
};

MediaStepper.propTypes = {
  editItem: PropTypes.func.isRequired,
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  handleClose: PropTypes.func.isRequired,
  namespace: PropTypes.string.isRequired,
  viewer: PersonType.isRequired,
  isFetching: PropTypes.bool.isRequired,
  items: MediaType.isRequired,
  mediumId: PropTypes.number.isRequired,
  error: PropTypes.string.isRequired,
  success: PropTypes.bool.isRequired,
  isAuthenticated: PropTypes.bool.isRequired,
  open: PropTypes.bool.isRequired,
  // The posts were given (`items`), not the namespace's list: no edit
  // here, which goes through the namespace's own actions.
  given: PropTypes.bool,
  // Which picture of the first post to open at: the one pressed, where
  // each of a post's pictures has a tile of its own.
  startFile: PropTypes.number,
  // Told when a given post was edited here, to read the list again. Edit
  // is offered on given posts only where there is one.
  onEdited: PropTypes.func,
  // Told the post on show, and which of its photos, as it steps.
  onStep: PropTypes.func,
  // Where the posts come from, atop it (Stepper.jsx).
  origin: PropTypes.node,
  // Its Like, where the posts are a feed's: the feed's own, which marks a
  // post liked on its card behind, and on every repost of it, at once.
  like: PropTypes.elementType,
};

const mapStateToProps = (namespace) => {
  // The posts to step through are the namespace's list, or those given,
  // as a collection's, in its order and of any kind.
  // A feed's actions are by its namespace (`feed_actor`), its store by
  // another name (`feedActor`): given its posts, it needs no list of its
  // own here, and its errors are the feed's to show.
  return (state, ownProps) => {
    const slice = state[namespace] || {};
    const { viewer, isAuthenticated } = state.session;

    return {
      items: ownProps.items || slice[namespace],
      given: Boolean(ownProps.items),
      namespace,
      error: slice.error || '',
      success: Boolean(slice.success),
      isFetching: Boolean(slice.isFetching),
      viewer,
      isAuthenticated,
    };
  };
};

const mapDispatchToProps = (namespace) => {
  return (dispatch) => {
    return {
      editItem: (node) => {
        return dispatch(actions[namespace].edit(node));
      },
      alertSuccess: (message) => {
        return dispatch(actions.app.alert.success(message));
      },
      alertError: (message) => {
        return dispatch(actions.app.alert.error(message));
      },
    };
  };
};

export default (namespace) => {
  return connect(
    mapStateToProps(namespace),
    mapDispatchToProps(namespace),
  )(MediaStepper);
};
