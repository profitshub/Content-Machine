import express from 'express';
import { localDb } from '../services/localDbService';
import { APIResponse } from '../types';
import { logger } from '../utils/logger';

const router = express.Router();

// Sample data
const sampleModels = [
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    type: 'content',
    maxTokens: 128000,
    costPer1kTokens: 0.015,
    capabilities: ['text-generation', 'reasoning', 'analysis'],
    isAvailable: true
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'openai',
    type: 'outline',
    maxTokens: 16000,
    costPer1kTokens: 0.0015,
    capabilities: ['text-generation', 'structured-output'],
    isAvailable: true
  },
  {
    id: 'perplexity-sonar',
    name: 'Perplexity Sonar',
    provider: 'perplexity',
    type: 'research',
    maxTokens: 4000,
    costPer1kTokens: 0.002,
    capabilities: ['web-search', 'research', 'fact-checking'],
    isAvailable: true
  }
];

const sampleTonalityPresets = [
  {
    id: 'professional',
    name: 'Professional',
    description: 'Formal, authoritative tone suitable for business content',
    tone: 'professional',
    style: 'formal',
    targetAudience: 'Business professionals',
    writingStyle: 'Clear, concise, and authoritative',
    examples: ['Expert analysis', 'Industry insights', 'Professional recommendations'],
    isCustom: false
  },
  {
    id: 'casual',
    name: 'Casual & Friendly',
    description: 'Conversational tone that connects with general audiences',
    tone: 'casual',
    style: 'conversational',
    targetAudience: 'General consumers',
    writingStyle: 'Friendly, approachable, and relatable',
    examples: ['Personal experiences', 'Helpful tips', 'Easy explanations'],
    isCustom: false
  },
  {
    id: 'technical',
    name: 'Technical Expert',
    description: 'Detailed, technical tone for specialized audiences',
    tone: 'technical',
    style: 'detailed',
    targetAudience: 'Technical professionals',
    writingStyle: 'Precise, detailed, and technically accurate',
    examples: ['Technical specifications', 'Implementation guides', 'Advanced concepts'],
    isCustom: false
  }
];

// GET /api/ai-configuration/configs - Get all configurations
router.get('/configs', async (req, res) => {
  try {
    const projects = await localDb.getProjects();
    const configs = projects.filter(p => p.type === 'ai-configuration').map(project => ({
      id: project.id,
      projectId: project.sourceProjectId,
      seedKeyword: project.seedKeyword,
      selectedModels: project.selectedModels || { research: '', outline: '', content: '' },
      tonality: project.tonality || sampleTonalityPresets[0],
      contentParameters: project.contentParameters || {
        targetWordCount: 1200,
        includeImages: true,
        seoOptimization: true,
        includeTableOfContents: true,
        writingStyleGuide: ''
      },
      qualitySettings: project.qualitySettings || {
        factCheckLevel: 'thorough',
        plagiarismCheck: true,
        readabilityTarget: 'medium',
        citationStyle: 'inline'
      },
      createdAt: project.createdAt,
      lastModified: project.updatedAt
    }));

    res.json({ success: true, configurations: configs });
  } catch (error) {
    logger.error('Get AI configurations error:', error);
    res.status(500).json({ success: false, error: 'Failed to get AI configurations' });
  }
});

// GET /api/ai-configuration/models - Get available models
router.get('/models', async (req, res) => {
  try {
    res.json({ success: true, models: sampleModels });
  } catch (error) {
    logger.error('Get models error:', error);
    res.status(500).json({ success: false, error: 'Failed to get models' });
  }
});

// GET /api/ai-configuration/tonality-presets - Get tonality presets
router.get('/tonality-presets', async (req, res) => {
  try {
    res.json({ success: true, presets: sampleTonalityPresets });
  } catch (error) {
    logger.error('Get tonality presets error:', error);
    res.status(500).json({ success: false, error: 'Failed to get tonality presets' });
  }
});

// POST /api/ai-configuration/create-for-project - Create config for project
router.post('/create-for-project', async (req, res) => {
  try {
    const { projectId } = req.body;

    // Get the source project (could be source management project)
    const sourceProject = await localDb.getProject(parseInt(projectId));
    if (!sourceProject) {
      return res.status(404).json({ success: false, error: 'Source project not found' });
    }

    const configuration = await localDb.createProject({
      name: `AI Config: ${sourceProject.seedKeyword}`,
      seedKeyword: sourceProject.seedKeyword,
      type: 'ai-configuration',
      sourceProjectId: projectId,
      selectedModels: { research: 'perplexity-sonar', outline: 'gpt-4o-mini', content: 'gpt-4o' },
      tonality: sampleTonalityPresets[0],
      contentParameters: {
        targetWordCount: 1200,
        includeImages: true,
        seoOptimization: true,
        includeTableOfContents: true,
        writingStyleGuide: ''
      },
      qualitySettings: {
        factCheckLevel: 'thorough',
        plagiarismCheck: true,
        readabilityTarget: 'medium',
        citationStyle: 'inline'
      }
    });

    res.json({ success: true, configuration });
  } catch (error) {
    logger.error('Create AI configuration error:', error);
    res.status(500).json({ success: false, error: 'Failed to create AI configuration' });
  }
});

// PATCH /api/ai-configuration/configs/:id - Update configuration
router.patch('/configs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updatedProject = await localDb.updateProject(parseInt(id), updates);
    
    if (!updatedProject) {
      return res.status(404).json({ success: false, error: 'Configuration not found' });
    }

    res.json({ success: true });
  } catch (error) {
    logger.error('Update AI configuration error:', error);
    res.status(500).json({ success: false, error: 'Failed to update AI configuration' });
  }
});

// POST /api/ai-configuration/tonality-presets - Create custom tonality preset
router.post('/tonality-presets', async (req, res) => {
  try {
    const preset = {
      id: `custom_${Date.now()}`,
      ...req.body,
      isCustom: true
    };

    sampleTonalityPresets.push(preset);

    res.json({ success: true, preset });
  } catch (error) {
    logger.error('Create tonality preset error:', error);
    res.status(500).json({ success: false, error: 'Failed to create tonality preset' });
  }
});

// DELETE /api/ai-configuration/tonality-presets/:id - Delete custom preset
router.delete('/tonality-presets/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const index = sampleTonalityPresets.findIndex(p => p.id === id && p.isCustom);
    
    if (index !== -1) {
      sampleTonalityPresets.splice(index, 1);
    }

    res.json({ success: true });
  } catch (error) {
    logger.error('Delete tonality preset error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete tonality preset' });
  }
});

export default router;