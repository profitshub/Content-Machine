import express from 'express';
import { APIResponse } from '../types';

const router = express.Router();

// GET /api/workflows/active - Get active workflows
router.get('/active', async (req, res) => {
  try {
    // Mock active workflows for demo
    const workflows = [
      {
        name: 'Keyword Research: best laptops 2024',
        status: 'Analyzing search volumes...',
        progress: 65
      },
      {
        name: 'Article Generation: wireless headphones guide',
        status: 'Creating content sections...',
        progress: 30
      }
    ];

    const response: APIResponse = {
      success: true,
      workflows
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get active workflows',
      workflows: []
    });
  }
});

export default router;