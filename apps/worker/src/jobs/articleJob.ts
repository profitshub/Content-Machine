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

interface ArticleJobData {
  projectId: number;
  outlineId: number;
  tone: 'professional' | 'casual' | 'technical' | 'persuasive';
  targetWordCount: number;
  selectedTitle: string;
}

export async function handleArticleJob(job: Job<ArticleJobData>) {
  const { projectId, outlineId, tone, targetWordCount, selectedTitle } = job.data;
  
  logger.info(`📝 Starting article generation for project ${projectId}`);
  
  try {
    await job.updateProgress(10);
    
    // TODO: Fetch outline and sources from database
    logger.info('📋 Fetching approved outline and sources...');
    
    // Mock data - would come from database
    const mockOutline = {
      id: outlineId,
      projectId,
      titleOptions: [selectedTitle],
      keyTakeaways: ['Key takeaway 1', 'Key takeaway 2'],
      structure: [
        { level: 1, heading: selectedTitle },
        { level: 2, heading: 'Introduction' },
        { level: 2, heading: 'Main Content' },
        { level: 2, heading: 'Conclusion' }
      ],
      sourcesUsed: [],
      approved: true
    };
    
    const mockSources = [
      {
        id: 1,
        projectId,
        url: 'https://example.com',
        title: 'Example Source',
        content: 'Detailed source content for reference...',
        domain: 'example.com',
        authorityScore: 85,
        sourceType: 'article' as const
      }
    ];
    
    // TODO: Get seed keyword from database
    const seedKeyword = 'example keyword';
    
    await job.updateProgress(30);
    
    // Generate article using AI service
    logger.info('🤖 Generating article content...');
    const articleResponse = await WorkerServiceProxy.generateArticle({
      outline: mockOutline,
      sources: mockSources,
      keyword: seedKeyword,
      tone,
      selectedTitle,
      targetWordCount
    });
    const article = articleResponse.data;
    
    await job.updateProgress(80);
    
    // TODO: Save article to database
    logger.info('💾 Saving article...');
    
    // Validate article meets requirements
    if (article.wordCount < targetWordCount * 0.8) {
      logger.warn(`⚠️ Article word count (${article.wordCount}) is below target (${targetWordCount})`);
    }
    
    await job.updateProgress(100);
    
    logger.info(`✅ Article generated: ${article.wordCount} words, ${article.faqs.length} FAQs`);
    
    return {
      success: true,
      projectId,
      article,
      wordCount: article.wordCount,
      completedAt: new Date().toISOString()
    };
    
  } catch (error) {
    logger.error(`❌ Article generation failed for project ${projectId}:`, error);
    throw error;
  }
}