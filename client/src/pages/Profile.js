import React from 'react';
import { Typography, Box, Grid } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import LicenseUpload from '../components/Driver/LicenseUpload';

const Profile = () => {
  const { user } = useAuth();

  return (
    <Box sx={{
      backgroundColor: '#e3f2fd',
      minHeight: '100vh',
      p: 3
    }}>
      <Typography variant="h4" gutterBottom>
        Profile
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="h6">User Information</Typography>
          <Typography>Name: {user?.name}</Typography>
          <Typography>Email: {user?.email}</Typography>
          <Typography>Role: {user?.role}</Typography>
          <Typography>Phone: {user?.phone}</Typography>
        </Grid>
        
        {user?.role === 'driver' && (
          <Grid item xs={12}>
            <LicenseUpload />
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default Profile;