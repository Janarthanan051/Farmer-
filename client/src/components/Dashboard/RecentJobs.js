import React from 'react';
import {
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Typography,
  Chip,
  Box,
  Button,
} from '@mui/material';
import {
  Agriculture,
  LocalShipping,
  LocationOn,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

const RecentJobs = ({ jobs, userRole }) => {
  const getStatusColor = (status) => {
    const colors = {
      open: 'info',
      assigned: 'warning',
      in_progress: 'secondary',
      completed: 'success',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  const formatJobTitle = (job) => {
    return `${job.cultivationType?.charAt(0)?.toUpperCase()}${job.cultivationType?.slice(1)} - ${job.landDetails?.size || 0} acres`;
  };

  if (!jobs || jobs.length === 0) {
    return (
      <Box textAlign="center" py={3}>
        <Typography variant="body2" color="text.secondary">
          No recent jobs found
        </Typography>
      </Box>
    );
  }

  return (
    <List sx={{ width: '100%' }}>
      {jobs.map((job, index) => (
        <ListItem
          key={job._id}
          alignItems="flex-start"
          sx={{
            borderBottom: index === jobs.length - 1 ? 'none' : '1px solid #f0f0f0',
          }}
        >
          <ListItemAvatar>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              {userRole === 'farmer' ? <Agriculture /> : <LocalShipping />}
            </Avatar>
          </ListItemAvatar>
          <ListItemText
            primary={
              <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                <Typography variant="subtitle2" component="span">
                  {job.title || formatJobTitle(job)}
                </Typography>
                <Chip
                  label={job.status?.replace('_', ' ')?.toUpperCase()}
                  size="small"
                  color={getStatusColor(job.status)}
                  variant="outlined"
                />
              </Box>
            }
            secondary={
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {job.description?.substring(0, 100)}...
                </Typography>
                <Box display="flex" alignItems="center" gap={2} mt={1}>
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <LocationOn fontSize="small" />
                    <Typography variant="caption">
                      {job.location?.address || 'Location not specified'}
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {job.createdAt ? format(new Date(job.createdAt), 'MMM dd, yyyy') : ''}
                  </Typography>
                </Box>
                {userRole === 'farmer' && job.driver && (
                  <Typography variant="caption" color="primary">
                    Driver: {job.driver.name}
                  </Typography>
                )}
                {userRole === 'driver' && job.farmer && (
                  <Typography variant="caption" color="primary">
                    Farmer: {job.farmer.name}
                  </Typography>
                )}
                {userRole === 'driver' && (
                  <Box mt={1}>
                    <Button
                      size="small"
                      variant="outlined"
                      component={Link}
                      to={`/jobs/${job._id}`}
                      state={{ autoEnableMap: true }}
                    >
                      Go to Place
                    </Button>
                  </Box>
                )}
              </Box>
            }
          />
        </ListItem>
      ))}
    </List>
  );
};

export default RecentJobs;