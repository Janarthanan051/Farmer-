import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
  Badge,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Work,
  Person,
  Add,
  Notifications,
  ExitToApp,
  Upload,
  Language,
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleLanguageChange = (event, newLanguage) => {
    if (newLanguage !== null) {
      setLanguage(newLanguage);
    }
  };

  return (
    <AppBar position="sticky" color="primary">
      <Toolbar>
        <Typography
          variant="h6"
          component={Link}
          to="/dashboard"
          sx={{
            flexGrow: 1,
            textDecoration: 'none',
            color: 'inherit',
            fontWeight: 'bold',
            fontSize: { xs: '1rem', md: '1.25rem' }
          }}
        >
          🌾 {t('farmConnect')}
        </Typography>

        {/* Language Toggle */}
        <ToggleButtonGroup
          value={language}
          exclusive
          onChange={handleLanguageChange}
          size="small"
          sx={{ mr: 2, display: { xs: 'none', sm: 'flex' } }}
        >
          <ToggleButton value="ta" sx={{ color: 'white', borderColor: 'white' }}>
            தமிழ்
          </ToggleButton>
          <ToggleButton value="en" sx={{ color: 'white', borderColor: 'white' }}>
            EN
          </ToggleButton>
        </ToggleButtonGroup>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Navigation Links - Simplified for farmers */}
          <Button
            color="inherit"
            component={Link}
            to="/dashboard"
            startIcon={<Dashboard />}
            sx={{ 
              display: { xs: 'none', md: 'flex' },
              fontSize: '1rem',
              fontWeight: 'bold'
            }}
          >
            {t('dashboard')}
          </Button>

          <Button
            color="inherit"
            component={Link}
            to="/jobs"
            startIcon={<Work />}
            sx={{ 
              display: { xs: 'none', md: 'flex' },
              fontSize: '1rem',
              fontWeight: 'bold'
            }}
          >
            {user?.role === 'farmer' ? t('myJobs') : t('availableJobs')}
          </Button>

          {user?.role === 'farmer' && (
            <Button
              color="inherit"
              component={Link}
              to="/create-job"
              startIcon={<Add />}
              sx={{ 
                display: { xs: 'none', md: 'flex' },
                fontSize: '1rem',
                fontWeight: 'bold',
                backgroundColor: 'rgba(255,255,255,0.1)',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.2)',
                }
              }}
            >
              {t('createJob')}
            </Button>
          )}

          {user?.role === 'driver' && (
            <Button
              color="inherit"
              component={Link}
              to="/profile"
              startIcon={<Upload />}
              sx={{ 
                display: { xs: 'none', md: 'flex' },
                fontSize: '1rem',
                fontWeight: 'bold'
              }}
            >
              {t('uploadLicense')}
            </Button>
          )}

          {/* User Menu */}
          <IconButton
            onClick={handleMenuOpen}
            color="inherit"
            sx={{ ml: 1 }}
          >
            <Avatar sx={{ 
              width: 40, 
              height: 40, 
              bgcolor: 'secondary.main',
              fontSize: '1.2rem',
              fontWeight: 'bold'
            }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
          >
            <MenuItem
              component={Link}
              to="/profile"
              onClick={handleMenuClose}
              sx={{ fontSize: '1.1rem', py: 2 }}
            >
              <Person sx={{ mr: 2 }} />
              {t('profile')}
            </MenuItem>
            <MenuItem 
              onClick={handleLogout}
              sx={{ fontSize: '1.1rem', py: 2 }}
            >
              <ExitToApp sx={{ mr: 2 }} />
              {t('logout')}
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;