const express = require('express');
const Job = require('../models/Job');
const auth = require('../middleware/auth');

const router = express.Router();

// Create a new job (Farmers only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'farmer') {
      return res.status(403).json({ message: 'Only farmers can create jobs' });
    }

    const jobData = {
      ...req.body,
      farmer: req.user.userId
    };

    const job = new Job(jobData);
    await job.save();
    
    // Populate farmer details
    await job.populate('farmer', 'name email phone rating');

    // Emit to all connected clients about new job
    req.io.emit('new_job', job);

    res.status(201).json({ message: 'Job created successfully', job });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Server error creating job' });
  }
});

// Get all available jobs (Drivers can see open jobs)
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, cultivationType, maxDistance, lat, lng } = req.query;
    
    let query = {};
    
    if (req.user.role === 'farmer') {
      // Farmers see their own jobs
      query.farmer = req.user.userId;
    } else if (req.user.role === 'driver') {
      // Drivers see open jobs or jobs assigned to them
      query.$or = [
        { status: 'open' },
        { driver: req.user.userId }
      ];
    }

    if (status) {
      query.status = status;
    }

    if (cultivationType) {
      query.cultivationType = cultivationType;
    }

    // Location-based filtering
    if (maxDistance && lat && lng) {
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
      .populate('driver', 'name email phone rating')
      .populate('applications.driver', 'name email phone rating')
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
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Server error fetching jobs' });
  }
});

// Get job by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('farmer', 'name email phone rating location')
      .populate('driver', 'name email phone rating')
      .populate('applications.driver', 'name email phone rating');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Allow viewing if:
    // - the requester is the farmer owner
    // - the requester is the assigned driver
    // - the requester applied for the job
    // - the job is open (any authenticated user can view details)
    const isOwner = job.farmer._id.toString() === req.user.userId;
    const isAssignedDriver = job.driver && job.driver._id.toString() === req.user.userId;
    const isApplicant = job.applications.some(app => app.driver._id.toString() === req.user.userId);
    const isOpenJob = job.status === 'open';

    const hasAccess = isOwner || isAssignedDriver || isApplicant || isOpenJob;

    if (!hasAccess && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Server error fetching job' });
  }
});

// Apply for a job (Drivers only) - pick and assign immediately
router.post('/:id/apply', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Only drivers can apply for jobs' });
    }

    const { proposedPrice, message } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status !== 'open') {
      return res.status(400).json({ message: 'Job is not available' });
    }

    if (job.driver) {
      return res.status(400).json({ message: 'Job is already assigned' });
    }

    job.driver = req.user.userId;
    job.status = 'assigned';
    job.payment.amount = proposedPrice || job.payment.amount || 0;
    job.applications = [];

    await job.save();
    await job.populate('driver', 'name email phone rating');

    // Notify farmer about assignment
    req.io.to(`farmer_${job.farmer}`).emit('job_assigned', {
      jobId: job._id,
      driver: job.driver
    });

    // Notify driver about assignment
    req.io.to(`driver_${req.user.userId}`).emit('job_assigned', {
      jobId: job._id,
      status: job.status
    });

    res.json({ message: 'Job assigned successfully', job });
  } catch (error) {
    console.error('Apply job error:', error);
    res.status(500).json({ message: 'Server error applying for job' });
  }
});

// Accept/reject application (Farmers only)
router.put('/:id/applications/:applicationId', auth, async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' or 'rejected'
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.farmer.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Only job owner can manage applications' });
    }

    const application = job.applications.id(req.params.applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.status = status;

    if (status === 'accepted') {
      job.driver = application.driver;
      job.status = 'assigned';
      job.payment.amount = application.proposedPrice;
      
      // Reject all other applications
      job.applications.forEach(app => {
        if (app._id.toString() !== req.params.applicationId) {
          app.status = 'rejected';
        }
      });
    }

    await job.save();

    // Notify driver about application status
    req.io.to(`driver_${application.driver}`).emit('application_update', {
      jobId: job._id,
      status: application.status
    });

    res.json({ message: `Application ${status} successfully` });
  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json({ message: 'Server error updating application' });
  }
});

// Update job progress (Drivers only)
router.put('/:id/progress', auth, async (req, res) => {
  try {
    const { percentage, message, images } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (!job.driver || job.driver.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Only assigned driver can update progress' });
    }

    job.progress.percentage = percentage;
    job.progress.updates.push({
      message,
      images: images || []
    });

    if (percentage === 100) {
      job.status = 'completed';
    } else if (job.status === 'assigned') {
      job.status = 'in_progress';
    }

    await job.save();

    // Notify farmer about progress update
    req.io.to(`farmer_${job.farmer}`).emit('progress_update', {
      jobId: job._id,
      percentage: job.progress.percentage,
      status: job.status
    });

    res.json({ message: 'Progress updated successfully' });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ message: 'Server error updating progress' });
  }
});

module.exports = router;