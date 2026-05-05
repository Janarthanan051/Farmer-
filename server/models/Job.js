const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  farmer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  landDetails: {
    size: {
      type: Number,
      required: true // in acres
    },
    soilType: {
      type: String,
      enum: ['clay', 'sandy', 'loamy', 'silt', 'rocky', 'black_cotton', 'red', 'alluvial'],
      required: false
    },
    cropType: String,
    cropTypes: [String], // Multiple crops support
    currentCondition: String
  },
  location: {
    address: {
      type: String,
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: false, // Make optional since GPS might not be available
      index: '2dsphere',
      default: [0, 0]
    }
  },
  cultivationType: {
    type: String,
    enum: ['plowing', 'harrowing', 'seeding', 'harvesting', 'irrigation', 'land_preparation'],
    required: true
  },
  equipmentRequired: [{
    type: String,
    enum: [
      'Tractor', 'tractor',
      'Plow', 'plow', 
      'Harrow', 'harrow',
      'Cultivator', 'cultivator',
      'Seeder', 'seeder',
      'Harvester', 'harvester',
      'Thresher', 'thresher',
      'Disc Harrow', 'disc_harrow',
      'Rotavator', 'rotavator',
      'Seed Drill', 'seed_drill'
    ]
  }],
  budget: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'INR'
    }
  },
  timeline: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: Date,
    estimatedDuration: Number // in hours
  },
  status: {
    type: String,
    enum: ['open', 'assigned', 'in_progress', 'completed', 'cancelled'],
    default: 'open'
  },
  applications: [{
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    proposedPrice: Number,
    message: String,
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending'
    }
  }],
  progress: {
    percentage: {
      type: Number,
      default: 0
    },
    updates: [{
      message: String,
      timestamp: {
        type: Date,
        default: Date.now
      },
      images: [String]
    }]
  },
  payment: {
    amount: Number,
    status: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending'
    },
    transactionId: String
  },
  rating: {
    farmerRating: Number,
    driverRating: Number,
    farmerReview: String,
    driverReview: String
  }
}, {
  timestamps: true
});

// Index for location-based queries
jobSchema.index({ 'location.coordinates': '2dsphere' });
jobSchema.index({ status: 1 });
jobSchema.index({ farmer: 1 });
jobSchema.index({ driver: 1 });

module.exports = mongoose.model('Job', jobSchema);