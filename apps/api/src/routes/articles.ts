import express from 'express';
import { APIResponse } from '../types';
import { logger } from '../utils/logger';

const router = express.Router();

// Basic placeholder routes for legacy compatibility
router.get('/', async (req, res) => {
  try {
    res.json({ success: true, articles: [] });
  } catch (error) {
    logger.error('Get articles error:', error);
    res.status(500).json({ success: false, error: 'Failed to get articles' });
  }
});

export default router;