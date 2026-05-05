const express = require('express');
const User = require('../models/User');
const Job = require('../models/Job');
const auth = require('../middleware/auth');

const router = express.Router();

// Get driver dashboard stats
router.get('/dashboard', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const driverId = req.user.userId;
    
    // Get job statistics
    const totalApplications = await Job.countDocuments({ 
      'applications.driver': driverId 
    });
    
    const activeJobs = await Job.countDocuments({ 
      driver: driverId, 
      status: { $in: ['assigned', 'in_progress'] } 
    });
    
    const completedJobs = await Job.countDocuments({ 
      driver: driverId, 
      status: 'completed' 
    });
    
    // Get available jobs nearby (example: within 50km)
    const availableJobs = await Job.countDocuments({ 
      status: 'open'
    });

    // Get recent jobs
    const recentJobs = await Job.find({ driver: driverId })
      .populate('farmer', 'name rating location')
      .sort({ createdAt: -1 })
      .limit(5);

    // Calculate total earnings
    const completedJobsWithPayment = await Job.find({ 
      driver: driverId, 
      status: 'completed',
      'payment.amount': { $exists: true }
    });
    
    const totalEarnings = completedJobsWithPayment.reduce((sum, job) => {
      return sum + (job.payment.amount || 0);
    }, 0);

    res.json({
      stats: {
        totalApplications,
        activeJobs,
        completedJobs,
        availableJobs,
        totalEarnings
      },
      recentJobs
    });
  } catch (error) {
    console.error('Driver dashboard error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data' });
  }
});

// Get available jobs for driver
router.get('/available-jobs', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { lat, lng, maxDistance = 50, cultivationType, page = 1, limit = 10 } = req.query;
    
    let query = { status: 'open' };
    
    if (cultivationType) {
      query.cultivationType = cultivationType;
    }

    // Location-based filtering if coordinates provided
    if (lat && lng) {
      query['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseFloat(maxDistance) * 1000 // Convert km to meters
        }
      };
    }

    const jobs = await Job.find(query)
      .populate('farmer', 'name email phone rating location')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get available jobs error:', error);
    res.status(500).json({ message: 'Server error fetching available jobs' });
  }
});

// Get driver's applications
router.get('/applications', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const jobs = await Job.find({ 
      'applications.driver': req.user.userId 
    })
    .populate('farmer', 'name email phone rating location')
    .sort({ createdAt: -1 });

    // Filter to show only this driver's applications
    const applications = jobs.map(job => {
      const application = job.applications.find(
        app => app.driver.toString() === req.user.userId
      );
      return {
        job: {
          _id: job._id,
          title: job.title,
          description: job.description,
          location: job.location,
          cultivationType: job.cultivationType,
          farmer: job.farmer,
          status: job.status
        },
        application
      };
    });

    res.json(applications);
  } catch (error) {
    console.error('Get driver applications error:', error);
    res.status(500).json({ message: 'Server error fetching applications' });
  }
});

// Get driver profile
router.get('/profile', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const driver = await User.findById(req.user.userId).select('-password');
    res.json(driver);
  } catch (error) {
    console.error('Get driver profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;