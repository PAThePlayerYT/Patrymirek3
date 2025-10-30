import { Router } from 'express';
import { uploadFileToS3, getSignedUrlForFile } from '../services/s3Service';
import { getExchangeRates } from '../services/currencyService';
import { authenticateToken } from '../middleware/auth';
import multer from 'multer';
import { Request } from 'express';

const router = Router();

// Configure multer for file uploads in memory
const upload = multer({ storage: multer.memoryStorage() });

// Route for file upload to S3
router.post('/upload-s3', authenticateToken, upload.single('file'), async (req: Request, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded.' });
  }

  try {
    const fileKey = `uploads/${Date.now()}-${req.file.originalname}`;
    const uploadedKey = await uploadFileToS3(req.file.buffer, fileKey, req.file.mimetype);
    const fileUrl = await getSignedUrlForFile(uploadedKey);
    res.status(200).json({ message: 'File uploaded successfully', fileKey: uploadedKey, fileUrl });
  } catch (error) {
    console.error('S3 upload error:', error);
    res.status(500).json({ message: 'Failed to upload file to S3.' });
  }
});

// Route to get exchange rates
router.get('/exchange-rates', authenticateToken, async (req, res) => {
  const { base } = req.query;
  try {
    const rates = await getExchangeRates(base as string);
    res.status(200).json(rates);
  } catch (error) {
    console.error('Exchange rates error:', error);
    res.status(500).json({ message: 'Failed to fetch exchange rates.' });
  }
});

export default router;
