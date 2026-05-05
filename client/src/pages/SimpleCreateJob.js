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
  Paper,
  Step,
  Stepper,
  StepLabel,
  StepContent,
  Checkbox,
  ListItemText,
} from '@mui/material';
import {
  LocationOn,
  Agriculture,
  AttachMoney,
  DateRange,
  Build,
  Info,
  MyLocation,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const SimpleCreateJob = () => {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  
  const [activeStep, setActiveStep] = useState(0);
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
      cropTypes: [],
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
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState('');

  // Tamil translations for equipment
  const equipmentOptions = language === 'ta' ? [
    { value: 'Tractor', label: '🚜 டிராக்டர்', icon: '🚜' },
    { value: 'Plow', label: '🪓 கலப்பை', icon: '🪓' },
    { value: 'Harrow', label: '🛞 குழைப்பான்', icon: '🛞' },
    { value: 'Cultivator', label: '🛠️ உழவு கருவி', icon: '🛠️' },
    { value: 'Seeder', label: '🌱 விதை இடும் கருவி', icon: '🌱' },
    { value: 'Harvester', label: '🌾 அறுவடை இயந்திரம்', icon: '🌾' },
    { value: 'Thresher', label: '🧺 கதிர் அடிக்கும் கருவி', icon: '🧺' },
    { value: 'Disc Harrow', label: '🛞 வட்டு குழைப்பான்', icon: '🛞' },
    { value: 'Rotavator', label: '🔄 ரோட்டவேட்டர்', icon: '🔄' },
    { value: 'Seed Drill', label: '🎯 விதை துளையிடல் கருவி', icon: '🎯' },
  ] : [
    { value: 'Tractor', label: '🚜 Tractor', icon: '🚜' },
    { value: 'Plow', label: '🪓 Plow (Kalapai)', icon: '🪓' },
    { value: 'Harrow', label: '🛞 Harrow', icon: '🛞' },
    { value: 'Cultivator', label: '🛠️ Cultivator', icon: '🛠️' },
    { value: 'Seeder', label: '🌱 Seeder/Planter', icon: '🌱' },
    { value: 'Harvester', label: '🌾 Harvester', icon: '🌾' },
    { value: 'Thresher', label: '🧺 Thresher', icon: '🧺' },
    { value: 'Disc Harrow', label: '🛞 Disc Harrow', icon: '🛞' },
    { value: 'Rotavator', label: '🔄 Rotavator', icon: '🔄' },
    { value: 'Seed Drill', label: '🎯 Seed Drill', icon: '🎯' },
  ];

  // Tamil translations for crops (20+ varieties)
  const cropOptions = language === 'ta' ? [
    { value: 'rice', label: '🌾 நெல்', icon: '🌾' },
    { value: 'wheat', label: '🌾 கோதுமை', icon: '🌾' },
    { value: 'corn', label: '🌽 மக்காச்சோளம்', icon: '🌽' },
    { value: 'sugarcane', label: '🎋 கரும்பு', icon: '🎋' },
    { value: 'cotton', label: '🌸 பஞ்சு', icon: '🌸' },
    { value: 'groundnut', label: '🥜 நிலக்கடலை', icon: '🥜' },
    { value: 'sorghum', label: '🌾 சோளம்', icon: '🌾' },
    { value: 'millet', label: '🌾 கம்பு', icon: '🌾' },
    { value: 'finger_millet', label: '🌾 கேழ்வரகு', icon: '🌾' },
    { value: 'pearl_millet', label: '🌾 கம்பு', icon: '🌾' },
    { value: 'chickpea', label: '🫘 கடலை', icon: '🫘' },
    { value: 'pigeon_pea', label: '🫘 துவரம் பருப்பு', icon: '🫘' },
    { value: 'black_gram', label: '🫘 உளுந்து', icon: '🫘' },
    { value: 'green_gram', label: '🫘 பச்சை பருப்பு', icon: '🫘' },
    { value: 'sesame', label: '🌰 எள்', icon: '🌰' },
    { value: 'sunflower', label: '🌻 சூரியகாந்தி', icon: '🌻' },
    { value: 'turmeric', label: '🟡 மஞ்சள்', icon: '🟡' },
    { value: 'onion', label: '🧅 வெங்காயம்', icon: '🧅' },
    { value: 'tomato', label: '🍅 தக்காளி', icon: '🍅' },
    { value: 'chili', label: '🌶️ மிளகாய்', icon: '🌶️' },
    { value: 'coconut', label: '🥥 தென்னை', icon: '🥥' },
    { value: 'banana', label: '🍌 வாழை', icon: '🍌' },
    { value: 'mango', label: '🥭 மாம்பழம்', icon: '🥭' },
    { value: 'guava', label: '🍐 கொய்யா', icon: '🍐' },
    { value: 'papaya', label: '🍈 பப்பாளி', icon: '🍈' },
    { value: 'pomegranate', label: '🍎 மாதுளை', icon: '🍎' },
    { value: 'grapes', label: '🍇 திராட்சை', icon: '🍇' },
    { value: 'cashew', label: '🌰 முந்திரி', icon: '🌰' },
    { value: 'cardamom', label: '🌿 ஏலக்காய்', icon: '🌿' },
    { value: 'pepper', label: '⚫ மிளகு', icon: '⚫' },
  ] : [
    { value: 'rice', label: '🌾 Rice (Paddy)', icon: '🌾' },
    { value: 'wheat', label: '🌾 Wheat', icon: '🌾' },
    { value: 'corn', label: '🌽 Corn (Maize)', icon: '🌽' },
    { value: 'sugarcane', label: '🎋 Sugarcane', icon: '🎋' },
    { value: 'cotton', label: '🌸 Cotton', icon: '🌸' },
    { value: 'groundnut', label: '🥜 Groundnut (Peanut)', icon: '🥜' },
    { value: 'sorghum', label: '🌾 Sorghum (Jowar)', icon: '🌾' },
    { value: 'millet', label: '🌾 Pearl Millet (Bajra)', icon: '🌾' },
    { value: 'finger_millet', label: '🌾 Finger Millet (Ragi)', icon: '🌾' },
    { value: 'pearl_millet', label: '🌾 Pearl Millet', icon: '🌾' },
    { value: 'chickpea', label: '🫘 Chickpea (Chana)', icon: '🫘' },
    { value: 'pigeon_pea', label: '🫘 Pigeon Pea (Arhar)', icon: '🫘' },
    { value: 'black_gram', label: '🫘 Black Gram (Urad)', icon: '🫘' },
    { value: 'green_gram', label: '🫘 Green Gram (Moong)', icon: '🫘' },
    { value: 'sesame', label: '🌰 Sesame (Til)', icon: '🌰' },
    { value: 'sunflower', label: '🌻 Sunflower', icon: '🌻' },
    { value: 'turmeric', label: '🟡 Turmeric', icon: '🟡' },
    { value: 'onion', label: '🧅 Onion', icon: '🧅' },
    { value: 'tomato', label: '🍅 Tomato', icon: '🍅' },
    { value: 'chili', label: '🌶️ Chili', icon: '🌶️' },
    { value: 'coconut', label: '🥥 Coconut', icon: '🥥' },
    { value: 'banana', label: '🍌 Banana', icon: '🍌' },
    { value: 'mango', label: '🥭 Mango', icon: '🥭' },
    { value: 'guava', label: '🍐 Guava', icon: '🍐' },
    { value: 'papaya', label: '🍈 Papaya', icon: '🍈' },
    { value: 'pomegranate', label: '🍎 Pomegranate', icon: '🍎' },
    { value: 'grapes', label: '🍇 Grapes', icon: '🍇' },
    { value: 'cashew', label: '🌰 Cashew', icon: '🌰' },
    { value: 'cardamom', label: '🌿 Cardamom', icon: '🌿' },
    { value: 'pepper', label: '⚫ Black Pepper', icon: '⚫' },
  ];

  const cultivationTypes = language === 'ta' ? [
    { value: 'plowing', label: '🚜 உழுதல்', icon: '🚜' },
    { value: 'harrowing', label: '⚙️ குழைத்தல்', icon: '⚙️' },
    { value: 'seeding', label: '🌱 விதைத்தல்', icon: '🌱' },
    { value: 'harvesting', label: '🌾 அறுவடை', icon: '🌾' },
    { value: 'irrigation', label: '💧 நீர்ப்பாசனம்', icon: '💧' },
    { value: 'land_preparation', label: '🏗️ நிலம் தயார் செய்தல்', icon: '🏗️' },
  ] : [
    { value: 'plowing', label: '🚜 Plowing', icon: '🚜' },
    { value: 'harrowing', label: '⚙️ Harrowing', icon: '⚙️' },
    { value: 'seeding', label: '🌱 Seeding/Planting', icon: '🌱' },
    { value: 'harvesting', label: '🌾 Harvesting', icon: '🌾' },
    { value: 'irrigation', label: '💧 Irrigation', icon: '💧' },
    { value: 'land_preparation', label: '🏗️ Land Preparation', icon: '🏗️' },
  ];

  const soilTypes = language === 'ta' ? [
    { value: 'clay', label: '🟤 களிமண்', icon: '🟤' },
    { value: 'sandy', label: '🏖️ மணல் மண்', icon: '🏖️' },
    { value: 'loamy', label: '🧱 கலப்பு மண்', icon: '🧱' },
    { value: 'black_cotton', label: '⚫ கருப்பு பஞ்சு மண்', icon: '⚫' },
    { value: 'red', label: '🔴 சிவப்பு மண்', icon: '🔴' },
    { value: 'alluvial', label: '🏞️ வண்டல் மண்', icon: '🏞️' },
  ] : [
    { value: 'clay', label: '🟤 Clay', icon: '🟤' },
    { value: 'sandy', label: '🏖️ Sandy', icon: '🏖️' },
    { value: 'loamy', label: '🧱 Loamy', icon: '🧱' },
    { value: 'black_cotton', label: '⚫ Black Cotton', icon: '⚫' },
    { value: 'red', label: '🔴 Red Soil', icon: '🔴' },
    { value: 'alluvial', label: '🏞️ Alluvial', icon: '🏞️' },
  ];

  const steps = language === 'ta' ? [
    'வேலை விவரங்கள்',
    'நிலத்தின் விவரங்கள்', 
    'கருவிகள் மற்றும் பட்ஜெட்',
    'சரிபார்த்து சமர்ப்பிக்க'
  ] : [
    'Job Details',
    'Land Information',
    'Equipment & Budget',
    'Review & Submit'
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

  const handleCropTypesChange = (event) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      landDetails: {
        ...prev.landDetails,
        cropTypes: typeof value === 'string' ? value.split(',') : value
      }
    }));
  };

  const getCurrentLocation = () => {
    setLocationLoading(true);
    setLocationError('');

    if (!navigator.geolocation) {
      setLocationError(language === 'ta' ? 
        'இந்த சாதனத்தில் இடம் கண்டறியும் வசதி இல்லை' : 
        'Geolocation is not supported by this device'
      );
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Store coordinates
          setFormData(prev => ({
            ...prev,
            location: {
              ...prev.location,
              coordinates: [longitude, latitude]
            }
          }));

          // Try to get address using reverse geocoding (you can replace this with actual API)
          // For demo, we'll show coordinates and let user add details
          const locationText = language === 'ta' ? 
            `இடம் கண்டறியப்பட்டது (${latitude.toFixed(4)}, ${longitude.toFixed(4)})` :
            `Location detected (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;

          setFormData(prev => ({
            ...prev,
            location: {
              ...prev.location,
              address: prev.location.address || locationText
            }
          }));

          setLocationLoading(false);
        } catch (err) {
          setLocationError(language === 'ta' ? 
            'இடம் கண்டறியும்போது பிழை ஏற்பட்டது' : 
            'Error getting location details'
          );
          setLocationLoading(false);
        }
      },
      (error) => {
        let errorMessage = '';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = language === 'ta' ? 
              'இடம் அறியும் அனுமதி மறுக்கப்பட்டது' : 
              'Location access denied by user';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = language === 'ta' ? 
              'இடம் கிடைக்கவில்லை' : 
              'Location information unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = language === 'ta' ? 
              'இடம் கண்டறியும் நேரம் முடிந்தது' : 
              'Location request timed out';
            break;
          default:
            errorMessage = language === 'ta' ? 
              'அறியாத பிழை ஏற்பட்டது' : 
              'Unknown error occurred';
            break;
        }
        setLocationError(errorMessage);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      // Auto-generate title if not provided
      if (!formData.title) {
        const cultivationLabel = cultivationTypes.find(c => c.value === formData.cultivationType)?.label || formData.cultivationType;
        const autoTitle = language === 'ta' ? 
          `${cultivationLabel} - ${formData.landDetails.size} ஏக்கர்` :
          `${cultivationLabel} - ${formData.landDetails.size} Acres`;
        formData.title = autoTitle;
      }

      // Auto-generate description if not provided
      if (!formData.description) {
        const autoDesc = language === 'ta' ?
          `${formData.landDetails.size} ஏக்கர் நிலத்தில் ${cultivationTypes.find(c => c.value === formData.cultivationType)?.label} வேலை தேவை. இடம்: ${formData.location.address}` :
          `Need ${cultivationTypes.find(c => c.value === formData.cultivationType)?.label} work for ${formData.landDetails.size} acres. Location: ${formData.location.address}`;
        formData.description = autoDesc;
      }

      // Validation
      if (!formData.location.address) {
        throw new Error(language === 'ta' ? 'நிலத்தின் இடத்தை உள்ளிடவும்' : 'Please enter land location');
      }
      
      if (!formData.landDetails.size || formData.landDetails.size <= 0) {
        throw new Error(language === 'ta' ? 'ஏக்கர் எண்ணிக்கையை சரியாக உள்ளிடவும்' : 'Please enter correct acres');
      }
      
      if (!formData.cultivationType) {
        throw new Error(language === 'ta' ? 'சாகுபடி வகையை தேர்ந்தெடுக்கவும்' : 'Please select cultivation type');
      }
      
      if (!formData.timeline.startDate) {
        throw new Error(language === 'ta' ? 'தொடங்கும் தேதியை தேர்ந்தெடுக்கவும்' : 'Please select start date');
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
      }, 3000);
      
    } catch (err) {
      setError(err.response?.data?.message || err.message || 
        (language === 'ta' ? 'வேலை உருவாக்க முடியவில்லை' : 'Failed to create job'));
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'farmer') {
    return (
      <Alert severity="warning" sx={{ fontSize: '1.2rem', py: 3 }}>
        {language === 'ta' ? 
          'விவசாயிகள் மட்டுமே வேலை கொடுக்க முடியும்' : 
          'Only farmers can post cultivation jobs'
        }
      </Alert>
    );
  }

  if (success) {
    return (
      <Card sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
        <CardContent sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h4" color="success.main" gutterBottom>
            🎉
          </Typography>
          <Alert severity="success" sx={{ mb: 2, fontSize: '1.3rem' }}>
            {language === 'ta' ? 
              'வேலை வெற்றிகரமாக போஸ்ட் செய்யப்பட்டது!' : 
              'Job posted successfully!'
            }
          </Alert>
          <Typography variant="h6" sx={{ fontSize: '1.2rem' }}>
            {language === 'ta' ? 
              'வேலைகள் பக்கத்திற்கு செல்கிறோம்...' : 
              'Redirecting to jobs page...'
            }
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel sx={{ fontSize: '1.2rem' }}>
                  {language === 'ta' ? 'என்ன வேலை தேவை?' : 'What work do you need?'}
                </InputLabel>
                <Select
                  name="cultivationType"
                  value={formData.cultivationType}
                  onChange={handleInputChange}
                  label={language === 'ta' ? 'என்ன வேலை தேவை?' : 'What work do you need?'}
                  sx={{ fontSize: '1.1rem' }}
                >
                  {cultivationTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value} sx={{ fontSize: '1.1rem' }}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel sx={{ fontSize: '1.2rem' }}>
                  {language === 'ta' ? 'என்ன பயிர்கள்? (பல தேர்வு செய்யலாம்)' : 'What Crops? (Multiple Selection)'}
                </InputLabel>
                <Select
                  multiple
                  name="landDetails.cropTypes"
                  value={formData.landDetails?.cropTypes || []}
                  onChange={handleCropTypesChange}
                  input={<OutlinedInput label={language === 'ta' ? 'என்ன பயிர்கள்? (பல தேர்வு செய்யலாம்)' : 'What Crops? (Multiple Selection)'} />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => {
                        const crop = cropOptions.find(c => c.value === value);
                        return (
                          <Chip 
                            key={value} 
                            label={crop ? crop.label : value} 
                            size="small"
                            sx={{ 
                              backgroundColor: '#4caf50', 
                              color: 'white',
                              fontSize: '0.9rem'
                            }}
                          />
                        );
                      })}
                    </Box>
                  )}
                  sx={{
                    fontSize: '1.1rem',
                    maxHeight: 200,
                    overflow: 'auto'
                  }}
                >
                  {cropOptions.map((crop) => (
                    <MenuItem key={crop.value} value={crop.value}>
                      <Checkbox 
                        checked={(formData.landDetails?.cropTypes || []).indexOf(crop.value) > -1}
                        color="primary"
                      />
                      <ListItemText 
                        primary={crop.label} 
                        sx={{ 
                          '& .MuiTypography-root': { 
                            fontSize: '1.1rem',
                            fontWeight: (formData.landDetails?.cropTypes || []).indexOf(crop.value) > -1 ? 600 : 400
                          } 
                        }}
                      />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        );
      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                <TextField
                  fullWidth
                  label={language === 'ta' ? 'நிலத்தின் முழு முகவரி' : 'Complete Land Address'}
                  name="location.address"
                  value={formData.location.address}
                  onChange={handleInputChange}
                  required
                  multiline
                  rows={2}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOn />
                      </InputAdornment>
                    ),
                  }}
                  placeholder={language === 'ta' ? 
                    'எ.கா: கிராமம், தாலுகா, மாவட்டம், பின்கோடு' : 
                    'e.g: Village, Taluka, District, Pincode'
                  }
                  sx={{
                    '& .MuiInputLabel-root': { fontSize: '1.2rem' },
                    '& .MuiInputBase-input': { fontSize: '1.1rem' }
                  }}
                />
                <Button
                  variant="outlined"
                  onClick={getCurrentLocation}
                  disabled={locationLoading}
                  startIcon={locationLoading ? null : <MyLocation />}
                  sx={{
                    minWidth: '120px',
                    height: '56px',
                    mt: 1,
                    fontSize: '0.9rem',
                    backgroundColor: locationLoading ? '#f5f5f5' : 'primary.main',
                    color: locationLoading ? 'text.secondary' : 'white',
                    '&:hover': {
                      backgroundColor: locationLoading ? '#f5f5f5' : 'primary.dark',
                    }
                  }}
                >
                  {locationLoading ? 
                    (language === 'ta' ? 'கண்டறிகிறது...' : 'Detecting...') : 
                    (language === 'ta' ? 'என் இடம்' : 'My Location')
                  }
                </Button>
              </Box>
              {locationError && (
                <Alert severity="error" sx={{ mt: 1 }}>
                  {locationError}
                </Alert>
              )}
              {formData.location.coordinates[0] !== 0 && (
                <Alert severity="success" sx={{ mt: 1 }}>
                  {language === 'ta' ? 
                    '✓ இடம் கண்டறியப்பட்டது! மேலும் விவரங்களை சேர்க்கவும்' : 
                    '✓ Location detected! Please add more details'
                  }
                </Alert>
              )}
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label={language === 'ta' ? 'எத்தனை ஏக்கர்?' : 'How many acres?'}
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
                    <InputAdornment position="end">
                      {language === 'ta' ? 'ஏக்கர்' : 'Acres'}
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiInputLabel-root': { fontSize: '1.2rem' },
                  '& .MuiInputBase-input': { fontSize: '1.1rem' }
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel sx={{ fontSize: '1.2rem' }}>
                  {language === 'ta' ? 'மண் வகை' : 'Soil Type'}
                </InputLabel>
                <Select
                  name="landDetails.soilType"
                  value={formData.landDetails.soilType}
                  onChange={handleInputChange}
                  label={language === 'ta' ? 'மண் வகை' : 'Soil Type'}
                  sx={{ fontSize: '1.1rem' }}
                >
                  {soilTypes.map((soil) => (
                    <MenuItem key={soil.value} value={soil.value} sx={{ fontSize: '1.1rem' }}>
                      {soil.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        );
      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel sx={{ fontSize: '1.2rem' }}>
                  {language === 'ta' ? 'தேவையான கருவிகள்' : 'Required Equipment'}
                </InputLabel>
                <Select
                  multiple
                  name="equipmentRequired"
                  value={formData.equipmentRequired}
                  onChange={handleEquipmentChange}
                  input={<OutlinedInput label={language === 'ta' ? 'தேவையான கருவிகள்' : 'Required Equipment'} />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => {
                        const equipment = equipmentOptions.find(e => e.value === value);
                        return (
                          <Chip key={value} label={equipment?.label || value} size="small" />
                        );
                      })}
                    </Box>
                  )}
                  sx={{ fontSize: '1.1rem' }}
                >
                  {equipmentOptions.map((equipment) => (
                    <MenuItem key={equipment.value} value={equipment.value} sx={{ fontSize: '1.1rem' }}>
                      {equipment.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label={language === 'ta' ? 'குறைந்த பட்ஜெட் (₹)' : 'Minimum Budget (₹)'}
                name="budget.min"
                type="number"
                value={formData.budget.min}
                onChange={handleInputChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      ₹
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiInputLabel-root': { fontSize: '1.2rem' },
                  '& .MuiInputBase-input': { fontSize: '1.1rem' }
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label={language === 'ta' ? 'அதிக பட்ஜெட் (₹)' : 'Maximum Budget (₹)'}
                name="budget.max"
                type="number"
                value={formData.budget.max}
                onChange={handleInputChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      ₹
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiInputLabel-root': { fontSize: '1.2rem' },
                  '& .MuiInputBase-input': { fontSize: '1.1rem' }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={language === 'ta' ? 'எப்போது வேலை தொடங்க வேண்டும்?' : 'When to start work?'}
                name="timeline.startDate"
                type="date"
                value={formData.timeline.startDate}
                onChange={handleInputChange}
                required
                InputLabelProps={{
                  shrink: true,
                }}
                sx={{
                  '& .MuiInputLabel-root': { fontSize: '1.2rem' },
                  '& .MuiInputBase-input': { fontSize: '1.1rem' }
                }}
              />
            </Grid>
          </Grid>
        );
      case 3:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Paper elevation={2} sx={{ p: 3, backgroundColor: '#f9f9f9' }}>
                <Typography variant="h6" gutterBottom color="primary" sx={{ fontSize: '1.3rem' }}>
                  {language === 'ta' ? 'வேলை சுருக்கம்' : 'Job Summary'}
                </Typography>
                <Box sx={{ '& > *': { mb: 1 } }}>
                  <Typography sx={{ fontSize: '1.1rem' }}>
                    <strong>{language === 'ta' ? 'வேலை:' : 'Work:'}</strong> {
                      cultivationTypes.find(c => c.value === formData.cultivationType)?.label
                    }
                  </Typography>
                  <Typography sx={{ fontSize: '1.1rem' }}>
                    <strong>{language === 'ta' ? 'ஏக்கர்:' : 'Acres:'}</strong> {formData.landDetails.size}
                  </Typography>
                  <Typography sx={{ fontSize: '1.1rem' }}>
                    <strong>{language === 'ta' ? 'இடம்:' : 'Location:'}</strong> {formData.location.address}
                  </Typography>
                  <Typography sx={{ fontSize: '1.1rem' }}>
                    <strong>{language === 'ta' ? 'பட்ஜெட்:' : 'Budget:'}</strong> ₹{formData.budget.min || 0} - ₹{formData.budget.max || 0}
                  </Typography>
                  <Typography sx={{ fontSize: '1.1rem' }}>
                    <strong>{language === 'ta' ? 'தேதி:' : 'Start Date:'}</strong> {formData.timeline.startDate}
                  </Typography>
                  {formData.equipmentRequired.length > 0 && (
                    <Box>
                      <Typography sx={{ fontSize: '1.1rem', mb: 1 }}>
                        <strong>{language === 'ta' ? 'கருவிகள்:' : 'Equipment:'}</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {formData.equipmentRequired.map((equipment) => {
                          const equipmentObj = equipmentOptions.find(e => e.value === equipment);
                          return (
                            <Chip key={equipment} label={equipmentObj?.label || equipment} size="small" />
                          );
                        })}
                      </Box>
                    </Box>
                  )}
                </Box>
              </Paper>
            </Grid>
          </Grid>
        );
      default:
        return null;
    }
  };

  return (
    <Box sx={{
      backgroundColor: '#f3e5f5',
      minHeight: '100vh',
      p: 3
    }}>
      <Box sx={{ maxWidth: 800, mx: 'auto', p: 2 }}>
        <Typography variant="h4" gutterBottom sx={{ textAlign: 'center', fontSize: '2rem', color: '#2E7D32' }}>
          {language === 'ta' ? '🌾 வேலை கொடுக்க' : '🌾 Post New Job'}
        </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2, fontSize: '1.1rem' }}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Stepper activeStep={activeStep} orientation="vertical">
            {steps.map((label, index) => (
              <Step key={label}>
                <StepLabel sx={{ '& .MuiStepLabel-label': { fontSize: '1.2rem', fontWeight: 'bold' } }}>
                  {label}
                </StepLabel>
                <StepContent>
                  <Box sx={{ py: 2 }}>
                    {renderStepContent(index)}
                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                      <Button
                        disabled={activeStep === 0}
                        onClick={handleBack}
                        sx={{ fontSize: '1.1rem', px: 3 }}
                      >
                        {language === 'ta' ? 'பின்னால்' : 'Back'}
                      </Button>
                      {activeStep === steps.length - 1 ? (
                        <Button
                          variant="contained"
                          onClick={handleSubmit}
                          disabled={loading}
                          sx={{ 
                            fontSize: '1.2rem', 
                            px: 4, 
                            py: 1.5,
                            backgroundColor: '#2E7D32',
                            '&:hover': { backgroundColor: '#1B5E20' }
                          }}
                        >
                          {loading ? 
                            (language === 'ta' ? 'போஸ்ட் செய்கிறது...' : 'Posting...') : 
                            (language === 'ta' ? 'வேலை போஸ்ட் செய்' : 'Post Job')
                          }
                        </Button>
                      ) : (
                        <Button
                          variant="contained"
                          onClick={handleNext}
                          sx={{ fontSize: '1.1rem', px: 3 }}
                        >
                          {language === 'ta' ? 'அடுத்து' : 'Next'}
                        </Button>
                      )}
                    </Box>
                  </Box>
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>
      </Box>
    </Box>
  );
};

export default SimpleCreateJob;