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

interface ResearchJobData {
  projectId: number;
  seedKeyword: string;
  step: 'research';
}

export async function handleResearchJob(job: Job<ResearchJobData>) {
  const { projectId, seedKeyword } = job.data;
  
  logger.info(`🔍 Starting research job for "${seedKeyword}" (Project: ${projectId})`);
  
  try {
    // Update progress
    await job.updateProgress(10);
    
    // Step 1: Keyword expansion
    logger.info('📝 Expanding keywords...');
    const keywordResponse = await WorkerServiceProxy.expandKeywords(seedKeyword, projectId);
    const keywords = keywordResponse.data || [];
    await job.updateProgress(30);
    
    // Get top keywords for source collection
    const topKeywords = [seedKeyword, ...keywords.slice(0, 4).map((k: any) => k.keyword)];
    
    // Step 2: Source collection (parallel for multiple keywords)
    logger.info('📚 Collecting sources...');
    const allSources = [];
    
    for (let i = 0; i < Math.min(topKeywords.length, 3); i++) { // Limit to 3 for initial testing
      const keyword = topKeywords[i];
      logger.info(`🔍 Collecting sources for: ${keyword}`);
      
      try {
        const sourceResponse = await WorkerServiceProxy.collectSources(keyword, projectId);
        const sources = sourceResponse.data || [];
        allSources.push(...sources);
      } catch (error) {
        logger.warn(`Failed to collect sources for ${keyword}:`, error);
      }
      
      await job.updateProgress(30 + (i + 1) * 15);
      
      // Rate limiting between keyword searches
      if (i < topKeywords.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    
    // Step 3: Q&A collection
    logger.info('❓ Collecting questions...');
    const questionResponse = await WorkerServiceProxy.collectQuestions(seedKeyword, projectId);
    const questions = questionResponse.data || [];
    await job.updateProgress(70);
    
    // Step 4: Mock authority scoring for now (API endpoint needed)
    logger.info('⭐ Basic source ranking...');
    const rankedSources = allSources.sort(() => 0.5 - Math.random()).slice(0, 10); // Simple random sort for now
    await job.updateProgress(85);
    
    // Step 5: Save to database (TODO: implement database operations)
    logger.info('💾 Saving research results...');
    
    // For now, we'll return the results
    const results = {
      keywords: keywords.length,
      sources: rankedSources.length,
      questions: questions.length,
      topSources: rankedSources.slice(0, 10),
      topQuestions: questions.slice(0, 15),
      analysis: { commonThemes: [], painPoints: [], questionTypes: {} } // Mock analysis for now
    };
    
    await job.updateProgress(100);
    
    logger.info(`✅ Research completed: ${keywords.length} keywords, ${rankedSources.length} sources, ${questions.length} questions`);
    
    return {
      success: true,
      projectId,
      seedKeyword,
      results,
      completedAt: new Date().toISOString()
    };
    
  } catch (error) {
    logger.error(`❌ Research job failed for "${seedKeyword}":`, error);
    throw error;
  }
}