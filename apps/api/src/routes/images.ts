import express from 'express';
import { APIResponse } from '../types';
import { logger } from '../utils/logger';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    res.json({ success: true, images: [] });
  } catch (error) {
    logger.error('Get images error:', error);
    res.status(500).json({ success: false, error: 'Failed to get images' });
  }
});

export default router;