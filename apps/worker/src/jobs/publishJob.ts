import { Job } from 'bullmq';
import { WorkerServiceProxy } from '../services';
import winston from 'winston';
import fs from 'fs';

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

interface PublishJobData {
  projectId: number;
  articleId: number;
  imageId: number;
  publishStatus: 'draft' | 'publish';
}

export async function handlePublishJob(job: Job<PublishJobData>) {
  const { projectId, articleId, imageId, publishStatus } = job.data;
  
  logger.info(`📤 Starting WordPress publish for project ${projectId}`);
  
  try {
    await job.updateProgress(10);
    
    // TODO: Fetch article and image from database
    logger.info('📊 Fetching article and image data...');
    
    // Mock data - would come from database
    const mockArticle = {
      id: articleId,
      projectId,
      outlineId: 1,
      title: 'Sample Article Title',
      metaTitle: 'SEO Optimized Title',
      metaDescription: 'This is a sample meta description for SEO purposes.',
      slug: 'sample-article-title',
      content: 'This is the article content...',
      htmlContent: '<h1>Sample Article</h1><p>This is the article content...</p>',
      wordCount: 1200,
      faqs: [
        { question: 'What is this about?', answer: 'This is a sample article.' }
      ],
      references: [
        { title: 'Source 1', url: 'https://example.com' }
      ]
    };
    
    const mockImage = {
      id: imageId,
      articleId,
      filename: 'sample-image.jpg',
      altText: 'Sample image for article',
      prompt: 'Professional image prompt',
      width: 1280,
      height: 720,
      fileSize: 150000
    };
    
    // Get image file path
    const imagePath = `./temp/images/${mockImage.filename}`;
    
    await job.updateProgress(25);
    
    // Publish to WordPress via API
    logger.info('📤 Publishing to WordPress...');
    
    const publishData = {
      article: mockArticle,
      image: mockImage,
      imagePath: fs.existsSync(imagePath) ? imagePath : null,
      publishStatus
    };
    
    const publishResult = await WorkerServiceProxy.publishToWordPress(publishData);
    
    await job.updateProgress(80);
    
    // Mock site info
    const siteInfo = { 
      url: process.env.WP_URL || 'https://example.com',
      name: 'Content Machine Site' 
    };
    
    // TODO: Update database with publication info
    logger.info('💾 Saving publication record...');
    
    const publicationRecord = {
      articleId,
      wpPostId: publishResult.data?.postId || 0,
      wpUrl: publishResult.data?.wordpressUrl || '',
      status: publishStatus,
      featuredImageId: publishResult.data?.imageId || null,
      publishedAt: publishStatus === 'publish' ? new Date() : null,
      siteUrl: siteInfo.url,
      siteName: siteInfo.name
    };
    
    await job.updateProgress(100);
    
    logger.info(`✅ Successfully published to WordPress: ${publishResult.data?.wordpressUrl}`);
    
    return {
      success: true,
      projectId,
      publication: publicationRecord,
      wordpressUrl: publishResult.data?.wordpressUrl,
      postId: publishResult.data?.postId,
      imageUrl: publishResult.data?.imageUrl,
      completedAt: new Date().toISOString()
    };
    
  } catch (error) {
    logger.error(`❌ WordPress publish failed for project ${projectId}:`, error);
    
    // Attempt to create a draft if publish failed
    if (publishStatus === 'publish') {
      try {
        logger.info('🔄 Attempting to create draft instead...');
        
        // TODO: Implement fallback to draft creation
        logger.warn('⚠️ Fallback to draft not implemented yet');
        
      } catch (fallbackError) {
        logger.error('❌ Fallback draft creation also failed:', fallbackError);
      }
    }
    
    throw error;
  }
}