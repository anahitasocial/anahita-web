import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import Popover from '@mui/material/Popover';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import i18n from '../languages';

// The groups of Unicode's own list (unicode-emoji-json), by the key of
// each one's name in `emoji:groups`, and the emoji its tab shows.
const GROUPS = [
  ['Smileys & Emotion', 'smileys', '😀'],
  ['People & Body', 'people', '👋'],
  ['Animals & Nature', 'animals', '🐶'],
  ['Food & Drink', 'food', '🍎'],
  ['Travel & Places', 'travel', '✈️'],
  ['Activities', 'activities', '⚽'],
  ['Objects', 'objects', '💡'],
  ['Symbols', 'symbols', '❤️'],
  ['Flags', 'flags', '🏳️'],
];

// Emojis newer than this are drawn as an empty box on many devices still:
// they are left out until those catch up.
const NEWEST = 15.1;

// How many are found for what is searched, at most.
const FOUND = 64;

// The list, asked for once, when a picker first opens: it is not in the
// app's first load.
let loading = null;
const load = () => {
  if (!loading) {
    loading = import('unicode-emoji-json/data-by-group.json').then((module) => {
      const groups = module.default || module;
      return GROUPS.map(([name, key, icon]) => {
        const group = groups.find((each) => { return each.name === name; }) || { emojis: [] };
        return {
          key,
          icon,
          emojis: group.emojis.filter((each) => {
            return parseFloat(each.emoji_version) <= NEWEST;
          }),
        };
      });
    }).catch((error) => {
      loading = null;
      throw error;
    });
  }
  return loading;
};

// Standard emojis to pick one from, by group or by name, in a small
// popover under what opened it (the user, 2026-12-26): no emojis of a
// server's own. Names are Unicode's, in English, for searching.
const EmojiPicker = ({
  anchorEl, open, onClose, onPick,
}) => {
  const [groups, setGroups] = useState(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState(0);
  const [term, setTerm] = useState('');

  useEffect(() => {
    if (!open || groups) {
      return;
    }
    load().then(setGroups).catch(() => { setFailed(true); });
  }, [open]);

  useEffect(() => {
    if (!open) {
      setTerm('');
    }
  }, [open]);

  const shown = useMemo(() => {
    if (!groups) {
      return [];
    }
    const words = term.trim().toLowerCase();
    if (!words) {
      return groups[tab].emojis;
    }
    const found = [];
    groups.some((group) => {
      group.emojis.forEach((each) => {
        if (found.length < FOUND && each.name.includes(words)) {
          found.push(each);
        }
      });
      return found.length >= FOUND;
    });
    return found;
  }, [groups, tab, term]);

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      slotProps={{ paper: { sx: { width: 'min(344px, calc(100vw - 32px))' } } }}
    >
      <Box sx={{ p: 1 }}>
        <TextField
          size="small"
          fullWidth
          autoFocus
          value={term}
          placeholder={i18n.t('emoji:search')}
          onChange={(event) => { setTerm(event.target.value); }}
          slotProps={{ htmlInput: { 'aria-label': i18n.t('emoji:search') } }}
        />
      </Box>
      {/* Kept while searching, so that nothing jumps. */}
      <Tabs
        value={term ? false : tab}
        onChange={(event, value) => { setTerm(''); setTab(value); }}
        variant="scrollable"
        scrollButtons={false}
        sx={{ minHeight: 40, borderBottom: 1, borderColor: 'divider' }}
      >
        {GROUPS.map(([, key, icon]) => {
          return (
            <Tab
              key={key}
              label={icon}
              aria-label={i18n.t(`emoji:groups.${key}`)}
              title={i18n.t(`emoji:groups.${key}`)}
              sx={{
                // The theme's tabs are wider from md up: these are not.
                minWidth: { xs: 0, md: 0 }, maxWidth: 'none', width: 40, flex: 'none', minHeight: 40, p: 0, fontSize: 20,
              }}
            />
          );
        })}
      </Tabs>
      <Box sx={{
        height: 264, overflowY: 'auto', p: 1,
      }}
      >
        {!groups && !failed &&
          <Box sx={{ display: 'flex', justifyContent: 'center', pt: 4 }}>
            <CircularProgress size={24} />
          </Box>}
        {failed &&
          <Typography variant="body2" color="textSecondary" sx={{ p: 2 }}>
            {i18n.t('emoji:failed')}
          </Typography>}
        {groups && shown.length === 0 &&
          <Typography variant="body2" color="textSecondary" sx={{ p: 2 }}>
            {i18n.t('emoji:none')}
          </Typography>}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 40px)', justifyContent: 'space-between' }}>
          {shown.map((each) => {
            return (
              <ButtonBase
                key={each.emoji}
                title={each.name}
                aria-label={each.name}
                onClick={() => { onPick(each.emoji); }}
                sx={{
                  width: 40, height: 40, fontSize: 24, borderRadius: 1, '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                {each.emoji}
              </ButtonBase>
            );
          })}
        </Box>
      </Box>
    </Popover>
  );
};

EmojiPicker.propTypes = {
  anchorEl: PropTypes.object,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  // Given the emoji picked; the picker stays open until onClose.
  onPick: PropTypes.func.isRequired,
};

export default EmojiPicker;
