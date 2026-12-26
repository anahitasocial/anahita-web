import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import List from '@mui/material/List';
import MenuItem from '@mui/material/MenuItem';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import ChevronRightIcon from '@mui/icons-material/ChevronRight';

import DistanceSlider from './DistanceSlider';
import SearchWeightsDialog from './WeightsDialog';
import { Search as SEARCH } from '../../../constants';
import i18n from '../../../languages';

const { SCOPE, SORTING } = SEARCH;

// What may be searched among, in the order they are offered.
const SCOPES = [SCOPE.ALL, SCOPE.POSTS, SCOPE.MEDIA, SCOPE.ACTORS, SCOPE.FEEDS];

// Everything a search may be set to besides its words, in one dialog that
// the bar's one button opens (roadmap row 164): on a mobile they took a
// third of the screen above the results. Full screen on a mobile. What is
// changed here is the search only on Done; Cancel leaves it as it was. What
// is searched among is here too, a select, and not tabs over the results,
// whose counts cost a search of their own for each (the user, 2026-12-11).
// On a desktop the bar has Show, Sort by and the distance, and this dialog,
// "More options", only the choices for "Most relevant".
// "Adjust ranking algorithm" is a step of its own, the weights (WeightsDialog), in this
// dialog's place, and back to it after.
const SearchOptionsDialog = ({
  open,
  signedIn,
  inBar = false,
  scope,
  sort,
  km,
  choices,
  onDone,
  onCancel,
  onWeighed,
}) => {
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });

  // What is being chosen, from what the search is set to each time the
  // dialog opens.
  const [draft, setDraft] = useState({
    scope, sort, km, ...choices,
  });
  useEffect(() => {
    if (open) {
      setDraft({
        scope, sort, km, ...choices,
      });
    }
  }, [open]);
  const [isWeighing, setIsWeighing] = useState(false);

  const relevant = draft.sort === SORTING.RELEVANT;

  return (
    <>
      <Dialog
        open={open && !isWeighing}
        onClose={onCancel}
        fullScreen={mobile}
        fullWidth
        maxWidth="xs"
        aria-labelledby="search-options-title"
      >
        <DialogTitle id="search-options-title">
          {i18n.t('search:options.title')}
        </DialogTitle>
        <DialogContent dividers>
          {!inBar &&
          <TextField
            select
            id="search-scope"
            variant="outlined"
            size="small"
            label={i18n.t('search:show')}
            value={draft.scope}
            onChange={(event) => {
              setDraft({ ...draft, scope: event.target.value });
            }}
            sx={{ mt: 1, mb: 2 }}
            fullWidth
          >
            {SCOPES.map((value) => {
              return (
                <MenuItem key={value} value={value}>
                  {i18n.t(`search:filterNodeTypes.${value}`)}
                </MenuItem>
              );
            })}
          </TextField>}
          {!inBar &&
          <FormControl component="fieldset" sx={{ display: 'block' }}>
            <FormLabel component="legend">
              <Typography variant="caption" color="textSecondary">
                {i18n.t('search:sort')}
              </Typography>
            </FormLabel>
            <RadioGroup
              value={draft.sort}
              onChange={(event) => {
                setDraft({ ...draft, sort: event.target.value });
              }}
            >
              {[SORTING.RELEVANT, SORTING.RECENT].map((value) => {
                return (
                  <FormControlLabel
                    key={value}
                    value={value}
                    control={<Radio />}
                    label={i18n.t(`search:sortOptions.${value === SORTING.RELEVANT ? 'relevant' : 'recent'}`)}
                  />
                );
              })}
            </RadioGroup>
          </FormControl>}
          {/* The searcher's own choices for "Most relevant", for somebody
              signed in: a visitor follows nobody, and has nowhere to keep
              them. */}
          {relevant && signedIn &&
            <List disablePadding sx={{ mt: 1 }}>
              {['followedFirst', 'recentFirst'].map((which) => {
                const labelId = `search-option-${which}`;
                return (
                  <ListItem
                    key={which}
                    disableGutters
                    secondaryAction={
                      <Switch
                        edge="end"
                        checked={Boolean(draft[which])}
                        onChange={(event) => {
                          setDraft({ ...draft, [which]: event.target.checked });
                        }}
                        slotProps={{ input: { 'aria-labelledby': labelId } }}
                      />
                    }
                  >
                    <ListItemText
                      id={labelId}
                      primary={i18n.t(`search:choices.${which}`)}
                      secondary={i18n.t(`search:choices.${which}Help`)}
                      slotProps={{ primary: { variant: 'body2' }, secondary: { variant: 'caption' } }}
                      sx={{ pr: 2 }}
                    />
                  </ListItem>
                );
              })}
              <ListItemButton
                disableGutters
                aria-haspopup="dialog"
                onClick={() => {
                  setIsWeighing(true);
                }}
              >
                <ListItemText
                  primary={i18n.t('search:weights.open')}
                  secondary={i18n.t('search:weights.openHelp')}
                  slotProps={{ primary: { variant: 'body2' }, secondary: { variant: 'caption' } }}
                  sx={{ pr: 2 }}
                />
                <ChevronRightIcon color="action" />
              </ListItemButton>
            </List>}
          {!inBar &&
            <DistanceSlider
              id="search-range"
              value={draft.km}
              onChange={(value) => {
                setDraft({ ...draft, km: value });
              }}
            />}
        </DialogContent>
        <DialogActions>
          <Button fullWidth onClick={onCancel}>
            {i18n.t('search:options.cancel')}
          </Button>
          <Button
            fullWidth
            variant="contained"
            onClick={() => {
              onDone({
                scope: draft.scope,
                sort: draft.sort,
                km: draft.km,
                choices: {
                  followedFirst: Boolean(draft.followedFirst),
                  recentFirst: Boolean(draft.recentFirst),
                },
              });
            }}
          >
            {i18n.t('search:options.done')}
          </Button>
        </DialogActions>
      </Dialog>
      {open && isWeighing &&
        <SearchWeightsDialog
          onClose={() => {
            setIsWeighing(false);
          }}
          onSaved={() => {
            setIsWeighing(false);
            onWeighed();
          }}
        />}
    </>
  );
};

SearchOptionsDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  // Somebody signed in, who has choices of their own for "Most relevant".
  signedIn: PropTypes.bool.isRequired,
  // Show, Sort by and the distance are in the search's bar, on a desktop,
  // and not here.
  inBar: PropTypes.bool,
  // What is searched among: all, posts, media, actors or feeds.
  scope: PropTypes.string.isRequired,
  sort: PropTypes.string.isRequired,
  km: PropTypes.number.isRequired,
  choices: PropTypes.shape({
    followedFirst: PropTypes.bool,
    recentFirst: PropTypes.bool,
  }).isRequired,
  // Done: { scope, sort, km, choices }, the search as it is to be.
  onDone: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  // The weights saved: the results are read again.
  onWeighed: PropTypes.func.isRequired,
};

export default SearchOptionsDialog;
