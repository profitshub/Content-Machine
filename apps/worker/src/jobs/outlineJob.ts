import { Job } from 'bullmq';
import { WorkerServiceProxy } from '../services';
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console()
  ]
});

interface OutlineJobData {
  projectId: number;
  tone: 'professional' | 'casual' | 'technical' | 'persuasive';
  step: 'outline';
}

export async function handleOutlineJob(job: Job<OutlineJobData>) {
  const { projectId, tone } = job.data;
  
  logger.info(`📋 Starting outline generation for project ${projectId}`);
  
  try {
    await job.updateProgress(10);
    
    // TODO: Fetch research results from database
    // For now, we'll simulate having the research data
    logger.info('📊 Fetching research results...');
    
    // This would normally come from the database
    const mockSources = [
      {
        id: 1,
        projectId,
        url: 'https://example.com',
        title: 'Example Article',
        content: 'Sample content...',
        domain: 'example.com',
        authorityScore: 85,
        sourceType: 'article' as const
      }
    ];
    
    const mockQuestions = [
      {
        id: 1,
        projectId,
        question: 'What is the best approach?',
        platform: 'reddit' as const,
        votes: 15,
        answersCount: 8
      }
    ];
    
    // TODO: Get actual seed keyword from database
    const seedKeyword = 'sample keyword';
    
    await job.updateProgress(30);
    
    // Generate outline using AI service
    logger.info('🤖 Generating outline with AI...');
    const outlineResponse = await WorkerServiceProxy.generateOutline({
      keyword: seedKeyword,
      sources: mockSources,
      questions: mockQuestions,
      tone
    });
    const outline = outlineResponse.data;
    
    await job.updateProgress(80);
    
    // TODO: Save outline to database
    logger.info('💾 Saving outline...');
    
    await job.updateProgress(100);
    
    logger.info(`✅ Outline generated with ${outline.titleOptions.length} title options`);
    
    return {
      success: true,
      projectId,
      outline,
      requiresApproval: true,
      completedAt: new Date().toISOString()
    };
    
  } catch (error) {
    logger.error(`❌ Outline generation failed for project ${projectId}:`, error);
    throw error;
  }
}