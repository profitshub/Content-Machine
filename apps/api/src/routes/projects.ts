import express from 'express';
import { z } from 'zod';
import { StartResearchRequest, APIResponse, Project } from '../types';
import { logger } from '../utils/logger';

const router = express.Router();

// Validation schemas
const createProjectSchema = z.object({
  seedKeyword: z.string().min(1).max(255),
  projectName: z.string().optional(),
  tone: z.enum(['professional', 'casual', 'technical', 'persuasive']).optional(),
  targetWordCount: z.number().min(500).max(5000).optional()
});

/**
 * POST /api/projects - Create new research project
 */
router.post('/', async (req, res) => {
  try {
    const validatedData = createProjectSchema.parse(req.body);
    
    const projectName = validatedData.projectName || 
      `Research: ${validatedData.seedKeyword}`;
    
    // TODO: Save to database
    const project: Project = {
      id: Date.now(), // Temporary ID - use proper DB sequence
      name: projectName,
      seedKeyword: validatedData.seedKeyword,
      tone: validatedData.tone || 'professional',
      targetWordCount: validatedData.targetWordCount || 1200,
      status: 'created',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    logger.info(`Created new project: ${project.name}`);
    
    // TODO: Trigger research job queue
    
    const response: APIResponse<Project> = {
      success: true,
      data: project,
      message: 'Research project created successfully'
    };
    
    res.status(201).json(response);
    
  } catch (error) {
    logger.error('Create project error:', error);
    
    if (error instanceof z.ZodError) {
      const response: APIResponse = {
        success: false,
        error: 'Validation error',
        message: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
      };
      return res.status(400).json(response);
    }
    
    const response: APIResponse = {
      success: false,
      error: 'Failed to create project'
    };
    res.status(500).json(response);
  }
});

/**
 * GET /api/projects - List all projects
 */
router.get('/', async (req, res) => {
  try {
    // TODO: Fetch from database
    const projects: Project[] = [];
    
    const response: APIResponse<Project[]> = {
      success: true,
      data: projects
    };
    
    res.json(response);
    
  } catch (error) {
    logger.error('List projects error:', error);
    
    const response: APIResponse = {
      success: false,
      error: 'Failed to fetch projects'
    };
    res.status(500).json(response);
  }
});

/**
 * GET /api/projects/:id - Get project details
 */
router.get('/:id', async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);
    
    if (isNaN(projectId)) {
      const response: APIResponse = {
        success: false,
        error: 'Invalid project ID'
      };
      return res.status(400).json(response);
    }
    
    // Mock detailed project data - in production, fetch from database
    const mockProject = {
      id: projectId,
      name: `Research: best wireless headphones`,
      seedKeyword: 'best wireless headphones',
      tone: 'professional' as const,
      targetWordCount: 1200,
      status: 'completed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      progress: {
        research: { completed: true },
        outline: { completed: true, approved: true },
        content: { completed: true },
        image: { completed: true },
        publish: { completed: true }
      },
      research: {
        keywords: [
          { keyword: 'best wireless headphones', intent: 'commercial', source: 'google_suggest' },
          { keyword: 'wireless headphones 2024', intent: 'informational', source: 'keyword_expansion' },
          { keyword: 'bluetooth headphones review', intent: 'commercial', source: 'serp_analysis' }
        ],
        sources: [
          {
            title: 'Best Wireless Headphones of 2024',
            url: 'https://example.com/best-wireless-headphones',
            domain: 'example.com',
            authorityScore: 85,
            serpPosition: 1,
            wordCount: 2500,
            content: 'Comprehensive review of top wireless headphones...'
          }
        ],
        questions: [
          {
            question: 'What are the best wireless headphones for the money?',
            platform: 'reddit' as const,
            votes: 45,
            answersCount: 12
          }
        ]
      },
      outline: {
        id: 1,
        titleOptions: [
          'Best Wireless Headphones 2024: Complete Buyer\'s Guide',
          'Top 10 Wireless Headphones: Expert Reviews & Comparisons',
          'Ultimate Guide to Choosing Wireless Headphones'
        ],
        keyTakeaways: [
          'Consider battery life and charging method',
          'Check for active noise cancellation features',
          'Ensure compatibility with your devices'
        ]
      },
      article: {
        title: 'Best Wireless Headphones 2024: Complete Buyer\'s Guide',
        wordCount: 2150,
        faqs: [
          { question: 'How long do wireless headphones last?', answer: 'Most quality wireless headphones last 3-5 years with regular use.' }
        ]
      },
      image: {
        filename: 'wireless-headphones-hero.jpg',
        altText: 'Collection of premium wireless headphones'
      },
      publication: {
        status: 'published',
        wpUrl: 'https://yourblog.com/best-wireless-headphones-2024',
        publishedAt: new Date().toISOString()
      }
    };
    
    const response: APIResponse = {
      success: true,
      data: mockProject
    };
    
    res.json(response);
    
  } catch (error) {
    logger.error('Get project error:', error);
    
    const response: APIResponse = {
      success: false,
      error: 'Failed to fetch project'
    };
    res.status(500).json(response);
  }
});

/**
 * PUT /api/projects/:id/status - Update project status
 */
router.put('/:id/status', async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);
    const { status } = req.body;
    
    const validStatuses = ['created', 'researching', 'outlining', 'writing', 'publishing', 'completed', 'failed'];
    
    if (isNaN(projectId)) {
      const response: APIResponse = {
        success: false,
        error: 'Invalid project ID'
      };
      return res.status(400).json(response);
    }
    
    if (!validStatuses.includes(status)) {
      const response: APIResponse = {
        success: false,
        error: 'Invalid status'
      };
      return res.status(400).json(response);
    }
    
    // TODO: Update in database
    logger.info(`Updated project ${projectId} status to: ${status}`);
    
    const response: APIResponse = {
      success: true,
      message: 'Project status updated successfully'
    };
    
    res.json(response);
    
  } catch (error) {
    logger.error('Update project status error:', error);
    
    const response: APIResponse = {
      success: false,
      error: 'Failed to update project status'
    };
    res.status(500).json(response);
  }
});

export default router;