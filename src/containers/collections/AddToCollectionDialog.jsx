import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import useMediaQuery from '@mui/material/useMediaQuery';

import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';

import actions from '../../actions';
import apis from '../../api';
import audience from '../../utils/audience';
import collectionKinds from '../../utils/collectionKinds';
import utils from '../../utils';
import i18n from '../../languages';
import ListDialogHeader from '../../components/ListDialogHeader';
import Progress from '../../components/Progress';

// More than this many, and a search finds one among them.
const SEARCH_FROM = 6;
// The longest title a collection may have (anahita-services).
const TITLE_MAX = 100;

// What the server's refusal means, in words.
export const failureOf = (error, ns = 'collections') => {
  const response = error && error.response;
  if (response && response.status === 429) {
    return `${ns}:add.tooMany`;
  }
  if (response && response.data && response.data.error === 'collection_full') {
    return `${ns}:add.full`;
  }
  return `${ns}:add.failed`;
};

// The profiles whose collections of a kind the viewer may add a post to:
// the profile the post is on, first, where the viewer may post that kind
// there (`authorized.composers`, as a group's admins, or its followers by
// its setting), and the viewer's own. Never every profile the viewer runs.
export const placesFor = (viewer, owner, kindName) => {
  const elsewhere = owner && owner.id && owner.id !== viewer.id &&
    utils.node.getComposers(owner).includes(kindName);
  return elsewhere ? [owner, viewer] : [viewer];
};

// Add to collection, or to album (roadmap row 66), by `ns`, the kind's
// address and words: the collections of that kind of the profile chosen
// at the top, where there is a choice (placesFor), a tick
// beside each that holds the post, ticked and unticked at once; New
// collection at the top, made with the post in it; and a search, where
// there are enough to need one. A list, so full screen on a mobile and
// closed with the X, with no row of buttons at its foot.
const AddToCollectionDialog = ({ post, ns = 'collections', onClose }) => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const dispatch = useDispatch();
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });

  const kind = collectionKinds.byNamespace(ns);
  // Where the post is, read for whether the viewer may add there; until
  // it is known, the list waits, so that nothing moves.
  const postOwner = post.owner && post.owner.id && post.owner.id !== viewer.id ? post.owner : null;
  const [places, setPlaces] = useState(postOwner ? null : [viewer]);
  const [placeId, setPlaceId] = useState(null);
  const place = places && (places.find((each) => { return each.id === placeId; }) || places[0]);
  const placeKey = place ? place.id : null;
  const [collections, setCollections] = useState(null);
  const [holding, setHolding] = useState(new Set());
  const [waiting, setWaiting] = useState(new Set());
  const [q, setQ] = useState('');
  const [naming, setNaming] = useState(false);
  const [title, setTitle] = useState('');
  const [making, setMaking] = useState(false);

  const alertError = (key) => {
    dispatch(actions.app.alert.error(i18n.t(key)));
  };

  useEffect(() => {
    if (!postOwner) {
      return undefined;
    }
    let current = true;
    apis[utils.node.getNamespace(postOwner)].read(postOwner.id).then(({ data }) => {
      if (current) {
        setPlaces(placesFor(viewer, data, kind.name));
      }
    }).catch(() => {
      if (current) {
        setPlaces([viewer]);
      }
    });
    return () => { current = false; };
  }, [postOwner && postOwner.id, viewer.id, kind.name]);

  useEffect(() => {
    if (!placeKey) {
      return undefined;
    }
    let current = true;
    setCollections(null);
    Promise.all([
      apis[ns].browse({ oid: placeKey, limit: 100 }),
      apis[ns].holders(post.id, placeKey === viewer.id ? null : placeKey),
    ]).then(([list, held]) => {
      if (current) {
        setCollections(list.data.data || []);
        setHolding(new Set(held.data.data || []));
      }
    }).catch(() => {
      if (current) {
        setCollections([]);
        alertError(`${ns}:add.failed`);
      }
    });
    return () => { current = false; };
  }, [ns, post.id, viewer.id, placeKey]);

  const shown = useMemo(() => {
    const words = q.trim().toLowerCase();
    return (collections || []).filter((each) => {
      return !words || (each.title || '').toLowerCase().includes(words);
    });
  }, [collections, q]);

  const toggle = (collection) => {
    const held = holding.has(collection.id);
    setWaiting((before) => { return new Set(before).add(collection.id); });
    const asked = held ?
      apis[ns].deleteItemFrom(collection.id, post.id) :
      apis[ns].putItem(collection.id, post.id);
    asked.then(() => {
      setHolding((before) => {
        const after = new Set(before);
        if (held) {
          after.delete(collection.id);
        } else {
          after.add(collection.id);
        }
        return after;
      });
    }).catch((error) => {
      alertError(failureOf(error, ns));
    }).finally(() => {
      setWaiting((before) => {
        const after = new Set(before);
        after.delete(collection.id);
        return after;
      });
    });
  };

  // A new one, with the post in it, at the top of the list, ticked.
  const make = () => {
    const words = title.trim();
    if (!words || making) {
      return;
    }
    setMaking(true);
    apis[ns].add({ title: words, access: audience.defaultFor(place, viewer) }, place)
      .then(({ data }) => {
        return apis[ns].putItem(data.id, post.id).then(() => { return data; });
      })
      .then((made) => {
        setCollections((before) => { return [made, ...(before || [])]; });
        setHolding((before) => { return new Set(before).add(made.id); });
        setTitle('');
        setNaming(false);
        setQ('');
      })
      .catch((error) => {
        alertError(failureOf(error, ns));
      })
      .finally(() => {
        setMaking(false);
      });
  };

  return (
    <Dialog
      open
      onClose={onClose}
      fullScreen={mobile}
      fullWidth
      maxWidth="xs"
      // One height, so that it stays put as a search narrows the list.
      slotProps={{ paper: { sx: mobile ? {} : { height: 'min(560px, calc(100% - 64px))' } } }}
      aria-labelledby={`add-to-collection-${post.id}`}
    >
      <ListDialogHeader
        id={`add-to-collection-${post.id}`}
        title={i18n.t(`${ns}:add.title`)}
        onClose={onClose}
      />
      {places && places.length > 1 &&
        <Box sx={{ px: 2, pt: 2, pb: 1 }}>
          <TextField
            select
            fullWidth
            size="small"
            value={place.id}
            onChange={(event) => {
              setPlaceId(event.target.value);
              setQ('');
              setNaming(false);
            }}
            slotProps={{ htmlInput: { 'aria-label': i18n.t(`${ns}:add.whose`) } }}
          >
            {places.map((each) => {
              return <MenuItem key={each.id} value={each.id}>{each.name}</MenuItem>;
            })}
          </TextField>
        </Box>}
      {collections && collections.length > SEARCH_FROM &&
        <Box sx={{ px: 2, py: 1 }}>
          <TextField
            fullWidth
            size="small"
            value={q}
            onChange={(event) => { setQ(event.target.value); }}
            placeholder={i18n.t(`${ns}:add.search`)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
              htmlInput: {
                'aria-label': i18n.t(`${ns}:add.search`),
                maxLength: TITLE_MAX,
                enterKeyHint: 'search',
              },
            }}
          />
        </Box>}
      <DialogContent dividers sx={{ p: 0 }}>
        {(!places || !collections) && <Progress />}
        {collections &&
          <List disablePadding>
            {/* The same height as a name, so that nothing moves as one
                turns into the other. */}
            {naming ?
              <ListItem sx={{ minHeight: 56 }}>
                <TextField
                  fullWidth
                  size="small"
                  autoFocus
                  value={title}
                  disabled={making}
                  onChange={(event) => { setTitle(event.target.value); }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      make();
                    }
                    if (event.key === 'Escape') {
                      event.stopPropagation();
                      setNaming(false);
                      setTitle('');
                    }
                  }}
                  placeholder={i18n.t(`${ns}:add.newPlaceholder`)}
                  slotProps={{
                    htmlInput: {
                      'aria-label': i18n.t(`${ns}:add.newLabel`),
                      maxLength: TITLE_MAX,
                      enterKeyHint: 'done',
                    },
                  }}
                />
              </ListItem> :
              <ListItemButton sx={{ minHeight: 56 }} onClick={() => { setNaming(true); }}>
                <ListItemIcon><AddIcon /></ListItemIcon>
                <ListItemText primary={i18n.t(`${ns}:add.new`)} />
              </ListItemButton>}
            {shown.map((collection) => {
              const held = holding.has(collection.id);
              const labelId = `add-to-collection-${post.id}-${collection.id}`;
              return (
                <ListItemButton
                  key={collection.id}
                  sx={{ minHeight: 56 }}
                  disabled={waiting.has(collection.id)}
                  onClick={() => { toggle(collection); }}
                >
                  <ListItemText
                    id={labelId}
                    primary={collection.title}
                    slotProps={{ primary: { noWrap: true } }}
                    sx={{ minWidth: 0 }}
                  />
                  <Checkbox
                    edge="end"
                    checked={held}
                    tabIndex={-1}
                    disableRipple
                    slotProps={{ input: { 'aria-labelledby': labelId } }}
                  />
                </ListItemButton>
              );
            })}
            {q && shown.length === 0 &&
              <ListItem>
                <ListItemText
                  secondary={i18n.t(`${ns}:add.none`)}
                  sx={{ textAlign: 'center' }}
                />
              </ListItem>}
          </List>}
      </DialogContent>
    </Dialog>
  );
};

AddToCollectionDialog.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.number.isRequired,
    // The profile it is on, offered first where the viewer may add there.
    owner: PropTypes.shape({
      id: PropTypes.number,
      type: PropTypes.string,
    }),
  }).isRequired,
  ns: PropTypes.string,
  onClose: PropTypes.func.isRequired,
};

export default AddToCollectionDialog;
