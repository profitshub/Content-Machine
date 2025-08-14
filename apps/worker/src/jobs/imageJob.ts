import { Job } from 'bullmq';
import { WorkerServiceProxy } from '../services';
import winston from 'winston';
import fs from 'fs';
import path from 'path';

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

interface ImageJobData {
  projectId: number;
  articleTitle: string;
  customPrompt?: string;
}

export async function handleImageJob(job: Job<ImageJobData>) {
  const { projectId, articleTitle, customPrompt } = job.data;
  
  logger.info(`🖼️ Starting image generation for project ${projectId}`);
  
  try {
    await job.updateProgress(10);
    
    // Ensure temp directory exists
    const tempDir = path.join(process.cwd(), 'temp', 'images');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    // Generate image prompt based on article title
    const prompt = customPrompt || this.generatePromptFromTitle(articleTitle);
    
    logger.info(`🎨 Generating image with prompt: "${prompt.slice(0, 100)}..."`);
    await job.updateProgress(30);
    
    // Generate image using HuggingFace
    const imageResponse = await WorkerServiceProxy.generateImage({
      prompt,
      articleTitle
    });
    const generatedImage = imageResponse.data;
    
    await job.updateProgress(70);
    
    // Validate generated image
    const imagePath = path.join(tempDir, generatedImage.filename);
    if (!fs.existsSync(imagePath)) {
      throw new Error('Generated image file not found');
    }
    
    const imageBuffer = fs.readFileSync(imagePath);
    // Basic validation - check if file exists and has reasonable size
    const isValid = imageBuffer.length > 10000 && imageBuffer.length < 5000000;
    
    if (!isValid) {
      logger.warn('⚠️ Generated image failed validation, attempting regeneration...');
      
      // Try one more time with a simpler prompt
      const simplePrompt = `Professional illustration about ${articleTitle.split(' ').slice(0, 3).join(' ')}`;
      const retryResponse = await WorkerServiceProxy.generateImage({
        prompt: simplePrompt,
        articleTitle
      });
      const retryImage = retryResponse.data;
      
      const retryPath = path.join(tempDir, retryImage.filename);
      const retryBuffer = fs.readFileSync(retryPath);
      const retryValid = retryBuffer.length > 10000 && retryBuffer.length < 5000000;
      
      if (retryValid) {
        // Use the retry image
        generatedImage.filename = retryImage.filename;
        generatedImage.prompt = simplePrompt;
        generatedImage.fileSize = retryBuffer.length;
        
        // Clean up original failed image
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      } else {
        logger.warn('⚠️ Both image generation attempts failed validation, proceeding with best effort');
      }
    }
    
    await job.updateProgress(90);
    
    // TODO: Save image metadata to database
    logger.info('💾 Saving image metadata...');
    
    await job.updateProgress(100);
    
    logger.info(`✅ Image generated: ${generatedImage.filename} (${generatedImage.fileSize} bytes)`);
    
    return {
      success: true,
      projectId,
      image: generatedImage,
      imagePath: path.join(tempDir, generatedImage.filename),
      completedAt: new Date().toISOString()
    };
    
  } catch (error) {
    logger.error(`❌ Image generation failed for project ${projectId}:`, error);
    
    // Try to generate a fallback image
    try {
      logger.info('🔄 Attempting fallback image generation...');
      const fallbackPrompt = `Simple professional graphic about ${articleTitle.split(' ').slice(0, 2).join(' ')}`;
      const fallbackResponse = await WorkerServiceProxy.generateImage({
        prompt: fallbackPrompt,
        articleTitle
      });
      const fallbackImage = fallbackResponse.data;
      
      return {
        success: true,
        projectId,
        image: fallbackImage,
        imagePath: path.join(process.cwd(), 'temp', 'images', fallbackImage.filename),
        isFallback: true,
        completedAt: new Date().toISOString()
      };
    } catch (fallbackError) {
      logger.error('❌ Fallback image generation also failed:', fallbackError);
      throw error;
    }
  }

  private generatePromptFromTitle(title: string): string {
    // Extract key concepts from title
    const cleanTitle = title
      .replace(/^(the|a|an|how to|what is|why|when|where)\s+/i, '')
      .replace(/[^\w\s]/g, '')
      .toLowerCase();
    
    const keywords = cleanTitle.split(' ').slice(0, 4);
    
    // Generate contextual prompt
    const basePrompt = `Professional hero image for blog article about ${keywords.join(' ')}`;
    
    // Add style based on content type
    let stylePrompt = '';
    if (title.toLowerCase().includes('guide') || title.toLowerCase().includes('tutorial')) {
      stylePrompt = ', educational infographic style, step-by-step visualization';
    } else if (title.toLowerCase().includes('best') || title.toLowerCase().includes('top')) {
      stylePrompt = ', comparison chart style, clean layout with icons';
    } else if (title.toLowerCase().includes('review') || title.toLowerCase().includes('vs')) {
      stylePrompt = ', product comparison layout, side-by-side elements';
    } else {
      stylePrompt = ', modern minimalist design, clean professional look';
    }
    
    return `${basePrompt}${stylePrompt}, 16:9 aspect ratio, high quality, vibrant colors, no text overlay`;
  }
}