import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { singularize } from 'inflection';
import ActorDeleteForm from '../Forms/Delete';
import StepUp from '../../auth/StepUp';
import api from '../../../api';
import Progress from '../../../components/Progress';
import actions from '../../../actions';
import { graceDays } from '../../../utils/deletion';
import form from '../../../utils/form';
import i18n from '../../../languages';
import utils from '../../../utils';

import ActorType from '../../../proptypes/Actor';
import { isModerating } from '../../../permissions/moderation';
import { EMPTY } from '../../../utils/moderation';
import ModerationWhy from '../../moderation/ModerationWhy';
import PersonType from '../../../proptypes/Person';

const formFields = form.createFormFields(['alias']);

// purgeDate is the day the sweeper will erase the profile, formatted for
// somebody to read and act on.
//
// Computed client-side because the delete response carries no body. That is
// accurate to the day, which is what the person needs — the sweeper runs
// hourly against the same window, so the two cannot drift by more than an hour.
// The days are the site's (ACCOUNT_GRACE_DAYS), from NodeInfo.
const purgeDate = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const ActorsSettingsDelete = (props) => {
  const {
    deleteActor,
    restoreActor,
    readActor,
    logout,
    alertSuccess,
    alertError,
    actor,
    viewer,
    isFetching,
    namespace,
    onAppeal,
  } = props;
  const grace = useSelector((state) => { return graceDays(state.app.nodeInfo); });
  const navigate = useNavigate();
  const [fields, setFields] = useState(formFields);
  const [stepUpOpen, setStepUpOpen] = useState(false);
  // Deleting a profile that is not theirs, an administrator says why
  // (roadmap row 158): its owner, or its admins, read it.
  const [why, setWhy] = useState(EMPTY);
  const asksWhy = isModerating(viewer, actor);

  // Whether the server's administrators deleted it (roadmap row 158): then
  // its admins appeal, and only an administrator restores. Their decision
  // is the newest, made as it was deleted; a deletion of its admins' own
  // since then, after a restore, is theirs to undo again. An administrator
  // is not asked: they may restore it.
  const [byAdministrators, setByAdministrators] = useState(false);
  const { deletedAt } = actor;
  useEffect(() => {
    let live = true;
    setByAdministrators(false);
    if (actor.id && deletedAt && namespace !== 'people' && !utils.node.isAdmin(viewer)) {
      api.abuseReports.browseDecisions({ profileId: actor.id, limit: 1 })
        .then(({ data }) => {
          const newest = (data.data || [])[0];
          const accepted = newest && newest.appeal && newest.appeal.status === 'accepted';
          // A minute's slack: the decision is logged just after the deletion.
          const asDeleted = newest &&
            new Date(newest.createdAt).getTime() >= new Date(deletedAt).getTime() - 60000;
          if (live) {
            setByAdministrators(Boolean(newest && newest.action === 'profile-deleted' &&
              asDeleted && !accepted));
          }
        })
        .catch(() => {
          return null;
        });
    }
    return () => {
      live = false;
    };
  }, [actor.id, deletedAt, namespace, viewer]);

  // What the deletion would cost. null while unknown, and the form renders
  // without it rather than blocking — the figures make the warning concrete,
  // but a slow or failing count must not stand between somebody and a
  // decision they are entitled to make.
  const [counts, setCounts] = useState(null);

  // Read when the card mounts, not when the page loads: the Danger zone is a
  // tab, and a count nobody is about to act on is a query nobody needed.
  //
  // Failure is silent on purpose. A 403 here means the viewer may not delete
  // this profile, which the delete itself will say far more clearly than an
  // error toast on a tab they just opened.
  useEffect(() => {
    let live = true;

    if (actor.id) {
      api[namespace][singularize(namespace)].deletionCounts.read(actor)
        .then((response) => {
          if (live) {
            setCounts(response.data);
          }
          return response;
        })
        .catch(() => {
          return null;
        });
    }

    // Guards against setting state on an unmounted card: the Danger zone is a
    // tab, and switching away before the counts land would otherwise warn.
    return () => {
      live = false;
    };
  }, [actor.id, namespace]);

  const handleOnChange = (event) => {
    const { target } = event;
    const newFields = form.validateField(target, fields);

    setFields({ ...newFields });
  };

  // Undo, for a group whose grace period has not run out.
  //
  // Re-reads the actor rather than trusting the response, so the card flips
  // back to the delete form from the store the rest of the page reads —
  // otherwise it would still believe the group was scheduled.
  const handleOnRestore = () => {
    restoreActor(actor)
      .then(() => {
        alertSuccess(i18n.t(`${namespace}:settings.deletePrompts.restored`));
        return readActor(actor.id, namespace);
      })
      .catch((failure) => {
        const reason = failure && failure.response && failure.response.data &&
          failure.response.data.error;
        // The administrators deleted it: appealed, not restored.
        if (reason === 'deleted_by_administrators') {
          setByAdministrators(true);
          alertError(i18n.t(`${namespace}:settings.deletePrompts.byAdministrators`));
          return;
        }
        // 404 means the sweeper reached it first. There is no second chance,
        // so the message says so rather than inviting a retry.
        alertError(i18n.t(`${namespace}:settings.deletePrompts.errors.restoreFailed`));
      });
  };

  // The deletion itself, separated from the form event so the step-up dialog
  // can run it once a proof arrives.
  const submitDelete = () => {
    const isViewer = actor.id === viewer.id;
    return deleteActor(actor, asksWhy ? why : null)
      .then(() => {
        // Deleting your own profile signs you out — every session was
        // revoked server-side the moment it was scheduled, so staying on
        // the page would only mean discovering that on the next request.
        if (isViewer) {
          logout();
          alertSuccess(i18n.t('actor:delete.scheduled', {
            date: purgeDate(grace),
          }));
        } else {
          alertSuccess(i18n.t('prompts:deleted.success'));
        }

        navigate(`/${namespace}/`, { replace: true });
      })
      .catch((err) => {
        // There was no catch here at all. actions/create.js rejects the
        // outer promise, so every failure was an unhandled rejection and
        // the person saw nothing happen — no error, no navigation, just a
        // button that had stopped working.
        const status = err && err.response && err.response.status;
        const body = (err && err.response && err.response.data) || {};

        // Still possible after the dialog: the proof expired, or was used up
        // by another action, before the delete arrived.
        //
        // 403 carries two different meanings here, and telling them apart
        // is what stops a loop: "step_up_required" opens the dialog, while
        // a plain 403 means this viewer may not delete the profile at all.
        // Opening the dialog for the second would have the person prove
        // themselves, retry, be refused, and be shown the dialog again with
        // no way out.
        if (status === 403 && body.error === 'step_up_required') {
          setStepUpOpen(true);
          return;
        }

        if (status === 403) {
          alertError(i18n.t('actor:delete.errors.forbidden'));
          return;
        }

        // The last super administrator. The server's message names the way
        // out — promote somebody else, or step down first — and it is more
        // specific than anything worth restating here.
        if (status === 409) {
          alertError(body.message || i18n.t('actor:delete.errors.lastSuperAdmin'));
          return;
        }

        alertError(i18n.t('actor:delete.errors.generic'));
      });
  };

  const handleOnSubmit = (event) => {
    event.preventDefault();

    const { target } = event;
    const newFields = form.validateForm(target, fields);

    // Proof first, then the delete. person-service and group-service refuse
    // every deletion without a fresh step-up, so sending it first only
    // guaranteed a refused request — and a DELETE on the wire before the
    // person had confirmed who they were.
    if (form.isValid(newFields)) {
      setStepUpOpen(true);
    }

    setFields({ ...newFields });
  };

  if (!actor.id && isFetching) {
    return (
      <Progress />
    );
  }

  return (
    <>
      <ActorDeleteForm
        fields={fields}
        actor={actor}
        counts={counts}
        namespace={namespace}
        isFetching={isFetching}
        handleOnChange={handleOnChange}
        handleOnSubmit={handleOnSubmit}
        handleOnRestore={handleOnRestore}
        byAdministrators={byAdministrators}
        onAppeal={onAppeal}
        why={asksWhy ?
          <ModerationWhy value={why} onChange={setWhy} disabled={isFetching} /> :
          null}
      />
      <StepUp
        open={stepUpOpen}
        onVerified={() => {
          setStepUpOpen(false);
          submitDelete();
        }}
        onCancel={() => {
          return setStepUpOpen(false);
        }}
      />
    </>
  );
};

ActorsSettingsDelete.propTypes = {
  deleteActor: PropTypes.func.isRequired,
  restoreActor: PropTypes.func.isRequired,
  readActor: PropTypes.func.isRequired,
  logout: PropTypes.func.isRequired,
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  actor: ActorType.isRequired,
  viewer: PersonType.isRequired,
  namespace: PropTypes.string.isRequired,
  isFetching: PropTypes.bool.isRequired,
  onAppeal: PropTypes.func,
};

const mapStateToProps = (namespace) => {
  return (state) => {
    const {
      [namespace]: {
        current: actor,
      },
      success,
      isFetching,
    } = state[namespace];

    const { viewer } = state.session;

    return {
      actor,
      viewer,
      namespace,
      isFetching,
      success,
    };
  };
};

const mapDispatchToProps = (namespace) => {
  return (dispatch) => {
    return {
      deleteActor: (actor, why) => {
        return dispatch(actions[namespace].deleteItem(actor, why));
      },
      restoreActor: (actor) => {
        return dispatch(actions[namespace].restore(actor));
      },
      readActor: (id) => {
        return dispatch(actions[namespace].read(id, namespace));
      },
      logout: () => {
        return dispatch(actions.session.deleteItem());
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
  )(ActorsSettingsDelete);
};
