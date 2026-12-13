import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import CloseIcon from '@mui/icons-material/Close';

import i18n from '../../languages';
import wordFilters from '../../utils/wordFilters';

const KEEP = 'keep';

// When a filter ends, said in the reader's language.
export const dateOf = (endsAt) => {
  return new Date(endsAt).toLocaleString(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const blank = () => {
  return {
    name: '',
    words: [],
    places: [...wordFilters.PLACES],
    action: wordFilters.WARN,
    ends: 0,
  };
};

const draftOf = (filter) => {
  if (!filter) {
    return blank();
  }
  return {
    name: filter.name,
    words: (filter.words || []).map((word) => {
      return { text: word.text, wholeWord: Boolean(word.wholeWord) };
    }),
    places: [...(filter.places || [])],
    action: filter.action,
    // One that ends keeps its end until another is chosen.
    ends: filter.endsAt ? KEEP : 0,
  };
};

// A word filter's form (anahita-services row 211): its name, its words and
// phrases, where it applies, what it does and when it ends. Adding one when
// `filter` is null. `onSave` is given what to send, and returns a promise
// that fails with the server's answer; full screen on a mobile.
const FilterDialog = ({
  open,
  filter = null,
  onClose,
  onSave,
}) => {
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const [draft, setDraft] = useState(blank);
  const [word, setWord] = useState('');
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(draftOf(filter));
      setWord('');
      setErrors({});
    }
  }, [open, filter]);

  const change = (field, value) => {
    setDraft((was) => { return { ...was, [field]: value }; });
    setErrors((was) => { return { ...was, [field]: '' }; });
  };

  // The word typed, checked: an error, or '' when it can be added.
  const wrongWith = (text, words) => {
    if (!wordFilters.isWord(text)) {
      return i18n.t('wordFilters:words.wrongLength');
    }
    const key = text.trim().toLowerCase();
    if (words.some((each) => { return each.text.toLowerCase() === key; })) {
      return i18n.t('wordFilters:words.twice');
    }
    return '';
  };

  const addWord = () => {
    const wrong = wrongWith(word, draft.words);
    if (wrong) {
      setErrors((was) => { return { ...was, words: wrong }; });
      return;
    }
    change('words', [...draft.words, { text: word.trim(), wholeWord: true }]);
    setWord('');
  };

  const full = draft.words.length >= wordFilters.MOST_WORDS;
  const posts = (filter && filter.posts) || [];

  const save = (event) => {
    event.preventDefault();
    // A word typed and not yet added is added.
    let { words } = draft;
    if (word.trim() && !full) {
      const wrong = wrongWith(word, words);
      if (wrong) {
        setErrors({ words: wrong });
        return;
      }
      words = [...words, { text: word.trim(), wholeWord: true }];
    }
    const found = {};
    if (words.length === 0 && posts.length === 0) {
      found.words = i18n.t('wordFilters:words.needed');
    }
    if (draft.places.length === 0) {
      found.places = i18n.t('wordFilters:places.needed');
    }
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    const sent = {
      name: draft.name.trim(),
      words,
      places: wordFilters.PLACES.filter((place) => { return draft.places.includes(place); }),
      action: draft.action,
      ...(draft.ends === KEEP ? {} : { endsIn: draft.ends }),
    };
    setIsSaving(true);
    onSave(sent).then(() => {
      onClose();
    }).catch(() => {
      // The parent says what went wrong.
    }).finally(() => {
      setIsSaving(false);
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={mobile}
      fullWidth
      maxWidth="xs"
      aria-labelledby="word-filter-title"
    >
      <form onSubmit={save} noValidate>
        <DialogTitle id="word-filter-title">
          {i18n.t(filter ? 'wordFilters:edit' : 'wordFilters:add')}
        </DialogTitle>
        <DialogContent dividers>
          <TextField
            name="name"
            label={i18n.t('wordFilters:name.label')}
            helperText={i18n.t('wordFilters:name.help')}
            value={draft.name}
            onChange={(event) => { change('name', event.target.value); }}
            slotProps={{ htmlInput: { maxLength: wordFilters.LONGEST_NAME } }}
            autoComplete="off"
            autoFocus={!filter}
            required
            fullWidth
            sx={{ mt: 1 }}
          />

          <TextField
            name="word"
            label={i18n.t('wordFilters:words.label')}
            helperText={errors.words || i18n.t(full ? 'wordFilters:words.full' : 'wordFilters:words.help')}
            error={Boolean(errors.words)}
            value={word}
            disabled={full}
            onChange={(event) => {
              setWord(event.target.value);
              setErrors((was) => { return { ...was, words: '' }; });
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                addWord();
              }
            }}
            slotProps={{ htmlInput: { maxLength: wordFilters.LONGEST_WORD } }}
            autoComplete="off"
            fullWidth
            sx={{ mt: 2 }}
          />
          {draft.words.length > 0 &&
          <Stack sx={{ mt: 1 }}>
            {draft.words.map((each, at) => {
              return (
                <Stack
                  key={each.text}
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center' }}
                >
                  <Typography variant="body2" sx={{ flexGrow: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                    {each.text}
                  </Typography>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={each.wholeWord}
                        onChange={(event) => {
                          change('words', draft.words.map((other, i) => {
                            return i === at ? { ...other, wholeWord: event.target.checked } : other;
                          }));
                        }}
                      />
                    }
                    label={<Typography variant="body2">{i18n.t('wordFilters:words.wholeWord')}</Typography>}
                    sx={{ mr: 0 }}
                  />
                  <IconButton
                    size="small"
                    aria-label={i18n.t('wordFilters:words.remove', { word: each.text })}
                    onClick={() => {
                      change('words', draft.words.filter((other, i) => { return i !== at; }));
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Stack>
              );
            })}
          </Stack>}
          {posts.length > 0 &&
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {i18n.t('wordFilters:posts', { count: posts.length })}
          </Typography>}

          <FormControl component="fieldset" error={Boolean(errors.places)} sx={{ display: 'block', mt: 2 }}>
            <FormLabel component="legend">
              <Typography variant="caption">
                {i18n.t('wordFilters:places.label')}
              </Typography>
            </FormLabel>
            <FormGroup>
              {wordFilters.PLACES.map((place) => {
                return (
                  <FormControlLabel
                    key={place}
                    control={
                      <Checkbox
                        size="small"
                        checked={draft.places.includes(place)}
                        onChange={(event) => {
                          change('places', event.target.checked ?
                            [...draft.places, place] :
                            draft.places.filter((other) => { return other !== place; }));
                        }}
                      />
                    }
                    label={<Typography variant="body2">{i18n.t(`wordFilters:places.${place}`)}</Typography>}
                  />
                );
              })}
            </FormGroup>
            <FormHelperText sx={{ mx: 0 }}>{errors.places || ' '}</FormHelperText>
          </FormControl>

          <TextField
            select
            name="action"
            label={i18n.t('wordFilters:action.label')}
            helperText={i18n.t(`wordFilters:lines.${draft.action}`)}
            value={draft.action}
            onChange={(event) => { change('action', event.target.value); }}
            fullWidth
            sx={{ mt: 1 }}
          >
            {wordFilters.ACTIONS.map((action) => {
              return (
                <MenuItem key={action} value={action}>
                  {i18n.t(`wordFilters:actions.${action}`)}
                </MenuItem>
              );
            })}
          </TextField>

          <TextField
            select
            name="ends"
            label={i18n.t('wordFilters:ends.label')}
            value={draft.ends}
            onChange={(event) => {
              const { value } = event.target;
              change('ends', value === KEEP ? KEEP : Number(value));
            }}
            fullWidth
            sx={{ mt: 2 }}
          >
            {filter && filter.endsAt &&
            <MenuItem value={KEEP}>
              {wordFilters.hasEnded(filter) ?
                i18n.t('wordFilters:ended') :
                i18n.t('wordFilters:ends.keep', { date: dateOf(filter.endsAt) })}
            </MenuItem>}
            {wordFilters.ENDS.map((ends) => {
              return (
                <MenuItem key={ends} value={ends}>
                  {i18n.t(`wordFilters:ends.e${ends}`)}
                </MenuItem>
              );
            })}
          </TextField>
          <Box sx={{ height: 8 }} />
        </DialogContent>
        <DialogActions>
          <Button fullWidth variant="outlined" onClick={onClose}>
            {i18n.t('actions:cancel')}
          </Button>
          <Button
            fullWidth
            type="submit"
            variant="contained"
            color="secondary"
            disabled={!draft.name.trim() || isSaving}
          >
            {i18n.t('actions:save')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

FilterDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  // The filter changed, or null for a new one.
  filter: PropTypes.shape({
    id: PropTypes.number,
    name: PropTypes.string,
    words: PropTypes.arrayOf(PropTypes.shape({
      text: PropTypes.string,
      wholeWord: PropTypes.bool,
    })),
    places: PropTypes.arrayOf(PropTypes.string),
    action: PropTypes.string,
    endsAt: PropTypes.string,
    posts: PropTypes.arrayOf(PropTypes.number),
  }),
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};

export default FilterDialog;
