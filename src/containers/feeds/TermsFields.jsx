import React from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';

import NodesField from '../../components/NodesField';
import WordsField from '../../components/WordsField';
import i18n from '../../languages';
import customFeeds from '../../utils/customFeeds';

// The fields of a custom feed's terms that more than one form asks for: a
// custom feed's own (FormFilters.jsx), and an auto-generated timeline's
// (collections/AddDialog.jsx), which gathers what a feed would show between
// two times. One set, so that a change to a feed's terms is a change to both
// (the user, 2026-12-09). Their words are the custom feeds' own.

const { LIMITS } = customFeeds;

// A row of tick boxes for the kinds a feed may be narrowed to: the kinds of
// post (`mediaTypes`), or the kinds of profile they were posted on
// (`actorTypes`).
export const KindTicks = ({
  list,
  kinds,
  value,
  onTick,
  disabled = false,
}) => {
  return (
    <FormControl component="fieldset" disabled={disabled}>
      <FormLabel component="legend">
        {i18n.t(`customFeeds:form.${list}`)}
      </FormLabel>
      <FormGroup row>
        {kinds.map((kind) => {
          return (
            <FormControlLabel
              key={kind}
              control={
                <Checkbox
                  checked={value.includes(kind)}
                  onChange={(event) => {
                    onTick(kind, event.target.checked);
                  }}
                />
              }
              label={i18n.t(`customFeeds:kinds.${kind}`)}
            />
          );
        })}
      </FormGroup>
      <FormHelperText sx={{ ml: 0 }}>
        {i18n.t(`customFeeds:form.${list}Help`)}
      </FormHelperText>
    </FormControl>
  );
};

KindTicks.propTypes = {
  // Which of the definition's filters: `mediaTypes` or `actorTypes`.
  list: PropTypes.string.isRequired,
  kinds: PropTypes.arrayOf(PropTypes.string).isRequired,
  // The kinds ticked.
  value: PropTypes.arrayOf(PropTypes.string).isRequired,
  // A kind ticked, or not: (kind, isOn).
  onTick: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

// Hashtags, any of them, kept as the server keeps them.
export const HashtagsField = ({ value, onChange, disabled = false }) => {
  return (
    <WordsField
      label={i18n.t('customFeeds:form.hashtags')}
      helperText={i18n.t('customFeeds:form.hashtagsHelp', { max: LIMITS.hashtags })}
      value={value}
      clean={customFeeds.cleanHashtag}
      max={LIMITS.hashtags}
      disabled={disabled}
      onChange={onChange}
    />
  );
};

HashtagsField.propTypes = {
  value: PropTypes.arrayOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

// Locations, any of them, as nodes picked from search.
export const LocationsField = ({ value, onChange, disabled = false }) => {
  return (
    <NodesField
      label={i18n.t('customFeeds:form.locations')}
      helperText={i18n.t('customFeeds:form.locationsHelp', { max: LIMITS.locations })}
      namespaces={['locations']}
      value={value}
      max={LIMITS.locations}
      disabled={disabled}
      onChange={onChange}
    />
  );
};

LocationsField.propTypes = {
  value: PropTypes.arrayOf(PropTypes.object).isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

// Whose posts they are: only those these people wrote, wherever they
// posted them, the viewer offered first, as "You" (the user, 2026-12-16).
export const AuthorsField = ({ value, onChange, disabled = false }) => {
  const viewer = useSelector((state) => { return state.session.viewer; });
  const you = viewer && viewer.id ? [viewer] : [];

  return (
    <NodesField
      label={i18n.t('customFeeds:form.authors')}
      helperText={i18n.t('customFeeds:form.authorsHelp', { max: LIMITS.actors })}
      namespaces={['people', 'remote']}
      value={value}
      max={LIMITS.actors}
      disabled={disabled}
      suggested={you}
      suggestedNote={i18n.t('customFeeds:form.you')}
      onChange={onChange}
    />
  );
};

AuthorsField.propTypes = {
  // The people chosen, as nodes.
  value: PropTypes.arrayOf(PropTypes.object).isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};
