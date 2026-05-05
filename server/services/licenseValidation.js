const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

class LicenseValidationService {
  constructor() {
    // Mock AI service - In production, integrate with services like:
    // - Google Cloud Vision API
    // - AWS Textract
    // - Azure Cognitive Services
    // - Tesseract.js for client-side OCR
    this.apiKey = process.env.VISION_API_KEY || 'demo-key';
  }

  async processLicenseImage(imagePath) {
    try {
      console.log('Processing license image:', imagePath);
      
      // Pre-process image for better OCR results
      const processedImagePath = await this.preprocessImage(imagePath);
      
      // Extract text using mock AI service
      const extractedData = await this.extractTextFromImage(processedImagePath);
      
      // Validate extracted data
      const validation = await this.validateLicenseData(extractedData);
      
      return {
        success: true,
        extractedData,
        validation,
        confidence: validation.confidence
      };
    } catch (error) {
      console.error('License processing error:', error);
      return {
        success: false,
        error: error.message,
        confidence: 0
      };
    }
  }

  async preprocessImage(imagePath) {
    try {
      const outputPath = imagePath.replace(path.extname(imagePath), '_processed.jpg');
      
      await sharp(imagePath)
        .greyscale()
        .normalize()
        .sharpen()
        .jpeg({ quality: 90 })
        .toFile(outputPath);
      
      return outputPath;
    } catch (error) {
      console.error('Image preprocessing error:', error);
      return imagePath; // Return original if preprocessing fails
    }
  }

  async extractTextFromImage(imagePath) {
    // Mock OCR extraction - Replace with actual AI service
    // This simulates what a real OCR service would return
    
    const mockExtractedText = {
      licenseNumber: this.generateMockLicenseNumber(),
      name: 'JOHN SAMPLE DRIVER',
      expiryDate: '2026-12-31',
      licenseClass: 'CDL-A',
      issuingState: 'CALIFORNIA',
      dateOfBirth: '1985-03-15',
      rawText: 'CALIFORNIA DEPARTMENT OF MOTOR VEHICLES\nCOMMERCIAL DRIVER LICENSE\nLIC# D1234567890\nJOHN SAMPLE DRIVER\nCLASS A\nEXP 12/31/2026'
    };

    // Simulate API processing time
    await new Promise(resolve => setTimeout(resolve, 1000));

    return mockExtractedText;
  }

  async validateLicenseData(extractedData) {
    const validationErrors = [];
    let confidence = 100;

    // Validate license number format
    if (!extractedData.licenseNumber || extractedData.licenseNumber.length < 8) {
      validationErrors.push('Invalid license number format');
      confidence -= 20;
    }

    // Validate expiry date
    const expiryDate = new Date(extractedData.expiryDate);
    const currentDate = new Date();
    
    if (expiryDate <= currentDate) {
      validationErrors.push('License has expired');
      confidence -= 30;
    }

    // Validate license class for commercial driving
    const validClasses = ['CDL-A', 'CDL-B', 'CDL-C', 'CLASS A', 'CLASS B'];
    if (!validClasses.some(cls => 
      extractedData.licenseClass?.toUpperCase().includes(cls))) {
      validationErrors.push('License class not suitable for commercial driving');
      confidence -= 25;
    }

    // Validate name presence
    if (!extractedData.name || extractedData.name.length < 2) {
      validationErrors.push('Name not clearly readable');
      confidence -= 15;
    }

    // Additional validations
    const isValid = validationErrors.length === 0;
    const status = confidence >= 70 ? 'verified' : 
                   confidence >= 40 ? 'pending' : 'rejected';

    return {
      isValid,
      confidence: Math.max(0, confidence),
      status,
      validationErrors,
      extractedFields: {
        licenseNumber: extractedData.licenseNumber,
        name: extractedData.name,
        expiryDate: extractedData.expiryDate,
        licenseClass: extractedData.licenseClass,
        issuingState: extractedData.issuingState
      },
      processedAt: new Date().toISOString()
    };
  }

  generateMockLicenseNumber() {
    // Generate a mock license number for demo purposes
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    let result = '';
    
    // Format: D1234567890 (D followed by 10 digits)
    result += 'D';
    for (let i = 0; i < 10; i++) {
      result += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }
    
    return result;
  }

  async verifyWithDMVDatabase(licenseNumber, state) {
    // Mock DMV verification - In production, integrate with actual DMV APIs
    console.log(`Verifying license ${licenseNumber} with ${state} DMV...`);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock response
    return {
      verified: Math.random() > 0.2, // 80% success rate for demo
      status: 'active',
      restrictions: [],
      lastUpdated: new Date().toISOString()
    };
  }

  async detectFraudulentDocument(imagePath) {
    // Mock fraud detection using AI
    console.log('Running fraud detection on:', imagePath);
    
    const fraudIndicators = [];
    let fraudScore = 0;
    
    // Mock fraud checks
    if (Math.random() < 0.1) { // 10% chance of detecting issues
      fraudIndicators.push('Potential image tampering detected');
      fraudScore += 30;
    }
    
    if (Math.random() < 0.05) { // 5% chance
      fraudIndicators.push('Unusual font characteristics');
      fraudScore += 20;
    }
    
    return {
      fraudScore,
      isSuspicious: fraudScore > 25,
      indicators: fraudIndicators,
      recommendation: fraudScore > 50 ? 'reject' : 
                     fraudScore > 25 ? 'manual_review' : 'accept'
    };
  }
}

module.exports = new LicenseValidationService();