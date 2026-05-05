import React from 'react';
import { Card, CardContent, Typography, Box, useTheme } from '@mui/material';

const StatCard = ({ title, value, icon, color = 'primary' }) => {
  const theme = useTheme();
  
  return (
    <Card sx={{ 
      height: '100%',
      background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
      border: '1px solid #e0e0e0',
      '&:hover': {
        boxShadow: 3,
        transform: 'translateY(-2px)',
        transition: 'all 0.3s ease',
      }
    }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div">
              {value}
            </Typography>
          </Box>
          <Box
            sx={{
              fontSize: '3rem',
              display: 'flex',
              alignItems: 'center',
              opacity: 0.8,
            }}
          >
            {typeof icon === 'string' ? icon : icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default StatCard;