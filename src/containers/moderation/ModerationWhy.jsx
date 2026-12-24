import React from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

import i18n from '../../languages';
import { REASON_MAX } from '../../utils/moderation';
import { textIn, useRules } from '../site/useSite';

// Why an administrator does something to what is not theirs (roadmap row
// 158): the server's rule it breaks, if one, and a few words. Both may be
// left out. Whoever it is about reads them, and may appeal.
//
// The words keep their height and their line under them as somebody types
// (AGENTS.md, rule 11).
const ModerationWhy = ({ value, onChange, disabled = false }) => {
  const { site } = useRules();
  const rulesOn = useSelector((state) => {
    const { metadata } = state.app.nodeInfo || {};
    return !metadata || metadata.siteRules !== false;
  });
  const rules = ((rulesOn && site && site.rules && site.rules.items) || []).map((item) => {
    return textIn(item.title, i18n.language);
  });

  return (
    <Stack spacing={2}>
      {rules.length > 0 &&
        <TextField
          select
          size="small"
          name="rule"
          label={i18n.t('appeals:why.rule')}
          value={value.rule}
          onChange={(event) => {
            onChange({ ...value, rule: event.target.value });
          }}
          disabled={disabled}
          fullWidth
        >
          <MenuItem value="">{i18n.t('appeals:why.noRule')}</MenuItem>
          {rules.map((title) => {
            return (
              <MenuItem key={title} value={title}>
                {title}
              </MenuItem>
            );
          })}
        </TextField>}
      <TextField
        name="reason"
        label={i18n.t('appeals:why.reason')}
        value={value.reason}
        onChange={(event) => {
          onChange({ ...value, reason: event.target.value.slice(0, REASON_MAX) });
        }}
        helperText={i18n.t('appeals:why.hint')}
        disabled={disabled}
        fullWidth
        multiline
        rows={2}
        slotProps={{ htmlInput: { maxLength: REASON_MAX } }}
      />
    </Stack>
  );
};

ModerationWhy.propTypes = {
  // { reason, rule }
  value: PropTypes.shape({
    reason: PropTypes.string,
    rule: PropTypes.string,
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

export default ModerationWhy;
