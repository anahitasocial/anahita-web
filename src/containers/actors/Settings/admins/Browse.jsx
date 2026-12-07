import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import ListItemSecondaryAction from '@mui/material/ListItemSecondaryAction';

import RemoveIcon from '@mui/icons-material/Close';

import Add from './Add';
import ActorAvatar from '../../../../components/ActorAvatar';
import Progress from '../../../../components/Progress';

import ActorsType from '../../../../proptypes/Actors';
import ActorType from '../../../../proptypes/Actor';
import actions from '../../../../actions';
import i18n from '../../../../languages';
import utils from '../../../../utils';

const { getActorName } = utils.node;
const { displayHandle } = utils.federation;

const ActorsSettingsAdminsBrowse = ({
  browseList,
  resetList,
  removeAdmin,
  alertError,
  alertSuccess,
  actor,
  admins,
  isFetching,
  error,
  success,
  namespace,
}) => {
  if (admins.allIds.length === 0 && isFetching) {
    return (
      <Progress />
    );
  }

  useEffect(() => {
    browseList(actor);

    return () => {
      resetList();
    };
  }, [actor.id]);

  useEffect(() => {
    if (error) {
      alertError(i18n.t('prompts:updated.error'));
    }

    if (success) {
      alertSuccess(i18n.t('prompts:updated.success'));
    }
  }, [error, success]);

  const handleRemove = (admin) => {
    removeAdmin({ actor, admin });
  };

  const AddAdmin = Add(namespace);

  return (
    <>
      <div style={{ margin: 16 }}>
        <AddAdmin />
      </div>
      <List>
        {admins.allIds.map((adminId) => {
          const admin = admins.byId[adminId];
          const key = `admin_${admin.id}`;
          return (
            <ListItem
              key={key}
            >
              <ListItemAvatar>
                <ActorAvatar actor={admin} linked />
              </ListItemAvatar>
              <ListItemText
                primary={getActorName(admin)}
                secondary={displayHandle(admin)}
                slotProps={{
                  primary: { noWrap: true },
                  secondary: { noWrap: true },
                }}
              />
              <ListItemSecondaryAction>
                <IconButton
                  onClick={() => {
                    handleRemove(admin);
                  }}
                  aria-label={i18n.t('actions:remove')}
                  size="large"
                >
                  <RemoveIcon />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
          );
        })}
      </List>
    </>
  );
};

ActorsSettingsAdminsBrowse.propTypes = {
  actor: ActorType.isRequired,
  browseList: PropTypes.func.isRequired,
  resetList: PropTypes.func.isRequired,
  removeAdmin: PropTypes.func.isRequired,
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  admins: ActorsType.isRequired,
  error: PropTypes.string.isRequired,
  success: PropTypes.bool.isRequired,
  isFetching: PropTypes.bool.isRequired,
  namespace: PropTypes.string.isRequired,
};

const mapStateToProps = (namespace) => {
  return (state) => {
    const {
      [namespace]: {
        current: actor,
      },
    } = state[namespace];

    const {
      [`${namespace}_admins`]: admins,
      isFetching,
      error,
      success,
    } = state[`${namespace}Admins`];

    return {
      actor,
      admins,
      namespace,
      error,
      success,
      isFetching,
    };
  };
};

const mapDispatchToProps = (namespace) => {
  return (dispatch) => {
    return {
      browseList: (params) => {
        return dispatch(actions[namespace].settings.admins.browse(params));
      },
      resetList: () => {
        return dispatch(actions[namespace].settings.admins.reset());
      },
      removeAdmin: (params) => {
        return dispatch(actions[namespace].settings.admins.deleteItem(params));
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
  )(ActorsSettingsAdminsBrowse);
};
