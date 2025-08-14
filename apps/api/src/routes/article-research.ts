import express from 'express';
import { localDb } from '../services/localDbService';
import { APIResponse } from '../types';
import { logger } from '../utils/logger';

const router = express.Router();

// GET /api/article-research/projects - Get all article research projects
router.get('/projects', async (req, res) => {
  try {
    const projects = await localDb.getProjects();
    const articleProjects = projects.filter(p => p.type === 'article-research').map(project => ({
      id: project.id,
      keywordProject: project.keywordProjectId,
      seedKeyword: project.seedKeyword,
      status: project.status,
      totalSources: project.sources?.length || 0,
      selectedSources: project.sources?.filter((s: any) => s.isSelected).length || 0,
      avgAuthorityScore: project.sources?.reduce((sum: number, s: any) => sum + s.authorityScore, 0) / Math.max(project.sources?.length || 1, 1),
      createdAt: project.createdAt,
      sources: project.sources || []
    }));

    const response: APIResponse = {
      success: true,
      projects: articleProjects
    };

    res.json(response);
  } catch (error) {
    logger.error('Get article projects error:', error);
    res.status(500).json({ success: false, error: 'Failed to get article projects' });
  }
});

// POST /api/article-research/start - Start new article research
router.post('/start', async (req, res) => {
  try {
    const { keywordProjectId } = req.body;

    if (!keywordProjectId) {
      return res.status(400).json({ success: false, error: 'Keyword project ID is required' });
    }

    // Get the keyword project
    const keywordProject = await localDb.getProject(parseInt(keywordProjectId));
    if (!keywordProject) {
      return res.status(404).json({ success: false, error: 'Keyword project not found' });
    }

    // Create article research project with sample data
    const project = await localDb.createProject({
      name: `Article Research: ${keywordProject.seedKeyword}`,
      seedKeyword: keywordProject.seedKeyword,
      type: 'article-research',
      keywordProjectId,
      status: 'completed', // Set to completed for demo
      sources: generateSampleSources(keywordProject.seedKeyword)
    });

    logger.info(`Created article research project for: ${keywordProject.seedKeyword}`);

    res.json({ success: true, project });
  } catch (error) {
    logger.error('Start article research error:', error);
    res.status(500).json({ success: false, error: 'Failed to start article research' });
  }
});

// POST /api/article-research/projects/:id/sources/:sourceId/toggle
router.post('/projects/:id/sources/:sourceId/toggle', async (req, res) => {
  try {
    const { id, sourceId } = req.params;
    const project = await localDb.getProject(parseInt(id));
    
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    const sources = project.sources || [];
    const sourceIndex = sources.findIndex((s: any) => s.id === sourceId);
    
    if (sourceIndex !== -1) {
      sources[sourceIndex].isSelected = !sources[sourceIndex].isSelected;
      await localDb.updateProject(parseInt(id), { sources });
    }

    res.json({ success: true });
  } catch (error) {
    logger.error('Toggle source error:', error);
    res.status(500).json({ success: false, error: 'Failed to toggle source' });
  }
});

// Helper function to generate sample sources
function generateSampleSources(seedKeyword: string) {
  const domains = ['wikipedia.org', 'cnet.com', 'techcrunch.com', 'forbes.com', 'reddit.com', 'stackoverflow.com'];
  const sourceTypes = ['SERP', 'News', 'Reddit', 'StackExchange'];

  return Array.from({ length: 15 }, (_, index) => ({
    id: `source_${index + 1}`,
    title: `${seedKeyword} - Complete Guide ${index + 1}`,
    url: `https://${domains[index % domains.length]}/article-${index + 1}`,
    domain: domains[index % domains.length],
    snippet: `This comprehensive guide covers everything you need to know about ${seedKeyword}. Learn from experts and discover the latest trends...`,
    publishedDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    authorityScore: Math.floor(Math.random() * 40) + 60,
    wordCount: Math.floor(Math.random() * 2000) + 500,
    readingTime: Math.floor(Math.random() * 10) + 3,
    sourceType: sourceTypes[index % sourceTypes.length],
    isSelected: Math.random() > 0.7 // 30% chance of being pre-selected
  }));
}

export default router;