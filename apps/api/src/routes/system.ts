import express from 'express';
import { APIResponse } from '../types';

const router = express.Router();

// GET /api/system/health - System health check
router.get('/health', async (req, res) => {
  try {
    // In a real implementation, this would check actual API connections
    const healthData = {
      apis: 3, // Mock: 3 APIs connected
      totalApis: 6, // Mock: 6 total APIs configured
      status: 'partial' as const // healthy | partial | down
    };

    const response: APIResponse = {
      success: true,
      ...healthData
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get system health',
      apis: 0,
      totalApis: 6,
      status: 'down' as const
    });
  }
});

export default router;