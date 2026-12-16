import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import AddIcon from '@mui/icons-material/Add';
import RecordIcon from '@mui/icons-material/RadioButtonChecked';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import utils from '../../utils';
import collectionKinds from '../../utils/collectionKinds';
import customFeeds from '../../utils/customFeeds';
import AudienceButton from '../../components/AudienceButton';
import tabIcon from '../actors/Read/tabIcons';
import {
  AuthorsField, HashtagsField, KindTicks, LocationsField,
} from '../feeds/TermsFields';
import useGenerate, { CAPTURE, RECORD, useRecordingLimits } from './useGenerate';
import useNewCollection, { DESCRIPTION_MAX, TITLE_MAX } from './useNewCollection';

// Whether the viewer may make a collection of a kind on a profile: their
// own, or one where they may post that kind (`authorized.composers`).
export const mayMake = (viewer, owner, kindName = 'collection') => {
  if (!viewer || !viewer.id || !owner || !owner.id) {
    return false;
  }
  return owner.id === viewer.id || utils.node.getComposers(owner).includes(kindName);
};

// A recording's steps, walked in turn (roadmap row 220): what the
// timeline is, the posts it gathers, and when.
const STEPS = ['details', 'terms', 'when'];

// What to say under a capture's times: how many posts its window holds,
// or why it cannot be captured.
const countLine = (ns, generate) => {
  if (generate.problem === 'start_needed') {
    return i18n.t(`${ns}:generate.startNeeded`);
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

// What a new collection or timeline is: its title, description, who can
// see it and, a timeline's, its order; and, under them, that it is made a
// draft (decision 49).
const DetailsFields = ({
  ns, fresh, owner, viewer,
}) => {
  return (
    <>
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
      {/* What it is made as, above the buttons (the user, 2026-12-09). */}
      <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
        {i18n.t(`${ns}:add.draft`)}
      </Typography>
    </>
  );
};

DetailsFields.propTypes = {
  ns: PropTypes.string.isRequired,
  fresh: PropTypes.object.isRequired,
  owner: PropTypes.object.isRequired,
  viewer: PropTypes.object.isRequired,
};

// A recording's second step: the posts it gathers, by the custom feeds'
// own fields for their terms (feeds/TermsFields.jsx), and, under them,
// what is still needed.
const TermsStep = ({ ns, generate, disabled }) => {
  let help = `${ns}:generate.narrow`;
  if (generate.termsReady) {
    const tagged = generate.hashtags.length > 0 || generate.locations.length > 0;
    if (generate.authors.length === 0) {
      help = `${ns}:generate.termsHelp`;
    } else {
      help = tagged ? `${ns}:generate.termsHelpBy` : `${ns}:generate.termsHelpOnlyBy`;
    }
  }
  return (
    <Stack spacing={2}>
      <AuthorsField
        value={generate.authors}
        onChange={generate.setAuthors}
        disabled={disabled}
      />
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
        {i18n.t(help)}
      </Typography>
    </Stack>
  );
};

TermsStep.propTypes = {
  ns: PropTypes.string.isRequired,
  generate: PropTypes.object.isRequired,
  disabled: PropTypes.bool.isRequired,
};

// One of the last step's two panels, in the same place as the other, so
// that the taller sets the height of both and nothing moves when the
// toggle turns: the other is hidden, out of reach of the keyboard too.
const Panel = ({ shown, children }) => {
  return (
    <Box
      aria-hidden={!shown}
      inert={!shown}
      sx={{ gridArea: '1 / 1', visibility: shown ? 'visible' : 'hidden' }}
    >
      {children}
    </Box>
  );
};

Panel.propTypes = {
  shown: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired,
};

// A recording's last step (roadmap row 220): Record, from now, for how
// many days, published when done if asked; or Capture, a window that has
// passed, from its start to its end or to now, and what it holds.
const WhenStep = ({
  ns, generate, disabled, draft = true,
}) => {
  const days = Array.from({ length: generate.most }, (_, index) => { return index + 1; });
  const capturing = generate.mode === CAPTURE;
  return (
    <Stack spacing={2}>
      <ToggleButtonGroup
        exclusive
        fullWidth
        color="primary"
        value={generate.mode}
        disabled={disabled}
        onChange={(event, mode) => {
          if (mode) {
            generate.setMode(mode);
          }
        }}
      >
        <ToggleButton value={RECORD}>{i18n.t(`${ns}:generate.make`)}</ToggleButton>
        <ToggleButton value={CAPTURE}>{i18n.t(`${ns}:generate.capture`)}</ToggleButton>
      </ToggleButtonGroup>
      <Box sx={{ display: 'grid' }}>
        <Panel shown={!capturing}>
          <Stack spacing={2}>
            <Typography variant="body2" color="textSecondary">
              {i18n.t(`${ns}:generate.recordHelp`)}
            </Typography>
            <TextField
              select
              fullWidth
              label={i18n.t(`${ns}:generate.days`)}
              value={days.length > 0 ? generate.days : ''}
              disabled={disabled || days.length === 0}
              onChange={(event) => { generate.setDays(Number(event.target.value)); }}
            >
              {days.map((each) => {
                return (
                  <MenuItem key={each} value={each}>
                    {i18n.t(`${ns}:generate.daysCount`, { count: each })}
                  </MenuItem>
                );
              })}
            </TextField>
            {/* One choice, on or off: a switch, as MUI has it for a
                setting, easy to flip on a mobile (the user, 2026-12-16).
                A published timeline has nothing left to publish. */}
            {draft &&
              <FormControlLabel
                control={
                  <Switch
                    checked={generate.publishWhenDone}
                    disabled={disabled}
                    onChange={(event) => { generate.setPublishWhenDone(event.target.checked); }}
                  />
                }
                label={i18n.t(`${ns}:generate.publishWhenDone`)}
              />}
          </Stack>
        </Panel>
        <Panel shown={capturing}>
          <Stack spacing={2}>
            <Typography variant="body2" color="textSecondary">
              {i18n.t(`${ns}:generate.captureHelp`)}
            </Typography>
            {/* Side by side where they fit whole; one above the other on a
                mobile, where a date and a time are cut off beside another. */}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                fullWidth
                type="datetime-local"
                label={i18n.t(`${ns}:generate.start`)}
                helperText={i18n.t(`${ns}:generate.startHelp`)}
                value={generate.start}
                disabled={disabled}
                onChange={(event) => { generate.setStart(event.target.value); }}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                fullWidth
                type="datetime-local"
                label={i18n.t(`${ns}:generate.end`)}
                helperText={i18n.t(`${ns}:generate.endHelp`)}
                value={generate.end}
                disabled={disabled}
                onChange={(event) => { generate.setEnd(event.target.value); }}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Stack>
            <Typography variant="body2" color="textSecondary" role={capturing ? 'status' : undefined}>
              {countLine(ns, generate)}
            </Typography>
          </Stack>
        </Panel>
      </Box>
    </Stack>
  );
};

WhenStep.propTypes = {
  ns: PropTypes.string.isRequired,
  generate: PropTypes.object.isRequired,
  disabled: PropTypes.bool.isRequired,
  // Whether the timeline is a draft still, to be published when done.
  draft: PropTypes.bool,
};

// Made, its page opens, where it is published; refused, it says so.
const useMake = (ns, fresh, onClose) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return (generate) => {
    fresh.make(generate).then((made) => {
      if (made) {
        onClose();
        navigate(utils.node.getURL(made));
      }
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${ns}:add.failed`)));
    });
  };
};

// Add collection, or Add timeline, the header's +: what it is, and Create,
// which makes it an empty draft (decision 49), to be filled from any
// post's menu. Made, its page opens, where it is published.
export const AddDialog = ({
  ns, owner, viewer, onClose,
}) => {
  const fresh = useNewCollection(ns, owner, viewer);
  const make = useMake(ns, fresh, onClose);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="add-collection-title">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (fresh.canMake) {
            make(null);
          }
        }}
      >
        <DialogTitle id="add-collection-title">{i18n.t(`${ns}:add.button`)}</DialogTitle>
        <DialogContent>
          <DetailsFields ns={ns} fresh={fresh} owner={owner} viewer={viewer} />
        </DialogContent>
        <DialogActions>
          <Button fullWidth variant="outlined" onClick={onClose}>
            {i18n.t('actions:cancel')}
          </Button>
          <Button fullWidth type="submit" variant="contained" disabled={!fresh.canMake}>
            {i18n.t(`${ns}:add.make`)}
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

// Record timeline, the header's REC button (roadmap row 220): in steps under
// a stepper rather than one long form, which put off whoever makes their
// first (the user, 2026-12-15): what it is, the posts it gathers, then
// when, Record or Capture. Back returns with everything kept. Made, its
// page opens, with its recorder.
export const RecordDialog = ({
  ns, owner, viewer, onClose,
}) => {
  const fresh = useNewCollection(ns, owner, viewer);
  const generate = useGenerate(ns, true, { ownerId: owner.id });
  const make = useMake(ns, fresh, onClose);
  const [step, setStep] = useState(0);
  const last = step === STEPS.length - 1;
  const canGoOn = [fresh.canMake, generate.termsReady, fresh.canMake && generate.ready][step];

  let label = i18n.t('actions:next');
  if (last) {
    label = generate.mode === CAPTURE ?
      i18n.t(`${ns}:generate.capture`) :
      i18n.t(`${ns}:generate.make`);
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="record-timeline-title">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!canGoOn) {
            return;
          }
          if (last) {
            make(generate.sent());
          } else {
            setStep(step + 1);
          }
        }}
      >
        <DialogTitle id="record-timeline-title">{i18n.t(`${ns}:add.record`)}</DialogTitle>
        <Box sx={{ px: 1 }}>
          <Stepper activeStep={step} alternativeLabel>
            {STEPS.map((key) => {
              return (
                <Step key={key}>
                  <StepLabel>{i18n.t(`${ns}:generate.steps.${key}`)}</StepLabel>
                </Step>
              );
            })}
          </Stepper>
        </Box>
        <DialogContent>
          {step === 0 && <DetailsFields ns={ns} fresh={fresh} owner={owner} viewer={viewer} />}
          {step === 1 && <TermsStep ns={ns} generate={generate} disabled={fresh.making} />}
          {step === 2 && <WhenStep ns={ns} generate={generate} disabled={fresh.making} />}
        </DialogContent>
        <DialogActions>
          {step === 0 ?
            <Button fullWidth variant="outlined" onClick={onClose}>
              {i18n.t('actions:cancel')}
            </Button> :
            <Button fullWidth variant="outlined" onClick={() => { setStep(step - 1); }}>
              {i18n.t('actions:back')}
            </Button>}
          <Button fullWidth type="submit" variant="contained" disabled={!canGoOn}>
            {label}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

RecordDialog.propTypes = {
  ns: PropTypes.string.isRequired,
  owner: PropTypes.object.isRequired,
  viewer: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
};

// Record, from a timeline's menu, on one that is there already (roadmap row
// 220, the user, 2026-12-16): one made by hand, to gather an event's
// posts as it happens, or a recorded one, to Change what it gathers,
// its fields starting from what it gathers now. The posts, then when;
// what is in it stays, and what was taken out stays out. Done, the page
// shows what it gathered, and its recorder.
export const RecordOnDialog = ({
  ns, timeline, recording = null, onClose, onDone,
}) => {
  const dispatch = useDispatch();
  const generate = useGenerate(ns, true, {
    from: recording,
    ownerId: timeline.ownerId || (timeline.owner && timeline.owner.id) || 0,
  });
  const [step, setStep] = useState(0);
  const [sending, setSending] = useState(false);
  const steps = STEPS.slice(1);
  const last = step === steps.length - 1;
  const canGoOn = !sending && [generate.termsReady, generate.ready][step];
  const title = recording ? i18n.t(`${ns}:recorder.change`) : i18n.t(`${ns}:recorder.record`);

  let label = i18n.t('actions:next');
  if (last) {
    label = generate.mode === CAPTURE ?
      i18n.t(`${ns}:generate.capture`) :
      i18n.t(`${ns}:generate.make`);
  }

  const send = () => {
    setSending(true);
    const sent = generate.sent();
    if (sent.publishWhenDone && !timeline.draft) {
      // Published already: nothing left to publish when done.
      sent.publishWhenDone = false;
    }
    apis[ns].startRecording(timeline.id, sent).then(({ data }) => {
      onDone(data);
      onClose();
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${ns}:recorder.failed`)));
      setSending(false);
    });
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="record-on-title">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!canGoOn) {
            return;
          }
          if (last) {
            send();
          } else {
            setStep(step + 1);
          }
        }}
      >
        <DialogTitle id="record-on-title">{title}</DialogTitle>
        <Box sx={{ px: 1 }}>
          <Stepper activeStep={step} alternativeLabel>
            {steps.map((key) => {
              return (
                <Step key={key}>
                  <StepLabel>{i18n.t(`${ns}:generate.steps.${key}`)}</StepLabel>
                </Step>
              );
            })}
          </Stepper>
        </Box>
        <DialogContent>
          {step === 0 && <TermsStep ns={ns} generate={generate} disabled={sending} />}
          {step === 1 &&
            <WhenStep
              ns={ns}
              generate={generate}
              disabled={sending}
              draft={Boolean(timeline.draft)}
            />}
          <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
            {i18n.t(`${ns}:recorder.keeps`)}
          </Typography>
        </DialogContent>
        <DialogActions>
          {step === 0 ?
            <Button fullWidth variant="outlined" onClick={onClose}>
              {i18n.t('actions:cancel')}
            </Button> :
            <Button fullWidth variant="outlined" onClick={() => { setStep(step - 1); }}>
              {i18n.t('actions:back')}
            </Button>}
          <Button fullWidth type="submit" variant="contained" disabled={!canGoOn}>
            {label}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

RecordOnDialog.propTypes = {
  ns: PropTypes.string.isRequired,
  timeline: PropTypes.shape({
    id: PropTypes.number.isRequired,
    draft: PropTypes.bool,
    // The profile it is on, by either name.
    ownerId: PropTypes.number,
    owner: PropTypes.shape({ id: PropTypes.number }),
  }).isRequired,
  // Its recording, GET /timelines/:id/recording, or null: made by hand.
  recording: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  // Recorded: the recording, as the server answered.
  onDone: PropTypes.func.isRequired,
};

// Add collection, or Add timeline, first in a profile's tab of them, for
// whoever may make one there (roadmap row 66): a card of the kind's icon
// and name, its + the way to a new draft (the user, 2026-12-09); a
// timeline's, its REC button beside it the way to a recorded one (row 220),
// where the server records them. The viewer's drafts are in the list
// under it, first.
const AddCollection = ({ ns, owner, viewer }) => {
  const [adding, setAdding] = useState('');
  const kind = collectionKinds.byNamespace(ns);
  const allowed = Boolean(kind && mayMake(viewer, owner, kind.name));
  const limits = useRecordingLimits(ns, allowed && Boolean(kind.dated));

  if (!allowed) {
    return null;
  }

  const label = i18n.t(`${ns}:add.button`);
  const records = Boolean(limits && limits.every.length > 0);
  const recordLabel = records ? i18n.t(`${ns}:add.record`) : '';
  return (
    <>
      <Card>
        <CardHeader
          avatar={<Avatar>{tabIcon(ns)}</Avatar>}
          title={i18n.t(`${ns}:mTitle`)}
          slotProps={{
            title: { variant: 'subtitle1', noWrap: true },
            content: { sx: { minWidth: 0 } },
          }}
          action={
            <Stack direction="row" sx={{ alignItems: 'center' }}>
              {/* Outlined, with REC, as on a camera (the user,
                  2026-12-16): a button to press, not a status light. */}
              {records &&
                <Tooltip title={recordLabel}>
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    aria-label={recordLabel}
                    startIcon={<RecordIcon />}
                    onClick={() => { setAdding('record'); }}
                    sx={{ mr: 1 }}
                  >
                    {i18n.t(`${ns}:add.rec`)}
                  </Button>
                </Tooltip>}
              <Tooltip title={label}>
                <IconButton
                  color="primary"
                  aria-label={label}
                  onClick={() => { setAdding('add'); }}
                  size="large"
                >
                  <AddIcon />
                </IconButton>
              </Tooltip>
            </Stack>
          }
        />
      </Card>
      {adding === 'add' &&
        <AddDialog
          ns={ns}
          owner={owner}
          viewer={viewer}
          onClose={() => { setAdding(''); }}
        />}
      {adding === 'record' &&
        <RecordDialog
          ns={ns}
          owner={owner}
          viewer={viewer}
          onClose={() => { setAdding(''); }}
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
