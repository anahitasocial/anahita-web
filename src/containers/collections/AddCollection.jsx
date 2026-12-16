import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import AddIcon from '@mui/icons-material/Add';

import actions from '../../actions';
import i18n from '../../languages';
import utils from '../../utils';
import collectionKinds from '../../utils/collectionKinds';
import customFeeds from '../../utils/customFeeds';
import AudienceButton from '../../components/AudienceButton';
import tabIcon from '../actors/Read/tabIcons';
import { HashtagsField, KindTicks, LocationsField } from '../feeds/TermsFields';
import useGenerate from './useGenerate';
import useNewCollection, { DESCRIPTION_MAX, TITLE_MAX } from './useNewCollection';

// Whether the viewer may make a collection of a kind on a profile: their
// own, or one where they may post that kind (`authorized.composers`).
export const mayMake = (viewer, owner, kindName = 'collection') => {
  if (!viewer || !viewer.id || !owner || !owner.id) {
    return false;
  }
  return owner.id === viewer.id || utils.node.getComposers(owner).includes(kindName);
};

// What to say under the terms: how many posts they gather, or why none.
const countLine = (ns, generate) => {
  if (generate.problem === 'too_broad') {
    return i18n.t(`${ns}:generate.narrow`);
  }
  if (generate.problem === 'too_far') {
    return i18n.t(`${ns}:generate.tooFar`, { count: generate.days });
  }
  if (generate.problem) {
    return i18n.t(`${ns}:generate.times`);
  }
  if (generate.counting || !generate.found) {
    return i18n.t(`${ns}:generate.counting`);
  }
  if (generate.found.tooMany) {
    return i18n.t(`${ns}:generate.tooMany`);
  }
  return i18n.t(`${ns}:generate.count`, { count: generate.found.count });
};

// What an auto-generated timeline gathers: a start and an end, then the
// custom feeds' own fields for its terms (feeds/TermsFields.jsx), and how
// many posts they gather. With an end still to come, how often it keeps
// gathering until then, of what the server allows (roadmap row 206).
const GenerateFields = ({ ns, generate, disabled }) => {
  return (
    <Stack spacing={2} sx={{ mt: 2 }}>
      {/* Side by side where they fit whole; one above the other on a
          mobile, where a date and a time are cut off beside another. */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          fullWidth
          type="datetime-local"
          label={i18n.t(`${ns}:generate.start`)}
          value={generate.start}
          disabled={disabled}
          onChange={(event) => { generate.setStart(event.target.value); }}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <TextField
          fullWidth
          type="datetime-local"
          label={i18n.t(`${ns}:generate.end`)}
          value={generate.end}
          disabled={disabled}
          onChange={(event) => { generate.setEnd(event.target.value); }}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Stack>
      {generate.ways.length > 0 &&
        <TextField
          select
          fullWidth
          label={i18n.t(`${ns}:generate.every.label`)}
          value={generate.every}
          // There from the start, so nothing moves; chosen once the end
          // is still to come.
          disabled={disabled || !generate.mayRecord}
          onChange={(event) => { generate.setEvery(event.target.value); }}
        >
          <MenuItem value="once">{i18n.t(`${ns}:generate.every.once`)}</MenuItem>
          {generate.ways.map((way) => {
            return (
              <MenuItem key={way} value={way}>{i18n.t(`${ns}:generate.every.${way}`)}</MenuItem>
            );
          })}
        </TextField>}
      <HashtagsField
        value={generate.hashtags}
        onChange={generate.setHashtags}
        disabled={disabled}
      />
      <LocationsField
        value={generate.locations}
        onChange={generate.setLocations}
        disabled={disabled}
      />
      <KindTicks
        list="mediaTypes"
        kinds={customFeeds.MEDIA_TYPES}
        value={generate.mediaTypes}
        onTick={generate.tickMediaType}
        disabled={disabled}
      />
      <Typography variant="body2" color="textSecondary" role="status">
        {countLine(ns, generate)}
      </Typography>
    </Stack>
  );
};

GenerateFields.propTypes = {
  ns: PropTypes.string.isRequired,
  generate: PropTypes.object.isRequired,
  disabled: PropTypes.bool.isRequired,
};

// Add collection, or Add timeline: a title and who can see it, made an
// empty draft (decision 49). A timeline may be auto-generated instead
// (roadmap row 203): Auto-generate ticked, it gathers the posts its terms
// find between a start and an end as it is made, still a draft. Made, its
// page opens, where it is published.
export const AddDialog = ({
  ns, owner, viewer, onClose,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fresh = useNewCollection(ns, owner, viewer);
  const kind = collectionKinds.byNamespace(ns);
  const canGenerate = Boolean(kind && kind.dated);
  const [auto, setAuto] = useState(false);
  const generate = useGenerate(ns, canGenerate && auto);
  const canMake = fresh.canMake && (!auto || generate.ready);

  const make = (event) => {
    event.preventDefault();
    if (!canMake) {
      return;
    }
    fresh.make(auto ? generate.sent : null).then((made) => {
      if (made) {
        onClose();
        navigate(utils.node.getURL(made));
      }
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${ns}:add.failed`)));
    });
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="add-collection-title">
      <form onSubmit={make}>
        <DialogTitle id="add-collection-title">{i18n.t(`${ns}:add.button`)}</DialogTitle>
        <DialogContent>
          {/* What it is (the user, 2026-12-09). */}
          <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
            {i18n.t(`${ns}:add.intro`)}
          </Typography>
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
          {/* Three lines high whatever is written: it scrolls rather than
              moves what is under it. */}
          <TextField
            fullWidth
            multiline
            rows={3}
            margin="dense"
            label={i18n.t(`${ns}:add.description`)}
            value={fresh.description}
            disabled={fresh.making}
            onChange={(event) => { fresh.setDescription(event.target.value); }}
            slotProps={{ htmlInput: { maxLength: DESCRIPTION_MAX } }}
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
          {/* A timeline's order, newest first unless it is told from its
              start (the user, 2026-12-11). */}
          {fresh.dated &&
            <TextField
              select
              fullWidth
              margin="dense"
              label={i18n.t('timelines:order.label')}
              value={fresh.newestFirst ? 'newest' : 'oldest'}
              disabled={fresh.making}
              onChange={(event) => { fresh.setNewestFirst(event.target.value === 'newest'); }}
            >
              <MenuItem value="newest">{i18n.t('timelines:order.newest')}</MenuItem>
              <MenuItem value="oldest">{i18n.t('timelines:order.oldest')}</MenuItem>
            </TextField>}
          {canGenerate &&
            <FormControlLabel
              sx={{ alignItems: 'flex-start', mt: 1, '& .MuiCheckbox-root': { pt: 0.5 } }}
              control={
                <Checkbox
                  checked={auto}
                  disabled={fresh.making}
                  onChange={(event) => { setAuto(event.target.checked); }}
                />
              }
              label={
                <>
                  <Typography variant="body1">{i18n.t(`${ns}:generate.label`)}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {i18n.t(`${ns}:generate.help`)}
                  </Typography>
                </>
              }
            />}
          {canGenerate && auto &&
            <GenerateFields ns={ns} generate={generate} disabled={fresh.making} />}
          {/* What Create means, above the buttons (the user, 2026-12-09). */}
          <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
            {i18n.t(`${ns}:add.draft`)}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button fullWidth variant="outlined" onClick={onClose}>
            {i18n.t('actions:cancel')}
          </Button>
          <Button fullWidth type="submit" variant="contained" disabled={!canMake}>
            {i18n.t(auto ? `${ns}:generate.make` : `${ns}:add.make`)}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

AddDialog.propTypes = {
  ns: PropTypes.string.isRequired,
  owner: PropTypes.object.isRequired,
  viewer: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
};

// Add collection, or Add timeline, first in a profile's tab of them, for
// whoever may make one there (roadmap row 66): a card of the kind's icon
// and name, its + the way to a new draft (the user, 2026-12-09). The
// viewer's drafts are in the list under it, first.
const AddCollection = ({ ns, owner, viewer }) => {
  const [adding, setAdding] = useState(false);
  const kind = collectionKinds.byNamespace(ns);

  if (!kind || !mayMake(viewer, owner, kind.name)) {
    return null;
  }

  const label = i18n.t(`${ns}:add.button`);
  return (
    <>
      {/* The head of the profile's list (the user, 2026-12-09): its
          kind, and adding as the header's +, as on the other lists that
          grow. */}
      <Card>
        <CardHeader
          avatar={<Avatar>{tabIcon(ns)}</Avatar>}
          title={i18n.t(`${ns}:mTitle`)}
          slotProps={{
            title: { variant: 'subtitle1', noWrap: true },
            content: { sx: { minWidth: 0 } },
          }}
          action={
            <Tooltip title={label}>
              <IconButton
                color="primary"
                aria-label={label}
                onClick={() => { setAdding(true); }}
                size="large"
              >
                <AddIcon />
              </IconButton>
            </Tooltip>
          }
        />
      </Card>
      {adding &&
        <AddDialog
          ns={ns}
          owner={owner}
          viewer={viewer}
          onClose={() => { setAdding(false); }}
        />}
    </>
  );
};

AddCollection.propTypes = {
  ns: PropTypes.string.isRequired,
  // The profile whose tab it is in.
  owner: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }).isRequired,
  viewer: PropTypes.object,
};

export default AddCollection;
