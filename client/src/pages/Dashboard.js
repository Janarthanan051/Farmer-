import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Button,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Work,
  CheckCircle,
  AttachMoney,
  TrendingUp,
  Upload,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/Dashboard/StatCard';
import RecentJobs from '../components/Dashboard/RecentJobs';
import LicenseUpload from '../components/Driver/LicenseUpload';
import DriverNavigationMap from '../components/Driver/DriverNavigationMap';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const endpoint = user?.role === 'farmer' ? 'farmers' : 'drivers';
        const response = await axios.get(`${API_URL}/${endpoint}/dashboard`);
        setStats(response.data.stats);
        setRecentJobs(response.data.recentJobs);
      } catch (err) {
        setError('Failed to load dashboard data');
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user?.role]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  const getStatsForRole = () => {
    if (user?.role === 'farmer') {
      return [
        {
          title: 'Total Jobs',
          value: stats?.totalJobs || 0,
          icon: '📋',
          color: 'primary',
        },
        {
          title: 'Active Jobs',
          value: stats?.activeJobs || 0,
          icon: '🚜',
          color: 'warning',
        },
        {
          title: 'Completed',
          value: stats?.completedJobs || 0,
          icon: '✅',
          color: 'success',
        },
        {
          title: 'Total Spent',
          value: `₹${stats?.totalSpent || 0}`,
          icon: '💰',
          color: 'info',
        },
      ];
    } else {
      return [
        {
          title: 'Applications',
          value: stats?.totalApplications || 0,
          icon: '📝',
          color: 'primary',
        },
        {
          title: 'Active Jobs',
          value: stats?.activeJobs || 0,
          icon: '🌾',
          color: 'warning',
        },
        {
          title: 'Completed',
          value: stats?.completedJobs || 0,
          icon: '✅',
          color: 'success',
        },
        {
          title: 'Total Earned',
          value: `₹${stats?.totalEarnings || 0}`,
          icon: '💵',
          color: 'info',
        },
      ];
    }
  };

  const statsCards = getStatsForRole();
  const activeDriverJob = user?.role === 'driver'
    ? recentJobs.find((job) => ['assigned', 'in_progress'].includes(job.status))
    : null;

  return (
    <Box sx={{ 
      backgroundColor: '#fafafa',
      minHeight: '100vh',
      p: 3
    }}>
      {/* Welcome Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          {user?.role === 'farmer' ? '🌾' : '🚛'} Welcome back, {user?.name}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {user?.role === 'farmer' 
            ? "🌱 Here's an overview of your farming operations and job postings."
            : "🔧 Here's an overview of your driving opportunities and completed work."
          }
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statsCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <StatCard {...stat} />
          </Grid>
        ))}
      </Grid>

      {/* Recent Jobs Section */}
      <Grid container spacing={3}>
        {/* Driver License Upload Section - Only for drivers */}
        {user?.role === 'driver' && (
          <Grid item xs={12} lg={8}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    📄 License Verification
                  </Typography>
                  <Button
                    component={Link}
                    to="/profile"
                    variant="outlined"
                    startIcon={<Upload />}
                    size="small"
                  >
                    Manage License
                  </Button>
                </Box>
                <LicenseUpload />
              </CardContent>
            </Card>
            <Box sx={{ mb: 3 }}>
              <DriverNavigationMap job={activeDriverJob} />
            </Box>
          </Grid>
        )}
        
        <Grid item xs={12} lg={user?.role === 'driver' ? 4 : 8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent {user?.role === 'farmer' ? 'Jobs' : 'Activities'}
              </Typography>
              <RecentJobs jobs={recentJobs} userRole={user?.role} />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box sx={{ mt: 2 }}>
                {user?.role === 'farmer' ? (
                  <Typography variant="body2" color="text.secondary">
                    • Post a new cultivation job
                    <br />
                    • Review driver applications
                    <br />
                    • Track job progress
                    <br />
                    • Manage payments
                  </Typography>
                ) : (
                  <Box>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      • Browse available jobs
                      <br />
                      • Apply for suitable work
                      <br />
                      • Update job progress
                      <br />
                      • View earnings history
                    </Typography>
                    <Button
                      component={Link}
                      to="/profile"
                      variant="contained"
                      startIcon={<Upload />}
                      fullWidth
                      sx={{ mt: 1 }}
                    >
                      Upload License
                    </Button>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;