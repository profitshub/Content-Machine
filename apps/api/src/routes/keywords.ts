import express from 'express';
import { keywordService } from '../services/keywordService';
import { APIResponse } from '../types';

const router = express.Router();

router.post('/expand/:projectId', async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    const { keyword } = req.body;
    
    const keywords = await keywordService.expandKeywords(keyword, projectId);
    
    const response: APIResponse = {
      success: true,
      data: keywords,
      message: `Found ${keywords.length} related keywords`
    };
    
    res.json(response);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Keyword expansion failed' });
  }
});

export default router;