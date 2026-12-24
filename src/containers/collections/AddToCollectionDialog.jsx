import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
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
import collectionKinds from '../../utils/collectionKinds';
import utils from '../../utils';
import i18n from '../../languages';
import ListDialogHeader from '../../components/ListDialogHeader';
import Progress from '../../components/Progress';
import ActorAvatar from '../../components/ActorAvatar';
import AudienceButton from '../../components/AudienceButton';
import useNewCollection, { TITLE_MAX } from './useNewCollection';

// More than this many, and a search finds one among them.
const SEARCH_FROM = 6;

// The list as it is shown: those suggested for the post first, in the
// server's order, then the drafts, then the rest as the server lists them.
export const orderOf = (published, drafts, suggested) => {
  const all = [...drafts, ...published.filter((each) => {
    return !drafts.some((draft) => { return draft.id === each.id; });
  })];
  const first = suggested
    .map((id) => { return all.find((each) => { return each.id === id; }); })
    .filter(Boolean);
  return [...first, ...all.filter((each) => { return !suggested.includes(each.id); })];
};

// What the server's refusal means, in words.
export const failureOf = (error, ns = 'collections') => {
  const response = error && error.response;
  if (response && response.status === 429) {
    return `${ns}:add.tooMany`;
  }
  if (response && response.data && response.data.error === 'collection_full') {
    return `${ns}:add.full`;
  }
  if (response && response.data && response.data.error === 'requests_full') {
    return `${ns}:add.waitingFull`;
  }
  return `${ns}:add.failed`;
};

// Whether the viewer may only ask to add to a profile's collections of a
// kind, each post approved first (`authorized.asks`, anahita-services
// decision 60), not add to them at once.
export const asksOn = (place, kindName) => {
  const asks = place && place.authorized && place.authorized.asks;
  return Array.isArray(asks) && asks.includes(kindName) &&
    !utils.node.getComposers(place).includes(kindName);
};

// The profiles whose collections of a kind the viewer may add a post to:
// the profile the post is on, first, where the viewer may post that kind
// there (`authorized.composers`, as its admins) or ask to, a follower
// where it lets them (asksOn); the viewer's own; then the channels,
// groups and events the viewer looks after, by name, where they may make
// that kind (the user, 2026-12-12: a timeline on a channel was out of
// reach, and the one list shown could have been anybody's). Each once.
export const placesFor = (viewer, owner, kindName, administered = []) => {
  const elsewhere = owner && owner.id && owner.id !== viewer.id &&
    (utils.node.getComposers(owner).includes(kindName) || asksOn(owner, kindName));
  const first = elsewhere ? [owner, viewer] : [viewer];
  const rest = administered
    .filter((each) => {
      return utils.node.getComposers(each).includes(kindName) &&
        !first.some((place) => { return place.id === each.id; });
    })
    .sort((a, b) => { return (a.name || '').localeCompare(b.name || ''); });
  return [...first, ...rest];
};

// The profiles somebody looks after, of each kind that holds collections:
// the channels and groups they are an admin of, and the events they host
// (the user, 2026-12-12: any profile the viewer is an admin of). The
// first 50 of each, few for anybody.
const LOOKED_AFTER = [
  {
    namespace: 'channels',
    list: (viewer) => { return apis.channels.browse({ oid: viewer.id, filter: 'administering', limit: 50 }); },
  },
  {
    namespace: 'groups',
    list: (viewer) => { return apis.groups.browse({ oid: viewer.id, filter: 'administering', limit: 50 }); },
  },
  {
    namespace: 'events',
    list: () => { return apis.eventDetails.mine({ filter: 'hosting', limit: 50 }); },
  },
];

// Those profiles, each read whole, for what the viewer may post there
// (`authorized.composers`), which a list does not carry.
const administeredBy = (viewer) => {
  return Promise.all(LOOKED_AFTER.map(({ namespace, list }) => {
    return list(viewer)
      .then(({ data }) => {
        return Promise.all((data.data || []).map((each) => {
          return apis[namespace].read(utils.node.readKeyOf(each))
            .then((read) => { return read.data; })
            .catch(() => { return null; });
        }));
      })
      .catch(() => { return []; });
  })).then((lists) => { return lists.flat().filter(Boolean); });
};

// Add to collection (roadmap row 66), by `ns`, the kind's
// address and words: the collections of that kind of the profile chosen
// at the top, where there is a choice (placesFor), a tick
// beside each that holds the post, ticked and unticked at once; those that
// suit the post first, marked Suggested, and the viewer's drafts marked
// Draft (decisions 49, 52); New collection at the top, a title and who can
// see it, made a draft with the post in it; and a search, where there are
// enough to need one. A list, so full screen on a mobile and closed with
// the X, with no row of buttons at its foot.
const AddToCollectionDialog = ({ post, ns = 'collections', onClose }) => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const dispatch = useDispatch();
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });

  const kind = collectionKinds.byNamespace(ns);
  // Where the post is, read for whether the viewer may add there; until
  // it is known, the list waits, so that nothing moves.
  const postOwner = post.owner && post.owner.id && post.owner.id !== viewer.id ? post.owner : null;
  const [places, setPlaces] = useState(null);
  const [placeId, setPlaceId] = useState(null);
  const place = places && (places.find((each) => { return each.id === placeId; }) || places[0]);
  const placeKey = place ? place.id : null;
  const [collections, setCollections] = useState(null);
  const [suggested, setSuggested] = useState([]);
  const [holding, setHolding] = useState(new Set());
  // Where the viewer asked for the post to go in, and it waits.
  const [asked, setAsked] = useState(new Set());
  // On a profile where the viewer only asks: no new collection there.
  const asking = Boolean(place) && place.id !== viewer.id && asksOn(place, kind.name);
  const [waiting, setWaiting] = useState(new Set());
  const [q, setQ] = useState('');
  const [naming, setNaming] = useState(false);
  const fresh = useNewCollection(ns, place, viewer);

  const alertError = (key) => {
    dispatch(actions.app.alert.error(i18n.t(key)));
  };

  // Where the post may go: its own profile, read whole, and the channels
  // and groups the viewer looks after, all known before the list shows, so
  // that nothing moves.
  useEffect(() => {
    let current = true;
    const owner = postOwner ?
      apis[utils.node.getNamespace(postOwner)].read(utils.node.readKeyOf(postOwner))
        .then(({ data }) => { return data; })
        .catch(() => { return null; }) :
      Promise.resolve(null);
    Promise.all([owner, administeredBy(viewer)]).then(([read, administered]) => {
      if (current) {
        setPlaces(placesFor(viewer, read, kind.name, administered));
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
    const owner = placeKey === viewer.id ? null : placeKey;
    Promise.all([
      apis[ns].browse({ oid: placeKey, limit: 100 }),
      apis[ns].browse({ oid: placeKey, limit: 100, drafts: 1 }),
      apis[ns].holders(post.id, owner),
      // A suggestion is a help, not a need: the list goes on without it.
      apis[ns].suggested(post.id, owner).catch(() => { return { data: { data: [] } }; }),
    ]).then(([list, drafts, held, suits]) => {
      if (current) {
        const ids = suits.data.data || [];
        setSuggested(ids);
        setCollections(orderOf(list.data.data || [], drafts.data.data || [], ids));
        setHolding(new Set(held.data.data || []));
        setAsked(new Set(held.data.waiting || []));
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

  const mark = (setter, id, on) => {
    setter((before) => {
      const after = new Set(before);
      if (on) {
        after.add(id);
      } else {
        after.delete(id);
      }
      return after;
    });
  };

  // A tap puts the post in or takes it out; where the viewer only asks, it
  // asks, and the post waits (202), or takes back what waits.
  const toggle = (collection) => {
    const held = holding.has(collection.id);
    const waits = asked.has(collection.id);
    setWaiting((before) => { return new Set(before).add(collection.id); });
    let request;
    if (waits) {
      request = apis[ns].deleteRequest(collection.id, post.id);
    } else if (held) {
      request = apis[ns].deleteItemFrom(collection.id, post.id);
    } else {
      request = apis[ns].putItem(collection.id, post.id);
    }
    request.then((response) => {
      if (waits) {
        mark(setAsked, collection.id, false);
      } else if (held) {
        mark(setHolding, collection.id, false);
      } else if (response && response.status === 202) {
        mark(setAsked, collection.id, true);
      } else {
        mark(setHolding, collection.id, true);
      }
    }).catch((error) => {
      alertError(failureOf(error, ns));
    }).finally(() => {
      mark(setWaiting, collection.id, false);
    });
  };

  // A new one, a draft, with the post in it, at the top of the list,
  // ticked.
  const make = () => {
    if (!fresh.canMake) {
      return;
    }
    fresh.make()
      .then((made) => {
        return apis[ns].putItem(made.id, post.id).then(() => {
          return { ...made, draft: true };
        });
      })
      .then((made) => {
        setCollections((before) => { return [made, ...(before || [])]; });
        setHolding((before) => { return new Set(before).add(made.id); });
        fresh.reset();
        setNaming(false);
        setQ('');
      })
      .catch((error) => {
        alertError(failureOf(error, ns));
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
            // Where the viewer only asks, what that means; the line kept
            // either way, so that nothing moves.
            helperText={asking ? i18n.t(`${ns}:add.asks`) : ' '}
            slotProps={{ htmlInput: { 'aria-label': i18n.t(`${ns}:add.whose`) } }}
          >
            {/* Each with its photo, so that whose list it is shows at a
                glance. */}
            {places.map((each) => {
              return (
                <MenuItem key={each.id} value={each.id}>
                  <Box sx={{
                    display: 'flex', alignItems: 'center', gap: 1, minWidth: 0,
                  }}
                  >
                    <ActorAvatar actor={each} size="small" />
                    <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {each.name}
                    </Box>
                  </Box>
                </MenuItem>
              );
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
              <ListItem sx={{ minHeight: 56, gap: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  autoFocus
                  value={fresh.title}
                  disabled={fresh.making}
                  onChange={(event) => { fresh.setTitle(event.target.value); }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      make();
                    }
                    if (event.key === 'Escape') {
                      event.stopPropagation();
                      setNaming(false);
                      fresh.reset();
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
                {/* Who can see it, chosen as a post's audience is. */}
                <AudienceButton
                  actor={place}
                  viewer={viewer}
                  options={fresh.options}
                  value={fresh.access}
                  onChange={fresh.setAccess}
                  disabled={fresh.making}
                />
              </ListItem> :
              !asking &&
              <ListItemButton sx={{ minHeight: 56 }} onClick={() => { setNaming(true); }}>
                <ListItemIcon><AddIcon /></ListItemIcon>
                <ListItemText primary={i18n.t(`${ns}:add.new`)} />
              </ListItemButton>}
            {shown.map((collection) => {
              const held = holding.has(collection.id);
              const waits = asked.has(collection.id);
              const labelId = `add-to-collection-${post.id}-${collection.id}`;
              const marks = [
                waits && i18n.t(`${ns}:add.waiting`),
                suggested.includes(collection.id) && i18n.t(`${ns}:add.suggested`),
                collection.draft && i18n.t(`${ns}:draft.chip`),
              ].filter(Boolean).join(' · ');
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
                    secondary={marks || null}
                    slotProps={{ primary: { noWrap: true } }}
                    sx={{ minWidth: 0 }}
                  />
                  <Checkbox
                    edge="end"
                    checked={held}
                    // Asked for, and waiting for approval.
                    indeterminate={waits}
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
      {/* Each tick is saved as it is made: Done only closes it, a button
          alone at the right, its own size (the user, 2026-12-24). */}
      <DialogActions>
        <Button variant="contained" onClick={onClose}>
          {i18n.t('actions:done')}
        </Button>
      </DialogActions>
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
