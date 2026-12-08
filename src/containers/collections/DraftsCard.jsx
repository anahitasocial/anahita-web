import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import AddIcon from '@mui/icons-material/Add';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import utils from '../../utils';
import AudienceButton from '../../components/AudienceButton';
import useNewCollection, { TITLE_MAX } from './useNewCollection';

// Whether the viewer may make a collection of a kind on a profile: their
// own, or one where they may post that kind (`authorized.composers`).
export const mayMake = (viewer, owner, kindName = 'collection') => {
  if (!viewer || !viewer.id || !owner || !owner.id) {
    return false;
  }
  return owner.id === viewer.id || utils.node.getComposers(owner).includes(kindName);
};

// New collection, from the Drafts card's +: a title and who can see it,
// made an empty draft (decision 49).
const NewCollectionDialog = ({
  ns, owner, viewer, onClose, onMade,
}) => {
  const dispatch = useDispatch();
  const fresh = useNewCollection(ns, owner, viewer);

  const make = (event) => {
    event.preventDefault();
    if (!fresh.canMake) {
      return;
    }
    fresh.make().then((made) => {
      onMade({ ...made, draft: true });
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${ns}:add.failed`)));
    });
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="new-collection-title">
      <form onSubmit={make}>
        <DialogTitle id="new-collection-title">{i18n.t(`${ns}:add.new`)}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin="dense"
            label={i18n.t(`${ns}:add.newPlaceholder`)}
            value={fresh.title}
            disabled={fresh.making}
            onChange={(event) => { fresh.setTitle(event.target.value); }}
            slotProps={{ htmlInput: { maxLength: TITLE_MAX, enterKeyHint: 'done' } }}
          />
          <AudienceButton
            actor={owner}
            viewer={viewer}
            options={fresh.options}
            value={fresh.access}
            onChange={fresh.setAccess}
            disabled={fresh.making}
            row
          />
        </DialogContent>
        <DialogActions>
          <Button fullWidth variant="outlined" onClick={onClose}>
            {i18n.t('actions:cancel')}
          </Button>
          <Button fullWidth type="submit" variant="contained" disabled={!fresh.canMake}>
            {i18n.t(`${ns}:drafts.make`)}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

NewCollectionDialog.propTypes = {
  ns: PropTypes.string.isRequired,
  owner: PropTypes.object.isRequired,
  viewer: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  onMade: PropTypes.func.isRequired,
};

// The viewer's draft collections on a profile, first in its Collections
// tab, for them alone (roadmap row 66, decisions 49, 50): each a row to its
// page, where it is published, and a + in the header making a new one,
// empty. Nothing for anybody who may not make one there.
const DraftsCard = ({ ns, owner, viewer }) => {
  const [drafts, setDrafts] = useState(null);
  const [making, setMaking] = useState(false);
  const allowed = mayMake(viewer, owner);

  useEffect(() => {
    if (!allowed) {
      return undefined;
    }
    let current = true;
    apis[ns].browse({ oid: owner.id, limit: 100, drafts: 1 }).then(({ data }) => {
      if (current) {
        setDrafts(data.data || []);
      }
    }).catch(() => {
      if (current) {
        setDrafts([]);
      }
    });
    return () => { current = false; };
  }, [ns, owner.id, allowed]);

  if (!allowed || drafts === null) {
    return null;
  }

  const label = i18n.t(`${ns}:add.new`);

  return (
    <Card>
      <CardHeader
        title={<Typography variant="subtitle1" component="h2">{i18n.t(`${ns}:drafts.title`)}</Typography>}
        subheader={i18n.t(`${ns}:drafts.explain`)}
        slotProps={{ subheader: { variant: 'body2' } }}
        action={
          <Tooltip title={label}>
            <IconButton color="primary" aria-label={label} onClick={() => { setMaking(true); }}>
              <AddIcon />
            </IconButton>
          </Tooltip>
        }
      />
      {drafts.length > 0 &&
        <List disablePadding sx={{ pb: 1 }}>
          {drafts.map((draft) => {
            return (
              <ListItemButton key={draft.id} component={RouterLink} to={utils.node.getURL(draft)}>
                <ListItemText
                  primary={draft.title}
                  slotProps={{ primary: { noWrap: true } }}
                  sx={{ minWidth: 0 }}
                />
              </ListItemButton>
            );
          })}
        </List>}
      {making &&
        <NewCollectionDialog
          ns={ns}
          owner={owner}
          viewer={viewer}
          onClose={() => { setMaking(false); }}
          onMade={(made) => {
            setMaking(false);
            setDrafts((before) => { return [made, ...(before || [])]; });
          }}
        />}
    </Card>
  );
};

DraftsCard.propTypes = {
  ns: PropTypes.string.isRequired,
  // The profile whose Collections tab it is in.
  owner: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }).isRequired,
  viewer: PropTypes.object,
};

export default DraftsCard;
