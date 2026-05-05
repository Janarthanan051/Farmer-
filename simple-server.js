const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Basic middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/build')));

// Simple API routes
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'Server is running!', 
    timestamp: new Date().toISOString(),
    message: 'FarmConnect API is healthy'
  });
});

// Simple demo data
const demoJobs = [
  {
    id: 1,
    title: 'Plowing 50 Acres',
    description: 'Need plowing services for 50 acres of farmland',
    location: 'Iowa, USA',
    status: 'open',
    budget: 2500
  },
  {
    id: 2,
    title: 'Harvesting Corn',
    description: 'Corn harvesting needed for large farm',
    location: 'Nebraska, USA', 
    status: 'in_progress',
    budget: 5000
  }
];

app.get('/api/jobs', (req, res) => {
  res.json({
    success: true,
    jobs: demoJobs,
    message: 'Jobs retrieved successfully'
  });
});

app.post('/api/jobs', (req, res) => {
  const newJob = {
    id: demoJobs.length + 1,
    ...req.body,
    status: 'open',
    createdAt: new Date().toISOString()
  };
  demoJobs.push(newJob);
  
  res.json({
    success: true,
    job: newJob,
    message: 'Job created successfully'
  });
});

// Serve React app for any non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`🌾 FarmConnect Server running on port ${PORT}`);
  console.log(`📱 API Health Check: http://localhost:${PORT}/api/health`);
  console.log(`🚀 Application: http://localhost:${PORT}`);
});