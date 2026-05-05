import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  Alert,
  Divider,
  InputAdornment,
} from '@mui/material';
import {
  LocationOn,
  Agriculture,
  AttachMoney,
  DateRange,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const CreateJob = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: {
      address: '',
      coordinates: [0, 0]
    },
    landDetails: {
      size: '',
      soilType: '',
      cropType: '',
      currentCondition: ''
    },
    cultivationType: '',
    equipmentRequired: [],
    budget: {
      min: '',
      max: '',
      currency: 'INR'
    },
    timeline: {
      startDate: '',
      endDate: '',
      estimatedDuration: ''
    }
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Equipment options (Kalapai/farming tools)
  const equipmentOptions = [
    'Tractor',
    'Plow (Kalapai)',
    'Harrow',
    'Cultivator',
    'Seeder/Planter',
    'Harvester',
    'Thresher',
    'Disc Harrow',
    'Rotavator',
    'Seed Drill',
    'Combine Harvester',
    'Irrigation Equipment',
    'Fertilizer Spreader',
    'Weeder',
    'Mower'
  ];

  const cultivationTypes = [
    'Plowing',
    'Harrowing', 
    'Seeding/Planting',
    'Harvesting',
    'Irrigation',
    'Land Preparation',
    'Crop Cultivation',
    'Soil Treatment'
  ];

  const soilTypes = [
    'Clay',
    'Sandy',
    'Loamy',
    'Silt',
    'Rocky',
    'Black Cotton',
    'Red Soil',
    'Alluvial'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleEquipmentChange = (event) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      equipmentRequired: typeof value === 'string' ? value.split(',') : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validation
      if (!formData.title || !formData.description) {
        throw new Error('Title and description are required');
      }
      
      if (!formData.location.address) {
        throw new Error('Location address is required');
      }
      
      if (!formData.landDetails.size || formData.landDetails.size <= 0) {
        throw new Error('Land size must be greater than 0');
      }
      
      if (!formData.cultivationType) {
        throw new Error('Cultivation type is required');
      }
      
      if (!formData.timeline.startDate) {
        throw new Error('Start date is required');
      }

      // Prepare job data
      const jobData = {
        ...formData,
        landDetails: {
          ...formData.landDetails,
          size: parseFloat(formData.landDetails.size)
        },
        budget: {
          ...formData.budget,
          min: formData.budget.min ? parseFloat(formData.budget.min) : 0,
          max: formData.budget.max ? parseFloat(formData.budget.max) : 0
        },
        timeline: {
          ...formData.timeline,
          estimatedDuration: formData.timeline.estimatedDuration ? 
            parseFloat(formData.timeline.estimatedDuration) : null
        }
      };

      const response = await axios.post(`${API_URL}/jobs`, jobData);
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/jobs');
      }, 2000);
      
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'farmer') {
    return (
      <Alert severity="warning">
        Only farmers can post cultivation jobs.
      </Alert>
    );
  }

  if (success) {
    return (
      <Alert severity="success" sx={{ mb: 2 }}>
        Job posted successfully! Redirecting to jobs page...
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        🌾 Post New Cultivation Job
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Create a detailed job posting to find qualified truck drivers for your farming needs
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              {/* Basic Job Information */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom color="primary">
                  📝 Job Information
                </Typography>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Job Title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Land Plowing for 50 Acres - Wheat Cultivation"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Job Description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  multiline
                  rows={4}
                  placeholder="Describe the cultivation work needed, any specific requirements, timeline, etc."
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Cultivation Type</InputLabel>
                  <Select
                    name="cultivationType"
                    value={formData.cultivationType}
                    onChange={handleInputChange}
                    label="Cultivation Type"
                  >
                    {cultivationTypes.map((type) => (
                      <MenuItem key={type} value={type.toLowerCase()}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Crop Type"
                  name="landDetails.cropType"
                  value={formData.landDetails.cropType}
                  onChange={handleInputChange}
                  placeholder="e.g., Wheat, Rice, Corn, Cotton"
                />
              </Grid>

              <Grid item xs={12}>
                <Divider />
              </Grid>

              {/* Location Information */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom color="primary">
                  📍 Location Details
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Farm Location Address"
                  name="location.address"
                  value={formData.location.address}
                  onChange={handleInputChange}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOn />
                      </InputAdornment>
                    ),
                  }}
                  placeholder="Enter complete address: Village, District, State, PIN"
                />
              </Grid>

              <Grid item xs={12}>
                <Divider />
              </Grid>

              {/* Land Details */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom color="primary">
                  🚜 Land & Cultivation Details
                </Typography>
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Total Acres to Cultivate"
                  name="landDetails.size"
                  type="number"
                  value={formData.landDetails.size}
                  onChange={handleInputChange}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Agriculture />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">Acres</InputAdornment>
                    ),
                  }}
                  placeholder="50"
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Soil Type</InputLabel>
                  <Select
                    name="landDetails.soilType"
                    value={formData.landDetails.soilType}
                    onChange={handleInputChange}
                    label="Soil Type"
                  >
                    {soilTypes.map((soil) => (
                      <MenuItem key={soil} value={soil.toLowerCase()}>
                        {soil}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Current Land Condition"
                  name="landDetails.currentCondition"
                  value={formData.landDetails.currentCondition}
                  onChange={handleInputChange}
                  placeholder="e.g., Fallow, Harvested, Needs clearing"
                />
              </Grid>

              {/* Equipment Required (Kalapai) */}
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Equipment Required (Kalapai/Tools)</InputLabel>
                  <Select
                    multiple
                    name="equipmentRequired"
                    value={formData.equipmentRequired}
                    onChange={handleEquipmentChange}
                    input={<OutlinedInput label="Equipment Required (Kalapai/Tools)" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip key={value} label={value} size="small" />
                        ))}
                      </Box>
                    )}
                  >
                    {equipmentOptions.map((equipment) => (
                      <MenuItem key={equipment} value={equipment}>
                        {equipment}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Select all farming equipment and tools (Kalapai) needed for this job
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Divider />
              </Grid>

              {/* Budget Information */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom color="primary">
                  💰 Budget & Timeline
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Minimum Budget"
                  name="budget.min"
                  type="number"
                  value={formData.budget.min}
                  onChange={handleInputChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <AttachMoney />₹
                      </InputAdornment>
                    ),
                  }}
                  placeholder="25000"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Maximum Budget"
                  name="budget.max"
                  type="number"
                  value={formData.budget.max}
                  onChange={handleInputChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <AttachMoney />₹
                      </InputAdornment>
                    ),
                  }}
                  placeholder="50000"
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Start Date"
                  name="timeline.startDate"
                  type="date"
                  value={formData.timeline.startDate}
                  onChange={handleInputChange}
                  required
                  InputLabelProps={{
                    shrink: true,
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <DateRange />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="End Date (Optional)"
                  name="timeline.endDate"
                  type="date"
                  value={formData.timeline.endDate}
                  onChange={handleInputChange}
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Estimated Duration"
                  name="timeline.estimatedDuration"
                  type="number"
                  value={formData.timeline.estimatedDuration}
                  onChange={handleInputChange}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">Hours</InputAdornment>
                    ),
                  }}
                  placeholder="48"
                />
              </Grid>

              {/* Submit Button */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'center', pt: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    sx={{ minWidth: 200 }}
                  >
                    {loading ? 'Posting Job...' : 'Post Cultivation Job'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CreateJob;