import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { useParams } from 'react-router-dom';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

import LocationIcon from '@mui/icons-material/LocationOn';

import LocationMenu from '../Menu';
import FollowLocation from '../../feeds/FollowLocation';
import LocationForm from './EditForm';
import actions from '../../../actions';
import form from '../../../utils/form';
import i18n from '../../../languages';
import utils from '../../../utils';
import reportPermissions from '../../../permissions/report';

import LocationsType from '../../../proptypes/Locations';

import PersonType from '../../../proptypes/Person';
import { AnahitaMap } from '../../../components/Maps';
import Inbounds from '../../inbounds';
import Progress from '../../../components/Progress';
import HeaderMeta from '../../../components/HeaderMeta';

const MAP_HEIGHT = 320;

const { getAddress } = utils.node;
const fieldNames = ['name', 'address'];

if (!process.env.REACT_APP_LOCATION_FIXED_CITY) {
  fieldNames.push('city');
}

if (!process.env.REACT_APP_LOCATION_FIXED_STATE_PROVINCE) {
  fieldNames.push('state_province');
}

if (!process.env.REACT_APP_LOCATION_FIXED_COUNTRY) {
  fieldNames.push('country');
}

fieldNames.push('postal_code');

const formFields = form.createFormFields(fieldNames);

const LocationsRead = ({
  readItem,
  editItem,
  alertSuccess,
  alertError,
  inboundsCount,
  isFetching,
  error,
  success,
  viewer,
  items,
}) => {
  const { id } = useParams();
  const { current: location } = items;
  const [isEditing, setIsEditing] = useState(false);
  const [fields, setFields] = useState(formFields);
  // The pin, once moved; until then the location's own point is shown, and
  // an edit that leaves it sends none, so a changed address is looked up.
  const [point, setPoint] = useState(null);

  // The address whose location has been read or failed to be. Until then
  // the store may hold the location read before it, which is not shown, nor
  // its posts.
  const [settled, setSettled] = useState(null);
  useEffect(() => {
    const done = () => { setSettled(id); };
    const asked = readItem(id);
    if (asked && asked.then) {
      asked.then(done, done);
    } else {
      done();
    }
  }, [readItem, id]);

  useEffect(() => {
    if (error) {
      alertError('Something went wrong!');
    }

    if (success) {
      alertSuccess('Updated successfully.');
    }
  }, [error, alertError, success, alertSuccess]);

  const handleEdit = () => {
    setPoint(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleOnChange = (event) => {
    const { target } = event;
    const { name, value } = target;

    location[name] = value;

    const newFields = form.validateField(target, fields);

    setFields({ ...newFields });
  };

  const handleOnSubmit = (event) => {
    event.preventDefault();

    const { target } = event;
    const newFields = form.validateForm(target, fields);

    if (form.isValid(newFields)) {
      const formData = form.fieldsToData(newFields);

      formData.city = process.env.REACT_APP_LOCATION_FIXED_CITY || formData.city;

      formData.state_province =
      process.env.REACT_APP_LOCATION_FIXED_STATE_PROVINCE ||
      formData.state_province;

      formData.country = process.env.REACT_APP_LOCATION_FIXED_COUNTRY || formData.country;

      if (point) {
        formData.latitude = point.latitude;
        formData.longitude = point.longitude;
      }

      editItem({
        id: location.id,
        ...formData,
      });
    }

    setFields({ ...newFields });
  };

  const isOther = Boolean(location.id) && String(location.id) !== String(id).split('-')[0];
  if ((!location.id && isFetching) || (isOther && settled !== id && !error)) {
    return (
      <Progress key="location-progress" />
    );
  }

  const { authorized } = location;
  const canAdminister = authorized && authorized.administration;

  return (
    <>
      <HeaderMeta
        title={location.name}
      />
      <Card>
        <CardHeader
          avatar={
            <Avatar>
              <LocationIcon />
            </Avatar>
          }
          title={
            <Typography variant="h6">
              {location.name}
            </Typography>
          }
          subheader={i18n.t('inbounds:count', {
            count: inboundsCount,
          })}
          action={(canAdminister || reportPermissions.canAdd(viewer, location)) &&
            <LocationMenu
              location={location}
              viewer={viewer}
              handleEdit={handleEdit}
              canAdminister={Boolean(canAdminister)}
            />}
        />
        {isEditing &&
          <LocationForm
            fields={fields}
            location={location}
            handleOnChange={handleOnChange}
            handleOnSubmit={handleOnSubmit}
            isFetching={isFetching}
            point={point || {
              latitude: Number(location.latitude),
              longitude: Number(location.longitude),
            }}
            onPointChange={setPoint}
            actions={[
              <Button
                onClick={handleCancel}
                fullWidth
                key="location-action-cancel"
              >
                {i18n.t('actions:cancel')}
              </Button>,
              <Button
                type="submit"
                color="primary"
                variant="contained"
                fullWidth
                key="location-action-update"
              >
                {i18n.t('actions:update')}
              </Button>,
            ]}
          />}
        {location.id && !isEditing &&
          <AnahitaMap
            locations={[location]}
            height={MAP_HEIGHT}
          />}
        {/* No room kept for an address there is not. */}
        {getAddress(location) &&
          <CardContent>
            <Typography variant="caption">
              {getAddress(location)}
            </Typography>
          </CardContent>}
        {/* Following a place is keeping a feed of it on the home page. */}
        {viewer.id > 0 && location.id > 0 && !isEditing &&
          <CardActions sx={{ justifyContent: 'flex-end' }}>
            <FollowLocation location={location} />
          </CardActions>}
      </Card>
      {location.id > 0 &&
        <Inbounds tag={location} />}
    </>
  );
};

const mapStateToProps = (state) => {
  const {
    locations: items,
    error,
    success,
    isFetching,
  } = state.locations;

  const {
    total,
  } = state.inbounds;

  const inboundsCount = total;

  const { viewer } = state.session;

  return {
    items,
    inboundsCount,
    error,
    success,
    isFetching,
    viewer,
  };
};

LocationsRead.propTypes = {
  readItem: PropTypes.func.isRequired,
  editItem: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
  alertSuccess: PropTypes.func.isRequired,
  items: LocationsType.isRequired,
  inboundsCount: PropTypes.number.isRequired,
  isFetching: PropTypes.bool.isRequired,
  error: PropTypes.string.isRequired,
  success: PropTypes.bool.isRequired,
  viewer: PersonType.isRequired,
};

const mapDispatchToProps = (dispatch) => {
  return {
    readItem: (slug) => {
      const id = slug.split('-')[0];
      return dispatch(actions.locations.read(id));
    },
    editItem: (node) => {
      return dispatch(actions.locations.edit(node));
    },
    alertSuccess: (message) => {
      return dispatch(actions.app.alert.success(message));
    },
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(LocationsRead);
