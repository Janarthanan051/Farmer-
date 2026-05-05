import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Alert,
  LinearProgress,
  Chip,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  CloudUpload,
  CheckCircle,
  Warning,
  Error,
  Info,
  Refresh,
  Visibility,
} from '@mui/icons-material';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const LicenseUpload = () => {
  const { user } = useAuth();
  const [licenseStatus, setLicenseStatus] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (user?.role === 'driver') {
      fetchLicenseStatus();
    }
  }, [user]);

  const fetchLicenseStatus = async () => {
    try {
      const response = await axios.get(`${API_URL}/license/license-status`);
      setLicenseStatus(response.data);
    } catch (err) {
      console.error('Failed to fetch license status:', err);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file
    if (!file.type.match(/^image\/(jpeg|jpg|png|gif)$/) && file.type !== 'application/pdf') {
      setError('Please select an image file (JPG, PNG, GIF) or PDF');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setUploading(true);
    setProcessing(false);
    setError('');
    setUploadResult(null);

    try {
      const formData = new FormData();
      formData.append('license', file);

      // Upload with progress
      setUploading(true);
      setTimeout(() => setProcessing(true), 1000); // Show processing after upload

      const response = await axios.post(`${API_URL}/license/upload-license`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setUploadResult(response.data);
      await fetchLicenseStatus(); // Refresh status

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload license');
      console.error('License upload error:', err);
    } finally {
      setUploading(false);
      setProcessing(false);
    }
  };

  const handleReprocess = async () => {
    setProcessing(true);
    setError('');

    try {
      const response = await axios.post(`${API_URL}/license/reprocess-license`);
      setUploadResult(response.data);
      await fetchLicenseStatus();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reprocess license');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      verified: 'success',
      pending: 'warning',
      rejected: 'error',
      expired: 'error'
    };
    return colors[status] || 'default';
  };

  const getStatusIcon = (status) => {
    const icons = {
      verified: <CheckCircle />,
      pending: <Warning />,
      rejected: <Error />,
      expired: <Error />
    };
    return icons[status] || <Info />;
  };

  if (user?.role !== 'driver') {
    return (
      <Alert severity="info">
        License upload is only available for drivers.
      </Alert>
    );
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          📄 Driver's License Verification
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Upload your commercial driver's license for AI-powered verification
        </Typography>

        {/* Current License Status */}
        {licenseStatus?.hasLicense && (
          <Box mb={3}>
            <Typography variant="subtitle1" gutterBottom>
              Current License Status
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Chip
                    icon={getStatusIcon(licenseStatus.licenseInfo.verificationStatus)}
                    label={licenseStatus.licenseInfo.verificationStatus.toUpperCase()}
                    color={getStatusColor(licenseStatus.licenseInfo.verificationStatus)}
                  />
                  {licenseStatus.licenseInfo.confidence && (
                    <Typography variant="body2" color="text.secondary">
                      AI Confidence: {licenseStatus.licenseInfo.confidence}%
                    </Typography>
                  )}
                </Box>
                <Typography variant="body2">
                  <strong>License #:</strong> {licenseStatus.licenseInfo.licenseNumber}
                </Typography>
                <Typography variant="body2">
                  <strong>Class:</strong> {licenseStatus.licenseInfo.licenseClass}
                </Typography>
                <Typography variant="body2">
                  <strong>State:</strong> {licenseStatus.licenseInfo.issuingState}
                </Typography>
                <Typography variant="body2">
                  <strong>Expires:</strong> {new Date(licenseStatus.licenseInfo.expiryDate).toLocaleDateString()}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                {licenseStatus.licenseInfo.documentUrl && (
                  <Button
                    variant="outlined"
                    startIcon={<Visibility />}
                    onClick={() => setPreviewOpen(true)}
                    fullWidth
                    sx={{ mb: 1 }}
                  >
                    View Uploaded License
                  </Button>
                )}
                {licenseStatus.licenseInfo.verificationStatus !== 'verified' && (
                  <Button
                    variant="outlined"
                    startIcon={<Refresh />}
                    onClick={handleReprocess}
                    disabled={processing}
                    fullWidth
                  >
                    {processing ? 'Reprocessing...' : 'Reprocess with AI'}
                  </Button>
                )}
              </Grid>
            </Grid>

            {/* Validation Errors */}
            {licenseStatus.licenseInfo.validationErrors?.length > 0 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Issues Found:
                </Typography>
                <List dense>
                  {licenseStatus.licenseInfo.validationErrors.map((error, index) => (
                    <ListItem key={index} sx={{ py: 0 }}>
                      <ListItemIcon sx={{ minWidth: 20 }}>
                        <Warning fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={error} />
                    </ListItem>
                  ))}
                </List>
              </Alert>
            )}
          </Box>
        )}

        {/* Upload Section */}
        <Box>
          <input
            accept="image/*,application/pdf"
            style={{ display: 'none' }}
            id="license-upload"
            type="file"
            onChange={handleFileUpload}
          />
          <label htmlFor="license-upload">
            <Button
              variant="contained"
              component="span"
              startIcon={<CloudUpload />}
              disabled={uploading || processing}
              fullWidth
              size="large"
            >
              {licenseStatus?.hasLicense ? 'Upload New License' : 'Upload Driver License'}
            </Button>
          </label>
        </Box>

        {/* Progress Indicators */}
        {uploading && (
          <Box mt={2}>
            <Typography variant="body2" gutterBottom>
              Uploading license document...
            </Typography>
            <LinearProgress />
          </Box>
        )}

        {processing && (
          <Box mt={2}>
            <Typography variant="body2" gutterBottom>
              🤖 AI is analyzing your license document...
            </Typography>
            <LinearProgress color="secondary" />
          </Box>
        )}

        {/* Error Display */}
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        {/* Upload Result */}
        {uploadResult && (
          <Alert 
            severity={uploadResult.status === 'verified' ? 'success' : 'warning'} 
            sx={{ mt: 2 }}
          >
            <Typography variant="subtitle2" gutterBottom>
              Processing Complete!
            </Typography>
            <Typography variant="body2" paragraph>
              Status: <strong>{uploadResult.status.toUpperCase()}</strong> 
              (Confidence: {uploadResult.confidence}%)
            </Typography>
            
            {uploadResult.extractedData && (
              <Box>
                <Typography variant="body2" gutterBottom>
                  <strong>Extracted Information:</strong>
                </Typography>
                <Typography variant="body2">
                  • License: {uploadResult.extractedData.licenseNumber}
                </Typography>
                <Typography variant="body2">
                  • Name: {uploadResult.extractedData.name}
                </Typography>
                <Typography variant="body2">
                  • Class: {uploadResult.extractedData.licenseClass}
                </Typography>
                <Typography variant="body2">
                  • Expires: {uploadResult.extractedData.expiryDate}
                </Typography>
              </Box>
            )}

            {uploadResult.nextSteps && (
              <Box mt={1}>
                <Typography variant="body2" gutterBottom>
                  <strong>Next Steps:</strong>
                </Typography>
                {uploadResult.nextSteps.map((step, index) => (
                  <Typography key={index} variant="body2">
                    • {step}
                  </Typography>
                ))}
              </Box>
            )}
          </Alert>
        )}

        {/* Help Text */}
        <Box mt={2}>
          <Typography variant="caption" color="text.secondary">
            💡 Tips for best results:
            <br />
            • Ensure good lighting and clear image quality
            <br />
            • Make sure all text is readable
            <br />
            • Upload the front side of your commercial driver's license
            <br />
            • Supported formats: JPG, PNG, GIF, PDF (max 10MB)
          </Typography>
        </Box>

        {/* Preview Dialog */}
        <Dialog
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Uploaded License Document</DialogTitle>
          <DialogContent>
            {licenseStatus?.licenseInfo?.documentUrl && (
              <img
                src={`${API_URL.replace('/api', '')}${licenseStatus.licenseInfo.documentUrl}`}
                alt="Driver License"
                style={{ width: '100%', height: 'auto' }}
              />
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPreviewOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default LicenseUpload;