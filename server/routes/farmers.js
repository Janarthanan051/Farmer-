const express = require('express');
const User = require('../models/User');
const Job = require('../models/Job');
const auth = require('../middleware/auth');

const router = express.Router();

// Get farmer dashboard stats
router.get('/dashboard', auth, async (req, res) => {
  try {
    if (req.user.role !== 'farmer') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const farmerId = req.user.userId;
    
    // Get job statistics
    const totalJobs = await Job.countDocuments({ farmer: farmerId });
    const activeJobs = await Job.countDocuments({ 
      farmer: farmerId, 
      status: { $in: ['open', 'assigned', 'in_progress'] } 
    });
    const completedJobs = await Job.countDocuments({ 
      farmer: farmerId, 
      status: 'completed' 
    });
    
    // Get recent jobs
    const recentJobs = await Job.find({ farmer: farmerId })
      .populate('driver', 'name rating')
      .sort({ createdAt: -1 })
      .limit(5);

    // Calculate total spent
    const completedJobsWithPayment = await Job.find({ 
      farmer: farmerId, 
      status: 'completed',
      'payment.amount': { $exists: true }
    });
    
    const totalSpent = completedJobsWithPayment.reduce((sum, job) => {
      return sum + (job.payment.amount || 0);
    }, 0);

    res.json({
      stats: {
        totalJobs,
        activeJobs,
        completedJobs,
        totalSpent
      },
      recentJobs
    });
  } catch (error) {
    console.error('Farmer dashboard error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data' });
  }
});

// Get farmer profile
router.get('/profile', auth, async (req, res) => {
  try {
    if (req.user.role !== 'farmer') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const farmer = await User.findById(req.user.userId).select('-password');
    res.json(farmer);
  } catch (error) {
    console.error('Get farmer profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;