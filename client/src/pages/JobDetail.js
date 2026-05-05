import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useParams, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Typography,
  Chip,
  Grid,
  Card,
  CardContent,
  Divider,
  Stack,
  CircularProgress,
  Alert,
  Button
} from '@mui/material';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import DriverNavigationMap from '../components/Driver/DriverNavigationMap';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const statusColors = {
  open: 'success',
  assigned: 'warning',
  in_progress: 'info',
  completed: 'default',
  cancelled: 'error'
};

const JobDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mapEnabled, setMapEnabled] = useState(false);
  const [actionError, setActionError] = useState('');
  const [assigningId, setAssigningId] = useState(null);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`${API_URL}/jobs/${id}`);
        setJob(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load job');
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleAssignDriver = async (applicationId) => {
    try {
      setAssigningId(applicationId);
      setActionError('');
      await axios.put(`${API_URL}/jobs/${id}/applications/${applicationId}`, {
        status: 'accepted'
      });
      const { data } = await axios.get(`${API_URL}/jobs/${id}`);
      setJob(data);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to assign driver');
    } finally {
      setAssigningId(null);
    }
  };

  const initialDestination = useMemo(() => {
    const coords = job?.location?.coordinates;
    if (Array.isArray(coords) && coords.length === 2 && (coords[0] !== 0 || coords[1] !== 0)) {
      return [coords[1], coords[0]];
    }

    const address = job?.location?.address || '';
    const match = address.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
    if (!match) {
      return null;
    }

    const lat = Number(match[1]);
    const lng = Number(match[2]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return null;
    }

    return [lat, lng];
  }, [job?.location?.coordinates, job?.location?.address]);

  const currentUserId = user?.id || user?._id;
  const isAssignedDriver = user?.role === 'driver'
    && job?.driver
    && job.driver._id
    && job.driver._id.toString() === currentUserId?.toString();

  useEffect(() => {
    const shouldAutoEnable = Boolean(location.state?.autoEnableMap) || isAssignedDriver;
    setMapEnabled(shouldAutoEnable);
  }, [job?._id, location.state, isAssignedDriver]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
        <Button variant="outlined" component={RouterLink} to="/jobs">
          Back to jobs
        </Button>
      </Box>
    );
  }

  if (!job) {
    return null;
  }

  const isApplicant = user?.role === 'driver'
    && job.applications?.some((app) => {
      const driverId = app?.driver?._id || app?.driver;
      return driverId?.toString() === currentUserId?.toString();
    });

  const formattedCoordinates = initialDestination
    ? `${initialDestination[0].toFixed(6)}, ${initialDestination[1].toFixed(6)}`
    : null;

  const shouldShowNavigation = user?.role === 'driver' && (isAssignedDriver || isApplicant);
  const isFarmerOwner = user?.role === 'farmer'
    && job.farmer
    && job.farmer._id
    && job.farmer._id.toString() === currentUserId?.toString();

  return (
    <Box sx={{
      backgroundColor: '#fffde7',
      minHeight: '100vh',
      p: 3
    }}>
      <Stack direction="row" alignItems="center" spacing={2} mb={2}>
        <Typography variant="h4" fontWeight="bold">
          {job.title}
        </Typography>
        <Chip
          label={job.status?.replace('_', ' ').toUpperCase()}
          color={statusColors[job.status] || 'default'}
          size="small"
        />
      </Stack>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Description</Typography>
              <Typography variant="body1" color="text.secondary" mb={2}>
                {job.description}
              </Typography>

              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>Land & Crops</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" mb={2}>
                <Chip label={`${job.landDetails?.size} acres`} size="small" />
                {job.landDetails?.soilType && (
                  <Chip label={`Soil: ${job.landDetails.soilType}`} size="small" />
                )}
                {job.landDetails?.cropTypes?.map((crop) => (
                  <Chip key={crop} label={crop} size="small" />
                ))}
              </Stack>

              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Cultivation Type
              </Typography>
              <Chip label={job.cultivationType} size="small" color="success" />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>At a glance</Typography>
              <Stack spacing={1.5}>
                <Typography variant="body2"><strong>Location:</strong> {job.location?.address}</Typography>
                <Typography variant="body2"><strong>Start:</strong> {job.timeline?.startDate ? new Date(job.timeline.startDate).toLocaleDateString() : '—'}</Typography>
                {job.timeline?.endDate && (
                  <Typography variant="body2"><strong>End:</strong> {new Date(job.timeline.endDate).toLocaleDateString()}</Typography>
                )}
                {(job.budget?.min || job.budget?.max) && (
                  <Typography variant="body2"><strong>Budget:</strong> ₹{job.budget?.min || 0} - ₹{job.budget?.max || 0}</Typography>
                )}
                {job.equipmentRequired?.length > 0 && (
                  <Stack spacing={0.5}>
                    <Typography variant="body2" fontWeight={600}>Equipment</Typography>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap">
                      {job.equipmentRequired.map((eq) => (
                        <Chip key={eq} label={eq} size="small" />
                      ))}
                    </Stack>
                  </Stack>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>People</Typography>
              <Stack spacing={1.5}>
                <Typography variant="body2">
                  <strong>Farmer:</strong> {job.farmer?.name} ({job.farmer?.email})
                </Typography>
                {job.driver && (
                  <Typography variant="body2">
                    <strong>Driver:</strong> {job.driver?.name} ({job.driver?.email})
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {isFarmerOwner && job.status === 'open' && job.applications?.length > 0 && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Driver Applications</Typography>
                {actionError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {actionError}
                  </Alert>
                )}
                <Stack spacing={2}>
                  {job.applications.map((application) => (
                    <Box key={application._id} sx={{ border: '1px solid #eee', borderRadius: 1, p: 2 }}>
                      <Stack spacing={1}>
                        <Typography variant="subtitle2">
                          {application.driver?.name} ({application.driver?.email})
                        </Typography>
                        {application.message && (
                          <Typography variant="body2" color="text.secondary">
                            {application.message}
                          </Typography>
                        )}
                        {application.proposedPrice != null && (
                          <Typography variant="body2">
                            Proposed price: ₹{application.proposedPrice}
                          </Typography>
                        )}
                        <Button
                          variant="contained"
                          onClick={() => handleAssignDriver(application._id)}
                          disabled={assigningId === application._id}
                        >
                          {assigningId === application._id ? 'Assigning...' : 'Assign Driver'}
                        </Button>
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        )}

        {shouldShowNavigation && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="h6" gutterBottom>Work Location</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {job.location?.address || 'Location not specified'}
                    </Typography>
                    {formattedCoordinates && (
                      <Typography variant="body2" color="text.secondary">
                        Coordinates: {formattedCoordinates}
                      </Typography>
                    )}
                  </Box>
                  <Button
                    variant="contained"
                    onClick={() => setMapEnabled(true)}
                    disabled={mapEnabled}
                  >
                    {mapEnabled ? 'Map Enabled' : 'Confirm Address'}
                  </Button>
                  <DriverNavigationMap
                    job={job}
                    enabled={mapEnabled}
                    initialDestination={initialDestination}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      <Box mt={3}>
        <Button variant="outlined" component={RouterLink} to="/jobs">
          Back to jobs
        </Button>
      </Box>
    </Box>
  );
};

export default JobDetail;