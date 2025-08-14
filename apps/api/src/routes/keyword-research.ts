import express from 'express';
import { localDb } from '../services/localDbService';
import { APIResponse } from '../types';
import { logger } from '../utils/logger';

const router = express.Router();

// GET /api/keyword-research/projects - Get all keyword research projects
router.get('/projects', async (req, res) => {
  try {
    const projects = await localDb.getProjects();
    const keywordProjects = projects.filter(p => p.type === 'keyword-research').map(project => ({
      id: project.id,
      seedKeyword: project.seedKeyword,
      status: project.status,
      totalKeywords: project.keywords?.length || 0,
      avgSearchVolume: project.keywords?.reduce((sum: number, k: any) => sum + k.searchVolume, 0) / Math.max(project.keywords?.length || 1, 1),
      createdAt: project.createdAt,
      keywords: project.keywords || []
    }));

    const response: APIResponse = {
      success: true,
      projects: keywordProjects
    };

    res.json(response);
  } catch (error) {
    logger.error('Get keyword projects error:', error);
    res.status(500).json({ success: false, error: 'Failed to get keyword projects' });
  }
});

// POST /api/keyword-research/start - Start new keyword research
router.post('/start', async (req, res) => {
  try {
    const { seedKeyword } = req.body;

    if (!seedKeyword) {
      return res.status(400).json({ success: false, error: 'Seed keyword is required' });
    }

    // Create project with sample data for demo
    const project = await localDb.createProject({
      name: `Research: ${seedKeyword}`,
      seedKeyword,
      type: 'keyword-research',
      status: 'completed', // Set to completed for demo
      keywords: generateSampleKeywords(seedKeyword)
    });

    logger.info(`Created keyword research project for: ${seedKeyword}`);

    res.json({ success: true, project });
  } catch (error) {
    logger.error('Start keyword research error:', error);
    res.status(500).json({ success: false, error: 'Failed to start keyword research' });
  }
});

// Helper function to generate sample keywords for demo
function generateSampleKeywords(seedKeyword: string) {
  const variations = [
    'best',
    'top',
    'how to',
    'guide',
    'review',
    'vs',
    'cheap',
    'affordable',
    'premium'
  ];

  const intents = ['Informational', 'Commercial', 'Transactional', 'Navigational'];
  const competitions = ['Low', 'Medium', 'High'];

  return variations.map((variation, index) => ({
    keyword: `${variation} ${seedKeyword}`,
    searchVolume: Math.floor(Math.random() * 50000) + 1000,
    competition: competitions[index % competitions.length],
    intent: intents[index % intents.length],
    difficulty: Math.floor(Math.random() * 100) + 1,
    cpc: Math.random() * 5 + 0.5
  }));
}

export default router;