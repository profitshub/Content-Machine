import express from 'express';
import { APIResponse } from '../types';
import { logger } from '../utils/logger';

const router = express.Router();

// Basic placeholder routes for legacy compatibility
router.get('/', async (req, res) => {
  try {
    res.json({ success: true, questions: [] });
  } catch (error) {
    logger.error('Get questions error:', error);
    res.status(500).json({ success: false, error: 'Failed to get questions' });
  }
});

export default router;