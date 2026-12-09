import React, { useState } from 'react';
import PropTypes from 'prop-types';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

import i18n from '../../languages';
import {
  DAY,
  LABEL_MAX,
  PRECISIONS,
  datedFrom,
  inputTypeOf,
  inputValueOf,
} from '../../utils/timelineDates';

// A post's date in a timeline and its label, from Arrange (roadmap row 66,
// decision 57): how precise the date is, the date in the browser's own
// input for that precision, and a few words. Nothing is saved here: Done
// gives them back to Arrange, which saves them with the rest.
const DatedDialog = ({ dated = null, onDone, onClose }) => {
  const [precision, setPrecision] = useState((dated && dated.precision) || DAY);
  const [value, setValue] = useState(inputValueOf(dated, precision));
  const [label, setLabel] = useState((dated && dated.label) || '');
  const [touched, setTouched] = useState(false);

  const read = datedFrom(value, precision);
  const invalid = touched && !read;

  const handlePrecision = (event) => {
    const next = event.target.value;
    // The date kept, as precise as the new precision lets it be.
    setValue(inputValueOf(read || dated, next));
    setPrecision(next);
  };

  const handleDone = () => {
    setTouched(true);
    if (read) {
      onDone({ ...read, label: label.trim() });
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="timeline-dated-title">
      <DialogTitle id="timeline-dated-title">
        {i18n.t('timelines:dated.title')}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={1} sx={{ pt: 1 }}>
          <TextField
            select
            label={i18n.t('timelines:dated.precision')}
            value={precision}
            onChange={handlePrecision}
            helperText=" "
          >
            {PRECISIONS.map((each) => {
              return (
                <MenuItem key={each} value={each}>
                  {i18n.t(`timelines:dated.precisions.${each}`)}
                </MenuItem>
              );
            })}
          </TextField>
          <TextField
            // A new input for each precision: the browser's own.
            key={precision}
            type={inputTypeOf(precision)}
            label={i18n.t('timelines:dated.date')}
            value={value}
            onChange={(event) => { setValue(event.target.value); }}
            onBlur={() => { setTouched(true); }}
            error={invalid}
            helperText={invalid ? i18n.t('timelines:dated.invalid') : ' '}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: precision === 'year' ? { min: 1, max: 9999, step: 1 } : {},
            }}
          />
          <TextField
            label={i18n.t('timelines:dated.label')}
            value={label}
            onChange={(event) => { setLabel(event.target.value.slice(0, LABEL_MAX)); }}
            helperText={i18n.t('timelines:dated.labelHelp')}
            slotProps={{ htmlInput: { maxLength: LABEL_MAX, dir: 'auto' } }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={onClose}>
          {i18n.t('actions:cancel')}
        </Button>
        <Button fullWidth variant="contained" onClick={handleDone} disabled={touched && !read}>
          {i18n.t('timelines:dated.done')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

DatedDialog.propTypes = {
  dated: PropTypes.shape({
    date: PropTypes.string,
    precision: PropTypes.string,
    label: PropTypes.string,
  }),
  // Given the new date and label.
  onDone: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default DatedDialog;
