import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { singularize } from 'inflection';

import Button from '@mui/material/Button';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';

import api from '../../../api';
import utils from '../../../utils';
import actions from '../../../actions';
import i18n from '../../../languages';
import ActorType from '../../../proptypes/Actor';
import { isModerating } from '../../../permissions/moderation';
import { EMPTY } from '../../../utils/moderation';
import ModerationWhy from '../../moderation/ModerationWhy';
import DialogConfirm from '../../../components/DialogConfirm';

// Disable, and re-enable.
//
// The reversible one, and the card is deliberately light because of it — no
// typed confirmation, no step-up. Making an administrator type an alias to
// flip a switch they can flip straight back trains them to type aliases
// without reading, which is exactly the habit the two cards below it depend on
// them NOT having.
//
// One button whose label follows the state, rather than a toggle. A toggle in
// a Danger zone invites a stray click; a button that says what it will do does
// not.
const ActorsSettingsDisable = (props) => {
  const {
    actor,
    namespace,
    viewer = null,
    alertSuccess,
    alertError,
    readActor,
  } = props;

  const [submitting, setSubmitting] = useState(false);
  // Turning off a profile that is not theirs, an administrator says why
  // (roadmap row 158): its owner, or its admins, read it.
  const [why, setWhy] = useState(EMPTY);
  const [asking, setAsking] = useState(false);

  const copy = (key, options) => {
    return i18n.t(`${namespace}:settings.disablePrompts.${key}`, options);
  };

  // `enabled` arrives from the API. It has been in the response since
  // MapNodeItem started assigning it — before that it was declared and never
  // populated, so this card would have read every actor as disabled.
  const isEnabled = actor.enabled !== false;
  const asksWhy = isEnabled && isModerating(viewer, actor);

  const submit = () => {
    setSubmitting(true);

    return api[namespace][singularize(namespace)].lifecycle
      .editEnabled(actor, !isEnabled, asksWhy ? why : null)
      .then((response) => {
        if (response.status === 204) {
          // Already in that state. Nothing to celebrate and nothing wrong.
          return readActor(utils.node.readIdentifier(actor, namespace), namespace);
        }

        alertSuccess(copy(isEnabled ? 'disabled' : 'enabled'));
        return readActor(utils.node.readIdentifier(actor, namespace), namespace);
      })
      .catch((err) => {
        const status = err && err.response && err.response.status;
        const body = (err && err.response && err.response.data) || {};

        if (status === 409) {
          alertError(body.message || copy('errors.lastSuperAdmin'));
          return null;
        }

        if (status === 403) {
          alertError(copy('errors.forbidden'));
          return null;
        }

        alertError(copy('errors.generic'));
        return null;
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <>
      <CardContent>
        <Typography
          variant="body2"
          color="textSecondary"
          sx={{ marginBottom: '16px' }}
        >
          {copy(isEnabled ? 'description' : 'descriptionDisabled')}
        </Typography>

        {/* The one thing that makes this card worth reading rather than
            skipping: it says what this is NOT. Disabling looks like the other
            two from the outside — the actor stops appearing — and somebody
            reaching for it to remove content permanently would be badly
            surprised. */}
        <Typography variant="body2" color="textSecondary">
          {copy('reversible')}
        </Typography>
      </CardContent>
      <CardActions sx={{ justifyContent: 'flex-end' }}>
        <Button
          fullWidth
          onClick={() => {
            if (asksWhy) {
              setWhy(EMPTY);
              setAsking(true);
              return;
            }
            submit();
          }}
          color={isEnabled ? 'secondary' : 'primary'}
          variant="contained"
          disabled={submitting}
        >
          {copy(isEnabled ? 'action' : 'actionEnable')}
        </Button>
      </CardActions>
      {/* Turning off what is not theirs, an administrator is asked why in
          a dialog: the card has no step of its own to ask it in. */}
      <DialogConfirm
        open={asking}
        onClose={() => { setAsking(false); }}
        onConfirm={() => {
          setAsking(false);
          submit();
        }}
        title={copy('action')}
        message={i18n.t('appeals:why.ask')}
        confirm={copy('action')}
        content={<ModerationWhy value={why} onChange={setWhy} />}
      />
    </>
  );
};

ActorsSettingsDisable.propTypes = {
  actor: ActorType.isRequired,
  namespace: PropTypes.string.isRequired,
  viewer: PropTypes.shape({
    id: PropTypes.number,
    personType: PropTypes.string,
  }),
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  readActor: PropTypes.func.isRequired,
};

const mapStateToProps = (namespace) => {
  return (state) => {
    const { [namespace]: { current: actor } } = state[namespace];
    return { actor, namespace, viewer: state.session.viewer };
  };
};

const mapDispatchToProps = (namespace) => {
  return (dispatch) => {
    return {
      readActor: (id) => {
        return dispatch(actions[namespace].read(id, namespace));
      },
      alertSuccess: (message) => {
        return dispatch(actions.app.alert.success(message));
      },
      alertError: (message) => {
        return dispatch(actions.app.alert.error(message));
      },
    };
  };
};

export default (namespace) => {
  return connect(
    mapStateToProps(namespace),
    mapDispatchToProps(namespace),
  )(ActorsSettingsDisable);
};
