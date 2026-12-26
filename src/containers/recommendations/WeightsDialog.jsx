import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Progress from '../../components/Progress';
import { HowItWorksButton, HowItWorksPanel } from '../../components/HowItWorks';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';
import recommendations from '../../utils/recommendations';

const STEP = 0.5;

// How much each reason counts for when the viewer is suggested somebody: a
// slider for each of the reasons that change it most
// (utils/recommendations.js, ADJUSTABLE), from nothing, which leaves the reason out, to the most
// there is.
//
// Under them, one more that is not a reason: how lately a person must have
// been here to be suggested at all, from the last month to any time. It is
// a slider over the choices the server gives, not over days: the steps are
// a month, a season, a year, and so on, and the last is no limit.
//
// These are the viewer's own, and change only what they are suggested.
// Nothing is saved until Save; Reset puts the sliders back to the
// installation's own, to be saved or not.
//
// The same dialog weighs the viewer's related posts, `set="related"`
// (roadmap row 216), from the Tune button on Related posts: their own
// reasons and words, and no "last here" slider, which is about people.
const SETS = {
  suggestions: {
    words: 'recommendations:weights',
    weights: 'weights',
    defaults: 'defaultWeights',
    reasons: (settings) => { return recommendations.adjustable(settings.reasons || []); },
  },
  related: {
    words: 'recommendations:relatedWeights',
    weights: 'relatedWeights',
    defaults: 'defaultRelatedWeights',
    reasons: (settings) => {
      return (settings.relatedReasons || []).map(recommendations.weightKey);
    },
  },
};

const SuggestionWeightsDialog = ({
  onClose,
  onSaved,
  alertSuccess,
  alertError,
  set = 'suggestions',
}) => {
  const kind = SETS[set] || SETS.suggestions;
  const related = kind === SETS.related;
  // What the server sent: the reasons in order, the most a weight may be,
  // and its own weights to go back to.
  const [settings, setSettings] = useState(null);
  const [weights, setWeights] = useState({});
  const [activeWithin, setActiveWithin] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  // How it works, opened from the (i) by the title.
  const [isExplained, setIsExplained] = useState(false);

  useEffect(() => {
    api.recommendations.preferences().then((result) => {
      setSettings(result.data);
      setWeights(result.data[kind.weights] || {});
      setActiveWithin(result.data.activeWithinDays);
    }).catch(() => {
      alertError(i18n.t('recommendations:weights.notSaved'));
      onClose();
    });
  }, []);

  // How lately people were here is about people: not for related posts.
  const activeChoices = (!related && settings && settings.activeWithinChoices) || [];
  // Where the slider stands: the place of the choice among the choices.
  const activeIndex = Math.max(activeChoices.indexOf(activeWithin), 0);
  const activeLabel = (days) => {
    return i18n.t(`recommendations:weights.activeWithin.days${days}`, {
      defaultValue: i18n.t('recommendations:weights.activeWithin.days', { count: days }),
    });
  };

  const handleSave = () => {
    setIsSaving(true);
    const choices = { [kind.weights]: weights };

    // Left alone where the server does not know of it.
    if (activeChoices.length > 0) {
      choices.activeWithinDays = activeWithin;
    }

    api.recommendations.editPreferences(choices).then(() => {
      alertSuccess(i18n.t(`${kind.words}.saved`));
      onSaved();
    }).catch(() => {
      alertError(i18n.t('recommendations:weights.notSaved'));
      setIsSaving(false);
    });
  };

  const reasons = settings ? kind.reasons(settings) : [];
  const max = (settings && settings.maxWeight) || 10;
  // Every reason off leaves no related posts anywhere, nor the card whose
  // button opens this: not saved (roadmap row 216).
  const allOff = related && reasons.length > 0 && reasons.every((reason) => {
    return !(Number(weights[reason]) > 0);
  });

  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      onClose={() => {
        if (!isSaving) {
          onClose();
        }
      }}
      aria-labelledby={`${set}-weights-title`}
    >
      <DialogTitle
        id={`${set}-weights-title`}
        sx={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1,
        }}
      >
        {i18n.t(`${kind.words}.title`)}
        <HowItWorksButton
          open={isExplained}
          controls={`${set}-weights-how`}
          onToggle={() => {
            setIsExplained(!isExplained);
          }}
        />
      </DialogTitle>
      <DialogContent dividers>
        <HowItWorksPanel
          open={isExplained}
          id={`${set}-weights-how`}
          points={i18n.t(`${kind.words}.howItWorks`, { returnObjects: true })}
        />
        {!settings && <Progress />}
        {settings &&
          <Stack spacing={2}>
            <Typography variant="body2" color="textSecondary">
              {i18n.t(`${kind.words}.help`)}
            </Typography>
            {reasons.map((reason) => {
              const value = Number(weights[reason]) || 0;
              const labelId = `${set}-weight-${reason}`;

              return (
                <div key={reason}>
                  <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between' }}>
                    <Typography id={labelId} variant="body1">
                      {i18n.t(`${kind.words}.${reason}`)}
                    </Typography>
                    <Typography variant="body2" color="textSecondary" sx={{ flexShrink: 0 }}>
                      {value === 0 ? i18n.t('recommendations:weights.off') : value}
                    </Typography>
                  </Stack>
                  <Slider
                    aria-labelledby={labelId}
                    value={value}
                    min={0}
                    max={max}
                    step={STEP}
                    disabled={isSaving}
                    valueLabelDisplay="auto"
                    onChange={(event, chosen) => {
                      setWeights({ ...weights, [reason]: chosen });
                    }}
                  />
                </div>
              );
            })}
            {activeChoices.length > 1 &&
              <div>
                <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between' }}>
                  <Typography id="suggestion-active-within" variant="body1">
                    {i18n.t('recommendations:weights.activeWithin.label')}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ flexShrink: 0 }}>
                    {activeLabel(activeChoices[activeIndex])}
                  </Typography>
                </Stack>
                <Slider
                  aria-labelledby="suggestion-active-within"
                  value={activeIndex}
                  min={0}
                  max={activeChoices.length - 1}
                  step={1}
                  marks
                  disabled={isSaving}
                  getAriaValueText={(index) => {
                    return activeLabel(activeChoices[index]);
                  }}
                  onChange={(event, index) => {
                    setActiveWithin(activeChoices[index]);
                  }}
                />
                <Typography variant="body2" color="textSecondary">
                  {i18n.t('recommendations:weights.activeWithin.help')}
                </Typography>
              </div>}
          </Stack>}
      </DialogContent>
      {/* Side by side: Cancel, Reset, then the one that saves. */}
      <DialogActions sx={{ p: 2 }}>
        <Button fullWidth disabled={isSaving} onClick={onClose}>
          {i18n.t('recommendations:weights.cancel')}
        </Button>
        <Button
          fullWidth
          disabled={isSaving || !settings}
          onClick={() => {
            setWeights({ ...(settings[kind.defaults] || {}) });
            if (activeChoices.length > 0) {
              setActiveWithin(settings.activeWithinDefault);
            }
            // Everything as it was at the start: Who to follow on the home
            // page too, if it was put away.
            if (!related) {
              recommendations.unhide();
            }
          }}
        >
          {i18n.t('recommendations:weights.reset')}
        </Button>
        <Button
          fullWidth
          variant="contained"
          disabled={isSaving || !settings || allOff}
          onClick={handleSave}
        >
          {i18n.t('recommendations:weights.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

SuggestionWeightsDialog.propTypes = {
  onClose: PropTypes.func.isRequired,
  // Saved: whoever shows suggestions reads them again.
  onSaved: PropTypes.func.isRequired,
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  // Which weights: what the viewer is suggested, or their related posts.
  set: PropTypes.oneOf(['suggestions', 'related']),
};

const mapDispatchToProps = (dispatch) => {
  return {
    alertSuccess: (message) => {
      return dispatch(actions.app.alert.success(message));
    },
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
  };
};

export default connect(null, mapDispatchToProps)(SuggestionWeightsDialog);
