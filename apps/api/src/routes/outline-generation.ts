import express from 'express';
import { localDb } from '../services/localDbService';
import { APIResponse } from '../types';
import { logger } from '../utils/logger';

const router = express.Router();

// GET /api/outline-generation/outlines - Get all outlines
router.get('/outlines', async (req, res) => {
  try {
    const projects = await localDb.getProjects();
    const outlines = projects.filter(p => p.type === 'outline-generation').map(project => ({
      id: project.id,
      configId: project.configId,
      seedKeyword: project.seedKeyword,
      title: project.title,
      metaDescription: project.metaDescription,
      introduction: project.introduction,
      sections: project.sections || [],
      conclusion: project.conclusion,
      totalWordCount: project.totalWordCount || 1200,
      seoScore: project.seoScore || 85,
      readabilityScore: project.readabilityScore || 78,
      knowledgeBaseInsights: project.knowledgeBaseInsights || [],
      status: project.status,
      generatedAt: project.createdAt,
      lastModified: project.updatedAt,
      approvedAt: project.approvedAt
    }));

    res.json({ success: true, outlines });
  } catch (error) {
    logger.error('Get outlines error:', error);
    res.status(500).json({ success: false, error: 'Failed to get outlines' });
  }
});

// POST /api/outline-generation/generate - Generate new outline
router.post('/generate', async (req, res) => {
  try {
    const { configId } = req.body;

    // Get the AI configuration
    const config = await localDb.getProject(parseInt(configId));
    if (!config) {
      return res.status(404).json({ success: false, error: 'Configuration not found' });
    }

    const sections = generateSampleSections(config.seedKeyword);
    const totalWordCount = sections.reduce((sum, section) => sum + section.suggestedWordCount, 0) + 300; // +300 for intro/conclusion

    const outline = await localDb.createProject({
      name: `Outline: ${config.seedKeyword}`,
      seedKeyword: config.seedKeyword,
      type: 'outline-generation',
      configId,
      title: `The Ultimate Guide to ${config.seedKeyword}: Everything You Need to Know`,
      metaDescription: `Discover everything about ${config.seedKeyword} in this comprehensive guide. Expert tips, insights, and practical advice.`,
      introduction: `In this comprehensive guide, we'll explore everything you need to know about ${config.seedKeyword}. Whether you're a beginner or looking to deepen your knowledge, this article will provide you with valuable insights and practical tips.`,
      sections,
      conclusion: `${config.seedKeyword} offers tremendous value when approached correctly. By following the insights and recommendations in this guide, you'll be well-equipped to make informed decisions and achieve your goals.`,
      totalWordCount,
      seoScore: Math.floor(Math.random() * 20) + 80,
      readabilityScore: Math.floor(Math.random() * 20) + 70,
      knowledgeBaseInsights: [
        'Similar topics perform well with list-based structures',
        'Including practical examples increases engagement by 40%',
        'FAQ sections improve search ranking'
      ],
      status: 'pending_approval'
    });

    logger.info(`Generated outline for: ${config.seedKeyword}`);

    res.json({ success: true, outline });
  } catch (error) {
    logger.error('Generate outline error:', error);
    res.status(500).json({ success: false, error: 'Failed to generate outline' });
  }
});

// POST /api/outline-generation/outlines/:id/regenerate
router.post('/outlines/:id/regenerate', async (req, res) => {
  try {
    const { id } = req.params;
    const outline = await localDb.getProject(parseInt(id));
    
    if (!outline) {
      return res.status(404).json({ success: false, error: 'Outline not found' });
    }

    const sections = generateSampleSections(outline.seedKeyword);
    const totalWordCount = sections.reduce((sum, section) => sum + section.suggestedWordCount, 0) + 300;

    const updatedOutline = await localDb.updateProject(parseInt(id), {
      sections,
      totalWordCount,
      seoScore: Math.floor(Math.random() * 20) + 80,
      readabilityScore: Math.floor(Math.random() * 20) + 70,
      status: 'pending_approval'
    });

    res.json({ success: true, outline: updatedOutline });
  } catch (error) {
    logger.error('Regenerate outline error:', error);
    res.status(500).json({ success: false, error: 'Failed to regenerate outline' });
  }
});

// POST /api/outline-generation/outlines/:id/approve
router.post('/outlines/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    
    await localDb.updateProject(parseInt(id), {
      status: 'approved',
      approvedAt: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    logger.error('Approve outline error:', error);
    res.status(500).json({ success: false, error: 'Failed to approve outline' });
  }
});

// PATCH /api/outline-generation/outlines/:id - Update outline
router.patch('/outlines/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    await localDb.updateProject(parseInt(id), updates);

    res.json({ success: true });
  } catch (error) {
    logger.error('Update outline error:', error);
    res.status(500).json({ success: false, error: 'Failed to update outline' });
  }
});

// PATCH /api/outline-generation/outlines/:id/sections/:sectionId
router.patch('/outlines/:id/sections/:sectionId', async (req, res) => {
  try {
    const { id, sectionId } = req.params;
    const updates = req.body;
    
    const outline = await localDb.getProject(parseInt(id));
    if (!outline) {
      return res.status(404).json({ success: false, error: 'Outline not found' });
    }

    const sections = outline.sections || [];
    const sectionIndex = sections.findIndex((s: any) => s.id === sectionId);
    
    if (sectionIndex !== -1) {
      sections[sectionIndex] = { ...sections[sectionIndex], ...updates };
      await localDb.updateProject(parseInt(id), { sections });
    }

    res.json({ success: true });
  } catch (error) {
    logger.error('Update section error:', error);
    res.status(500).json({ success: false, error: 'Failed to update section' });
  }
});

// POST /api/outline-generation/outlines/:id/sections - Add new section
router.post('/outlines/:id/sections', async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    
    const outline = await localDb.getProject(parseInt(id));
    if (!outline) {
      return res.status(404).json({ success: false, error: 'Outline not found' });
    }

    const newSection = {
      id: `section_${Date.now()}`,
      title,
      subsections: [],
      keyPoints: [`Key information about ${title}`],
      suggestedWordCount: 200,
      knowledgeBaseSuggestions: [],
      isApproved: false
    };

    const sections = [...(outline.sections || []), newSection];
    await localDb.updateProject(parseInt(id), { sections });

    res.json({ success: true, section: newSection });
  } catch (error) {
    logger.error('Add section error:', error);
    res.status(500).json({ success: false, error: 'Failed to add section' });
  }
});

// DELETE /api/outline-generation/outlines/:id/sections/:sectionId
router.delete('/outlines/:id/sections/:sectionId', async (req, res) => {
  try {
    const { id, sectionId } = req.params;
    
    const outline = await localDb.getProject(parseInt(id));
    if (!outline) {
      return res.status(404).json({ success: false, error: 'Outline not found' });
    }

    const sections = (outline.sections || []).filter((s: any) => s.id !== sectionId);
    await localDb.updateProject(parseInt(id), { sections });

    res.json({ success: true });
  } catch (error) {
    logger.error('Delete section error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete section' });
  }
});

// Helper function to generate sample sections
function generateSampleSections(seedKeyword: string) {
  const sectionTemplates = [
    { title: `What is ${seedKeyword}?`, wordCount: 200 },
    { title: `How ${seedKeyword} Works`, wordCount: 250 },
    { title: `Benefits of ${seedKeyword}`, wordCount: 200 },
    { title: `Types of ${seedKeyword}`, wordCount: 300 },
    { title: `Best Practices for ${seedKeyword}`, wordCount: 250 },
    { title: `Common Mistakes to Avoid`, wordCount: 200 },
    { title: `Frequently Asked Questions`, wordCount: 150 }
  ];

  return sectionTemplates.map((template, index) => ({
    id: `section_${index + 1}`,
    title: template.title,
    subsections: [
      `Overview of ${template.title.toLowerCase()}`,
      `Key considerations`,
      'Practical examples'
    ],
    keyPoints: [
      `Essential information about ${template.title.toLowerCase()}`,
      'Important factors to consider',
      'Actionable insights'
    ],
    suggestedWordCount: template.wordCount,
    knowledgeBaseSuggestions: [
      'Include recent statistics',
      'Add practical examples',
      'Reference authoritative sources'
    ],
    isApproved: false
  }));
}

export default router;