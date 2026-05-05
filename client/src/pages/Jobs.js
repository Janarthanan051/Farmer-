import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Fab,
  InputAdornment,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Add,
  LocationOn,
  Schedule,
  AttachMoney,
  Search,
  FilterList,
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const Jobs = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    cultivationType: '',
  });

  // Get cultivation type emoji/icon
  const getCultivationIcon = (type) => {
    const icons = {
      plowing: '🚜',
      harrowing: '⚙️',
      seeding: '🌱',
      harvesting: '🌾',
      irrigation: '💧',
      land_preparation: '🏗️',
    };
    return icons[type] || '🌿';
  };

  // Get equipment emoji
  const getEquipmentIcon = (equipment) => {
    const icons = {
      'Tractor': '🚜',
      'tractor': '🚜',
      'Plow': '🔧',
      'plow': '🔧',
      'Harvester': '🌾',
      'harvester': '🌾',
      'Seeder': '🌱',
      'seeder': '🌱',
    };
    return icons[equipment] || '🔨';
  };

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (filters.status) params.append('status', filters.status);
      if (filters.cultivationType) params.append('cultivationType', filters.cultivationType);
      
      const response = await axios.get(`${API_URL}/jobs?${params}`);
      setJobs(response.data.jobs);
    } catch (err) {
      setError('Failed to load jobs');
      console.error('Fetch jobs error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePickJob = async (job) => {
    try {
      setApplyingJobId(job._id);
      await axios.post(`${API_URL}/jobs/${job._id}/apply`, {
        proposedPrice: job.budget?.min || job.budget?.max || 0,
        message: 'Ready to take this job.'
      });
      fetchJobs();
      navigate(`/jobs/${job._id}`, { state: { autoEnableMap: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to pick job');
    } finally {
      setApplyingJobId(null);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'success',
      assigned: 'warning',
      in_progress: 'info',
      completed: 'default',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  const filteredJobs = jobs.filter(job =>
    job.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
    job.description?.toLowerCase().includes(filters.search.toLowerCase()) ||
    job.location?.address?.toLowerCase().includes(filters.search.toLowerCase())
  );

  const currentUserId = user?.id || user?._id;

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{
      backgroundColor: '#f1f8e9',
      minHeight: '100vh',
      p: 3
    }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          {user?.role === 'farmer' ? 'My Jobs' : 'Available Jobs'}
        </Typography>
        {user?.role === 'farmer' && (
          <Button
            component={Link}
            to="/create-job"
            variant="contained"
            startIcon={<Add />}
          >
            Post New Job
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search jobs..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status}
                  label="Status"
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <MenuItem value="">All Status</MenuItem>
                  <MenuItem value="open">Open</MenuItem>
                  <MenuItem value="assigned">Assigned</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Cultivation Type</InputLabel>
                <Select
                  value={filters.cultivationType}
                  label="Cultivation Type"
                  onChange={(e) => setFilters({ ...filters, cultivationType: e.target.value })}
                >
                  <MenuItem value="">All Types</MenuItem>
                  <MenuItem value="plowing">Plowing</MenuItem>
                  <MenuItem value="harrowing">Harrowing</MenuItem>
                  <MenuItem value="seeding">Seeding</MenuItem>
                  <MenuItem value="harvesting">Harvesting</MenuItem>
                  <MenuItem value="irrigation">Irrigation</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Jobs List */}
      {filteredJobs.length === 0 ? (
        <Card>
          <CardContent>
            <Typography variant="h6" textAlign="center" color="text.secondary">
              No jobs found
            </Typography>
            <Typography variant="body2" textAlign="center" color="text.secondary" mt={1}>
              {user?.role === 'farmer'
                ? "You haven't posted any jobs yet. Click 'Post New Job' to get started."
                : "No available jobs match your criteria. Try adjusting your filters."
              }
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {filteredJobs.map((job) => (
            <Grid item xs={12} md={6} lg={4} key={job._id}>
              <Card 
                className="job-card"
                sx={{
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: `"${getCultivationIcon(job.cultivationType)}"`,
                    position: 'absolute',
                    right: 10,
                    top: 10,
                    fontSize: '4rem',
                    opacity: 0.1,
                    zIndex: 0,
                  }
                }}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography fontSize="1.5rem">
                        {getCultivationIcon(job.cultivationType)}
                      </Typography>
                      <Typography variant="h6">
                        {job.title}
                      </Typography>
                    </Box>
                    <Chip
                      label={job.status.replace('_', ' ').toUpperCase()}
                      color={getStatusColor(job.status)}
                      size="small"
                    />
                  </Box>

                  <Typography variant="body2" color="text.secondary" mb={2}>
                    {job.description.substring(0, 120)}...
                  </Typography>

                  <Box mb={2}>
                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <LocationOn fontSize="small" color="action" />
                      <Typography variant="body2">
                        {job.location.address}
                      </Typography>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <Schedule fontSize="small" color="action" />
                      <Typography variant="body2">
                        {new Date(job.timeline.startDate).toLocaleDateString()}
                      </Typography>
                    </Box>

                    {job.budget?.max && (
                      <Box display="flex" alignItems="center" gap={1}>
                        <AttachMoney fontSize="small" color="action" />
                        <Typography variant="body2">
                          ₹{job.budget.min} - ₹{job.budget.max}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  <Box display="flex" gap={1} flexWrap="wrap" mb={2}>
                    <Chip 
                      label={job.cultivationType.replace('_', ' ')} 
                      size="small" 
                      variant="outlined"
                      icon={<span>{getCultivationIcon(job.cultivationType)}</span>}
                    />
                    <Chip 
                      label={`${job.landDetails.size} acres`} 
                      size="small" 
                      variant="outlined"
                      icon={<span>📏</span>}
                    />
                    {job.landDetails.cropTypes && job.landDetails.cropTypes.length > 0 && (
                      <Chip 
                        label={`🌿 ${job.landDetails.cropTypes[0]}`}
                        size="small" 
                        variant="outlined"
                      />
                    )}
                  </Box>

                  <Box display="flex" gap={1}>
                    {user?.role === 'driver' && job.status === 'open' && (() => {
                      const hasApplied = job.applications?.some((app) => {
                        const driverId = app?.driver?._id || app?.driver;
                        return driverId?.toString() === currentUserId?.toString();
                      });

                      return (
                        <Button
                          fullWidth
                          variant="contained"
                          color="secondary"
                          disabled={applyingJobId === job._id || hasApplied}
                          onClick={() => handlePickJob(job)}
                        >
                          {hasApplied
                            ? 'Applied'
                            : (applyingJobId === job._id ? 'Picking...' : 'Pick Job')}
                        </Button>
                      );
                    })()}
                    <Button
                      fullWidth
                      variant="outlined"
                      component={Link}
                      to={`/jobs/${job._id}`}
                    >
                      View Details
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default Jobs;