const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const licenseValidationService = require('../services/licenseValidation');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Upload and validate driver license
router.post('/upload-license', auth, upload.single('license'), async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Only drivers can upload licenses' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No license file uploaded' });
    }

    const userId = req.user.userId;
    const filePath = req.file.path;
    const fileUrl = `/uploads/licenses/${req.file.filename}`;

    console.log('Processing license upload for user:', userId);

    // Process the license image with AI
    const aiResult = await licenseValidationService.processLicenseImage(filePath);

    if (!aiResult.success) {
      // Clean up uploaded file
      fs.unlinkSync(filePath);
      return res.status(400).json({ 
        message: 'Failed to process license image',
        error: aiResult.error
      });
    }

    // Run fraud detection
    const fraudCheck = await licenseValidationService.detectFraudulentDocument(filePath);

    // Update user record with license information
    const licenseData = {
      licenseNumber: aiResult.extractedData.licenseNumber,
      expiryDate: new Date(aiResult.extractedData.expiryDate),
      licenseClass: aiResult.extractedData.licenseClass,
      issuingState: aiResult.extractedData.issuingState,
      documentUrl: fileUrl,
      isVerified: aiResult.validation.status === 'verified',
      verificationStatus: aiResult.validation.status,
      aiValidation: {
        confidence: aiResult.confidence,
        extractedData: aiResult.extractedData,
        validationErrors: aiResult.validation.validationErrors,
        processedAt: new Date()
      }
    };

    await User.findByIdAndUpdate(userId, {
      driverLicense: licenseData,
      $push: {
        documents: {
          type: 'license',
          url: fileUrl,
          verified: aiResult.validation.status === 'verified'
        }
      }
    });

    // Determine next steps based on validation results
    let nextSteps = [];
    if (aiResult.validation.status === 'verified') {
      nextSteps.push('License automatically verified');
    } else if (aiResult.validation.status === 'pending') {
      nextSteps.push('Manual review required');
    } else {
      nextSteps.push('Please upload a clearer image or contact support');
    }

    if (fraudCheck.isSuspicious) {
      nextSteps.push('Additional security verification may be required');
    }

    res.json({
      message: 'License uploaded and processed successfully',
      status: aiResult.validation.status,
      confidence: aiResult.confidence,
      extractedData: aiResult.validation.extractedFields,
      validationErrors: aiResult.validation.validationErrors,
      fraudCheck: {
        score: fraudCheck.fraudScore,
        suspicious: fraudCheck.isSuspicious,
        recommendation: fraudCheck.recommendation
      },
      nextSteps,
      documentUrl: fileUrl
    });

  } catch (error) {
    console.error('License upload error:', error);
    
    // Clean up uploaded file if error occurs
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ 
      message: 'Server error during license processing',
      error: error.message 
    });
  }
});

// Get license status
router.get('/license-status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Only drivers can check license status' });
    }

    const user = await User.findById(req.user.userId).select('driverLicense documents');
    
    if (!user.driverLicense || !user.driverLicense.licenseNumber) {
      return res.json({ 
        hasLicense: false,
        message: 'No license uploaded yet'
      });
    }

    const license = user.driverLicense;
    const now = new Date();
    const isExpired = license.expiryDate && new Date(license.expiryDate) <= now;

    res.json({
      hasLicense: true,
      licenseInfo: {
        licenseNumber: license.licenseNumber,
        licenseClass: license.licenseClass,
        issuingState: license.issuingState,
        expiryDate: license.expiryDate,
        isVerified: license.isVerified,
        verificationStatus: license.verificationStatus,
        isExpired,
        confidence: license.aiValidation?.confidence,
        validationErrors: license.aiValidation?.validationErrors || [],
        documentUrl: license.documentUrl
      }
    });

  } catch (error) {
    console.error('License status error:', error);
    res.status(500).json({ message: 'Server error fetching license status' });
  }
});

// Reprocess license (for failed validations)
router.post('/reprocess-license', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Only drivers can reprocess licenses' });
    }

    const user = await User.findById(req.user.userId);
    if (!user.driverLicense || !user.driverLicense.documentUrl) {
      return res.status(400).json({ message: 'No license found to reprocess' });
    }

    const filePath = path.join(__dirname, '..', user.driverLicense.documentUrl);
    
    if (!fs.existsSync(filePath)) {
      return res.status(400).json({ message: 'License file not found' });
    }

    // Reprocess with AI
    const aiResult = await licenseValidationService.processLicenseImage(filePath);

    if (aiResult.success) {
      // Update license data
      await User.findByIdAndUpdate(req.user.userId, {
        'driverLicense.aiValidation': {
          confidence: aiResult.confidence,
          extractedData: aiResult.extractedData,
          validationErrors: aiResult.validation.validationErrors,
          processedAt: new Date()
        },
        'driverLicense.verificationStatus': aiResult.validation.status,
        'driverLicense.isVerified': aiResult.validation.status === 'verified'
      });

      res.json({
        message: 'License reprocessed successfully',
        status: aiResult.validation.status,
        confidence: aiResult.confidence,
        validationErrors: aiResult.validation.validationErrors
      });
    } else {
      res.status(400).json({
        message: 'Failed to reprocess license',
        error: aiResult.error
      });
    }

  } catch (error) {
    console.error('License reprocessing error:', error);
    res.status(500).json({ message: 'Server error during reprocessing' });
  }
});

// Admin route to manually verify license
router.put('/verify-license/:userId', auth, async (req, res) => {
  try {
    // In a real app, check for admin role
    const { verified, notes } = req.body;
    
    const user = await User.findByIdAndUpdate(req.params.userId, {
      'driverLicense.isVerified': verified,
      'driverLicense.verificationStatus': verified ? 'verified' : 'rejected',
      'driverLicense.adminNotes': notes,
      'driverLicense.manuallyVerifiedAt': new Date()
    }, { new: true });

    res.json({
      message: `License ${verified ? 'verified' : 'rejected'} successfully`,
      user: user.driverLicense
    });

  } catch (error) {
    console.error('Manual verification error:', error);
    res.status(500).json({ message: 'Server error during manual verification' });
  }
});

module.exports = router;