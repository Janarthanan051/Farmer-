import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Link as MuiLink,
  Alert,
  Card,
  CardContent,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLanguageChange = (event, newLanguage) => {
    if (newLanguage !== null) {
      setLanguage(newLanguage);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('ஏதோ பிழை ஏற்பட்டது / An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#e8f5e9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Container component="main" maxWidth="sm">
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            py: 4,
          }}
        >
        {/* Language Toggle */}
        <Box sx={{ mb: 3 }}>
          <ToggleButtonGroup
            value={language}
            exclusive
            onChange={handleLanguageChange}
            sx={{ backgroundColor: 'white', borderRadius: 2 }}
          >
            <ToggleButton value="ta" sx={{ px: 3, py: 1, fontSize: '1.1rem' }}>
              தமிழ்
            </ToggleButton>
            <ToggleButton value="en" sx={{ px: 3, py: 1, fontSize: '1.1rem' }}>
              English
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        <Paper 
          elevation={8} 
          sx={{ 
            p: 4, 
            width: '100%', 
            maxWidth: 400,
            borderRadius: 3,
            backgroundColor: 'rgba(255,255,255,0.95)'
          }}
        >
          <Box textAlign="center" mb={3}>
            <Typography 
              variant="h3" 
              sx={{ 
                fontSize: '2.5rem',
                mb: 1,
                background: 'linear-gradient(45deg, #2E7D32, #4CAF50)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                fontWeight: 'bold'
              }}
            >
              🌾
            </Typography>
            <Typography 
              component="h1" 
              variant="h4" 
              sx={{ 
                fontWeight: 'bold',
                color: '#2E7D32',
                fontSize: '1.8rem'
              }}
            >
              {t('farmConnect')}
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ fontSize: '1.2rem', mt: 1 }}>
              {language === 'ta' ? 'விவசாயிகள் மற்றும் டிரைவர்களுக்கான தளம்' : 'Platform for Farmers & Drivers'}
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2, fontSize: '1.1rem' }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label={language === 'ta' ? 'மின்னஞ்சல் முகவரி' : 'Email Address'}
              name="email"
              autoComplete="email"
              autoFocus
              value={formData.email}
              onChange={handleChange}
              sx={{
                '& .MuiInputLabel-root': { fontSize: '1.1rem' },
                '& .MuiInputBase-input': { fontSize: '1.1rem', py: 2 }
              }}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label={language === 'ta' ? 'கடவுச்சொல்' : 'Password'}
              type="password"
              id="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              sx={{
                '& .MuiInputLabel-root': { fontSize: '1.1rem' },
                '& .MuiInputBase-input': { fontSize: '1.1rem', py: 2 }
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ 
                mt: 4, 
                mb: 3, 
                py: 2,
                fontSize: '1.2rem',
                fontWeight: 'bold',
                borderRadius: 2,
                backgroundColor: '#2E7D32',
                '&:hover': {
                  backgroundColor: '#1B5E20',
                }
              }}
              disabled={loading}
            >
              {loading ? 
                (language === 'ta' ? 'உள்நுழைகிறது...' : 'Signing In...') : 
                (language === 'ta' ? 'உள்நுழைய' : 'Sign In')
              }
            </Button>
            <Box textAlign="center">
              <MuiLink 
                component={Link} 
                to="/register" 
                variant="body1"
                sx={{ 
                  fontSize: '1.1rem',
                  textDecoration: 'none',
                  color: '#2E7D32',
                  fontWeight: 500,
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                }}
              >
                {language === 'ta' ? 
                  'கணக்கு இல்லையா? பதிவு செய்யுங்கள்' : 
                  "Don't have an account? Sign Up"
                }
              </MuiLink>
            </Box>
          </Box>
        </Paper>

        {/* Demo accounts info */}
        <Card sx={{ mt: 3, maxWidth: 400, backgroundColor: 'rgba(255,255,255,0.9)' }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '1rem' }}>
              {language === 'ta' ? (
                <>
                  <strong>டெமோ கணக்குகள்:</strong>
                  <br />
                  விவசாயி: farmer@test.com / password
                  <br />
                  டிரைவர்: driver@test.com / password
                </>
              ) : (
                <>
                  <strong>Demo Accounts:</strong>
                  <br />
                  Farmer: farmer@test.com / password
                  <br />
                  Driver: driver@test.com / password
                </>
              )}
            </Typography>
          </CardContent>
        </Card>
        </Box>
      </Container>
    </Box>
  );
};

export default Login;