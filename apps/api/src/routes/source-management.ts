import express from 'express';
import { localDb } from '../services/localDbService';
import { APIResponse } from '../types';
import { logger } from '../utils/logger';

const router = express.Router();

// GET /api/source-management/projects - Get all source management projects
router.get('/projects', async (req, res) => {
  try {
    const projects = await localDb.getProjects();
    const sourceProjects = projects.filter(p => p.type === 'article-research' && p.status === 'completed').map(project => ({
      id: project.id,
      seedKeyword: project.seedKeyword,
      totalSources: project.sources?.length || 0,
      approvedSources: project.sources?.filter((s: any) => s.isApproved).length || 0,
      avgQualityScore: project.sources?.reduce((sum: number, s: any) => sum + (s.qualityScore || 75), 0) / Math.max(project.sources?.length || 1, 1),
      status: 'curating',
      createdAt: project.createdAt,
      lastModified: project.updatedAt,
      sources: project.sources || []
    }));

    const response: APIResponse = {
      success: true,
      projects: sourceProjects
    };

    res.json(response);
  } catch (error) {
    logger.error('Get source projects error:', error);
    res.status(500).json({ success: false, error: 'Failed to get source projects' });
  }
});

// GET /api/source-management/projects/:id - Get specific project
router.get('/projects/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const project = await localDb.getProject(parseInt(id));
    
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    // Enhance sources with curation data
    const enhancedSources = project.sources?.map((source: any) => ({
      ...source,
      content: `This is the extracted content for ${source.title}. In a real implementation, this would contain the full article text extracted from the URL...`,
      summary: `AI-generated summary of ${source.title}: This article provides comprehensive information about the topic with detailed explanations and practical examples.`,
      keyPoints: [
        `Key insight about ${project.seedKeyword}`,
        'Important considerations for implementation',
        'Best practices and recommendations'
      ],
      relevanceScore: Math.floor(Math.random() * 30) + 70,
      qualityScore: Math.floor(Math.random() * 30) + 70,
      tags: ['comprehensive', 'up-to-date', 'authoritative'].filter(() => Math.random() > 0.5),
      isApproved: source.isSelected || false,
      notes: '',
      extractedAt: project.createdAt,
      lastModified: project.updatedAt
    })) || [];

    const response = {
      success: true,
      project: {
        id: project.id,
        seedKeyword: project.seedKeyword,
        totalSources: enhancedSources.length,
        approvedSources: enhancedSources.filter(s => s.isApproved).length,
        avgQualityScore: enhancedSources.reduce((sum, s) => sum + s.qualityScore, 0) / Math.max(enhancedSources.length, 1),
        status: 'curating',
        createdAt: project.createdAt,
        lastModified: project.updatedAt,
        sources: enhancedSources
      }
    };

    res.json(response);
  } catch (error) {
    logger.error('Get source project error:', error);
    res.status(500).json({ success: false, error: 'Failed to get source project' });
  }
});

// POST /api/source-management/projects/:id/sources/:sourceId/approve
router.post('/projects/:id/sources/:sourceId/approve', async (req, res) => {
  try {
    const { id, sourceId } = req.params;
    const project = await localDb.getProject(parseInt(id));
    
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    const sources = project.sources || [];
    const sourceIndex = sources.findIndex((s: any) => s.id === sourceId);
    
    if (sourceIndex !== -1) {
      sources[sourceIndex].isApproved = !sources[sourceIndex].isApproved;
      await localDb.updateProject(parseInt(id), { sources });
    }

    res.json({ success: true });
  } catch (error) {
    logger.error('Approve source error:', error);
    res.status(500).json({ success: false, error: 'Failed to approve source' });
  }
});

// PATCH /api/source-management/projects/:id/sources/:sourceId
router.patch('/projects/:id/sources/:sourceId', async (req, res) => {
  try {
    const { id, sourceId } = req.params;
    const { notes, tags } = req.body;
    
    const project = await localDb.getProject(parseInt(id));
    
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    const sources = project.sources || [];
    const sourceIndex = sources.findIndex((s: any) => s.id === sourceId);
    
    if (sourceIndex !== -1) {
      if (notes !== undefined) sources[sourceIndex].notes = notes;
      if (tags !== undefined) sources[sourceIndex].tags = tags;
      sources[sourceIndex].lastModified = new Date().toISOString();
      
      await localDb.updateProject(parseInt(id), { sources });
    }

    res.json({ success: true });
  } catch (error) {
    logger.error('Update source error:', error);
    res.status(500).json({ success: false, error: 'Failed to update source' });
  }
});

// DELETE /api/source-management/projects/:id/sources/:sourceId
router.delete('/projects/:id/sources/:sourceId', async (req, res) => {
  try {
    const { id, sourceId } = req.params;
    const project = await localDb.getProject(parseInt(id));
    
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    const sources = project.sources || [];
    const filteredSources = sources.filter((s: any) => s.id !== sourceId);
    
    await localDb.updateProject(parseInt(id), { sources: filteredSources });

    res.json({ success: true });
  } catch (error) {
    logger.error('Delete source error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete source' });
  }
});

export default router;