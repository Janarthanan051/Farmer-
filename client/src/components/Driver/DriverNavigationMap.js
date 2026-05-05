import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, Polyline, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { MyLocation } from '@mui/icons-material';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow
});

const DEFAULT_CENTER = [13.0827, 80.2707];

const DestinationPicker = ({ onSelect }) => {
  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng;
      onSelect([lat, lng]);
    }
  });

  return null;
};

const DriverNavigationMap = ({ job, enabled, initialDestination }) => {
  const [destination, setDestination] = useState(null);
  const [origin, setOrigin] = useState(null);
  const [destinationInput, setDestinationInput] = useState('');
  const [locationError, setLocationError] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [routeLine, setRouteLine] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [isRouting, setIsRouting] = useState(false);
  const hasOrigin = Boolean(origin);

  const mapCenter = useMemo(() => {
    if (destination) {
      return destination;
    }

    const jobCoords = job?.location?.coordinates;
    if (
      Array.isArray(jobCoords)
      && jobCoords.length === 2
      && (jobCoords[0] !== 0 || jobCoords[1] !== 0)
    ) {
      return [jobCoords[1], jobCoords[0]];
    }

    return DEFAULT_CENTER;
  }, [destination, job]);

  useEffect(() => {
    setDestination(null);
    setDestinationInput('');
  }, [job?._id]);

  useEffect(() => {
    if (!enabled || !initialDestination || destination) {
      return;
    }

    setDestination(initialDestination);
    setDestinationInput(`${initialDestination[0]}, ${initialDestination[1]}`);
  }, [enabled, initialDestination, destination]);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError('Location not supported in this browser.');
      return;
    }

    if (!window.isSecureContext) {
      setLocationError('Location requires HTTPS or localhost.');
      return;
    }

    setIsLocating(true);
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setOrigin([position.coords.latitude, position.coords.longitude]);
        setLocationError('');
        setIsLocating(false);
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError('Location permission denied. Enable it to use current location.');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationError('Location unavailable. Try again.');
        } else if (error.code === error.TIMEOUT) {
          setLocationError('Location request timed out.');
        } else {
          setLocationError('Unable to get current location.');
        }
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Location not supported in this browser.');
      return;
    }

    if (!window.isSecureContext) {
      setLocationError('Location requires HTTPS or localhost.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setOrigin([position.coords.latitude, position.coords.longitude]);
        setLocationError('');
        setIsLocating(false);
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError('Location permission denied. Enable it to use current location.');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationError('Location unavailable. Try again.');
        } else if (error.code === error.TIMEOUT) {
          setLocationError('Location request timed out.');
        } else {
          setLocationError('Unable to get current location.');
        }
        setOrigin(null);
        setIsLocating(false);
      }
    );
  };

  const handleDestinationInput = (event) => {
    const value = event.target.value;
    setDestinationInput(value);

    const parts = value.split(',').map((part) => Number(part.trim()));
    if (parts.length === 2 && parts.every((part) => Number.isFinite(part))) {
      setDestination([parts[0], parts[1]]);
    }
  };

  const handleShowRoute = async () => {
    if (!origin || !destination) {
      return;
    }

    const originParam = `${origin[1]},${origin[0]}`;
    const destinationParam = `${destination[1]},${destination[0]}`;

    setIsRouting(true);
    try {
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${originParam};${destinationParam}?overview=full&geometries=geojson`
      );
      const data = await response.json();
      const coordinates = data.routes?.[0]?.geometry?.coordinates;
      const distance = data.routes?.[0]?.distance;
      const duration = data.routes?.[0]?.duration;

      if (!coordinates || coordinates.length === 0) {
        setRouteLine(null);
        setRouteInfo(null);
        return;
      }

      const route = coordinates.map(([lng, lat]) => [lat, lng]);
      setRouteLine(route);
      setRouteInfo({
        distanceKm: distance ? distance / 1000 : null,
        durationMin: duration ? duration / 60 : null
      });
    } catch (err) {
      setRouteLine(null);
      setRouteInfo(null);
    } finally {
      setIsRouting(false);
    }
  };


  if (!enabled) {
    return (
      <Card>
        <CardContent>
          <Stack spacing={1}>
            <Typography variant="h6">🧭 Navigation to Worksite</Typography>
            <Typography variant="body2" color="text.secondary">
              Confirm the job address to enable the map.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Box>
            <Typography variant="h6" gutterBottom>
              🧭 Navigation to Worksite
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Tap the map to set your destination, then open directions.
            </Typography>
          </Box>

          <Stack spacing={1}>
            <TextField
              label="Destination (lat, lng)"
              placeholder="13.0827, 80.2707"
              value={destinationInput}
              onChange={handleDestinationInput}
              size="small"
            />
            <Typography variant="caption" color={hasOrigin ? 'text.secondary' : 'warning.main'}>
              {hasOrigin
                ? `Origin: ${origin[0].toFixed(6)}, ${origin[1].toFixed(6)}`
                : 'Origin not available. Allow location to enable directions.'}
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Button
                variant="outlined"
                startIcon={<MyLocation />}
                onClick={handleUseMyLocation}
                disabled={isLocating}
              >
                {isLocating ? 'Locating...' : 'Use My Location'}
              </Button>
              <Button
                variant="contained"
                onClick={handleShowRoute}
                disabled={!destination || !hasOrigin || isRouting}
              >
                {isRouting ? 'Routing...' : 'Show Route'}
              </Button>
            </Stack>
          </Stack>

          <Divider />

          {locationError && (
            <Typography variant="body2" color="error">
              {locationError}
            </Typography>
          )}

          {routeInfo && (
            <Typography variant="body2" color="text.secondary">
              {routeInfo.distanceKm != null && routeInfo.durationMin != null
                ? `Distance: ${routeInfo.distanceKm.toFixed(1)} km • ETA: ${Math.round(routeInfo.durationMin)} min`
                : 'Route ready'}
            </Typography>
          )}

          <Box sx={{ height: 320, width: '100%' }}>
            <MapContainer
              center={mapCenter}
              zoom={destination ? 14 : 10}
              scrollWheelZoom
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <DestinationPicker onSelect={setDestination} />
              {routeLine && <Polyline positions={routeLine} color="#2E7D32" weight={4} />}
            </MapContainer>
          </Box>

          {job ? (
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Active job
              </Typography>
              <Typography variant="body2">
                {job.title} {job.location?.address ? `• ${job.location.address}` : ''}
              </Typography>
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No active job yet. Select a destination when you pick a job.
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

DriverNavigationMap.defaultProps = {
  job: null,
  enabled: true,
  initialDestination: null
};

export default DriverNavigationMap;
