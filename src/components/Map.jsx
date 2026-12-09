import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import LocationType from '../proptypes/Location';
import utils from '../utils';

const { getURL } = utils.node;

// The marker's picture, from the imported assets. Leaflet's default icon puts
// the folder it finds from its stylesheet in front of whatever address it is
// given, so the address the bundler gives came out twice and the marker did
// not show. A plain icon uses the addresses as they are; its sizes are the
// default marker's.
export const MARKER_ICON = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

// Where map tiles come from. The default is OpenStreetMap's public tile
// server, which sees the address of everybody who opens a map and asks heavy
// users to host their own. REACT_APP_MAP_TILE_URL points the map at another
// server, in Leaflet's {s}/{z}/{x}/{y} form; the attribution is whatever that
// server's licence asks for.
export const TILE_URL = process.env.REACT_APP_MAP_TILE_URL ||
  'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
export const TILE_ATTRIBUTION = process.env.REACT_APP_MAP_TILE_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const DEFAULT_CENTER = [-3.745, -38.523];
const DEFAULT_ZOOM = 13;

// A single location fits to a bounding box of zero size, which would zoom all
// the way in — cap it the way the Google map used to.
const MAX_FIT_ZOOM = 16;

const hasCoordinates = (location) => {
  return Number.isFinite(Number(location.latitude)) &&
    Number.isFinite(Number(location.longitude));
};

const getPoints = (locations) => {
  return locations.filter(hasCoordinates).map((location) => {
    return [Number(location.latitude), Number(location.longitude)];
  });
};

const FitBounds = ({ locations }) => {
  const map = useMap();
  const points = getPoints(locations);

  // Depend on the coordinates by value: `locations` is a fresh array on every
  // render, and re-fitting on each one would fight the user's panning.
  const pointsKey = points.join('|');

  useEffect(() => {
    if (points.length === 0) {
      return;
    }

    map.fitBounds(L.latLngBounds(points), {
      maxZoom: MAX_FIT_ZOOM,
      padding: [24, 24],
    });
  }, [map, pointsKey]);

  return null;
};

FitBounds.propTypes = {
  locations: PropTypes.arrayOf(LocationType).isRequired,
};

// Pressing a marker opens the place it stands for. `linked` off is for a
// point that is no place on the site, such as an event's own address.
// `onChoose` makes pressing one choose it instead, as narrowing a
// collection does (roadmap row 204); while any is `chosen`, the rest are
// paler.
const AnahitaMap = ({
  locations = [],
  width = '100%',
  height = 400,
  linked = true,
  onChoose = null,
  chosen = null,
  ...other
}) => {
  const navigate = useNavigate();

  return (
    <MapContainer
      style={{
        width,
        height,
      }}
      center={DEFAULT_CENTER}
      zoom={DEFAULT_ZOOM}
      scrollWheelZoom={false}
      attributionControl={false}
      {...other}
    >
      <TileLayer
        url={TILE_URL}
        attribution={TILE_ATTRIBUTION}
      />
      <FitBounds locations={locations} />
      {locations.filter(hasCoordinates).map((location) => {
        const key = `map-marker-${location.id}`;
        const { name, longitude, latitude } = location;
        return (
          <Marker
            key={key}
            position={[Number(latitude), Number(longitude)]}
            icon={MARKER_ICON}
            title={name}
            alt={name}
            interactive={linked || Boolean(onChoose)}
            opacity={chosen && chosen.length > 0 && !chosen.includes(location.id) ? 0.5 : 1}
            eventHandlers={(() => {
              if (onChoose) {
                return { click: () => { onChoose(location); } };
              }
              return linked ? { click: () => { navigate(getURL(location)); } } : {};
            })()}
          />
        );
      })}
    </MapContainer>
  );
};

AnahitaMap.propTypes = {
  locations: PropTypes.arrayOf(LocationType),
  width: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
  ]),
  height: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
  ]),
  linked: PropTypes.bool,
  onChoose: PropTypes.func,
  // The ids of the locations chosen.
  chosen: PropTypes.arrayOf(PropTypes.number),
};

export default AnahitaMap;
