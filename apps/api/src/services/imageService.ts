import axios from 'axios';
import sharp from 'sharp';
import { GeneratedImage } from '../types';
import { logger } from '../utils/logger';

interface HuggingFaceImageResponse {
  data: Buffer;
  contentType: string;
}

export class ImageService {
  private readonly HF_API_URL = 'https://api-inference.huggingface.co/models';
  private readonly DEFAULT_MODEL = 'stabilityai/stable-diffusion-2-1';
  
  // Alternative models that support different aspect ratios
  private readonly MODELS = {
    'stable-diffusion': 'stabilityai/stable-diffusion-2-1',
    'flux-dev': 'black-forest-labs/FLUX.1-dev',
    'kandinsky': 'kandinsky-community/kandinsky-2-2-decoder',
    'dall-e-mini': 'dalle-mini/dalle-mini'
  };

  /**
   * Generate image using Hugging Face Inference API
   */
  async generateImage(
    prompt: string,
    articleTitle: string,
    model: string = this.DEFAULT_MODEL
  ): Promise<GeneratedImage> {
    logger.info(`Generating image for: "${articleTitle}" using model: ${model}`);

    try {
      // Enhance the prompt for better results
      const enhancedPrompt = this.enhancePrompt(prompt, articleTitle);
      
      // Generate image using HF API
      const imageBuffer = await this.callHuggingFaceAPI(enhancedPrompt, model);
      
      // Process image to 16:9 aspect ratio (1280x720)
      const processedImage = await this.processImageTo16x9(imageBuffer);
      
      // Generate alt text and metadata
      const altText = this.generateAltText(articleTitle, prompt);
      const filename = this.generateFilename(articleTitle);
      
      const generatedImage: GeneratedImage = {
        id: 0,
        articleId: 0, // Will be set by caller
        filename,
        altText,
        prompt: enhancedPrompt,
        width: 1280,
        height: 720,
        fileSize: processedImage.length
      };

      // Save image to temporary location (in production, save to cloud storage)
      const tempPath = `./temp/images/${filename}`;
      require('fs').writeFileSync(tempPath, processedImage);
      
      logger.info(`Generated image: ${filename} (${processedImage.length} bytes)`);
      return generatedImage;

    } catch (error) {
      logger.error('Image generation error:', error);
      throw new Error('Failed to generate image');
    }
  }

  /**
   * Call Hugging Face Inference API
   */
  private async callHuggingFaceAPI(prompt: string, model: string): Promise<Buffer> {
    if (!process.env.HUGGINGFACE_API_KEY) {
      throw new Error('Hugging Face API key not configured');
    }

    const apiUrl = `${this.HF_API_URL}/${model}`;
    
    try {
      const response = await axios.post(apiUrl, {
        inputs: prompt,
        parameters: {
          negative_prompt: 'blurry, low quality, watermark, text, logo, signature, username, duplicate, cropped, out of frame, ugly, deformed, mutation, extra limbs',
          num_inference_steps: 50,
          guidance_scale: 7.5,
          width: 1024, // Start with square for better compatibility
          height: 1024
        },
        options: {
          wait_for_model: true
        }
      }, {
        headers: {
          'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json'
        },
        responseType: 'arraybuffer',
        timeout: 120000 // 2 minutes timeout
      });

      return Buffer.from(response.data);

    } catch (error) {
      logger.error(`HuggingFace API error for model ${model}:`, error);
      
      // Try fallback model if primary fails
      if (model !== this.DEFAULT_MODEL) {
        logger.info('Trying fallback model...');
        return this.callHuggingFaceAPI(prompt, this.DEFAULT_MODEL);
      }
      
      throw error;
    }
  }

  /**
   * Process image to 16:9 aspect ratio (1280x720)
   */
  private async processImageTo16x9(imageBuffer: Buffer): Promise<Buffer> {
    try {
      const image = sharp(imageBuffer);
      const metadata = await image.metadata();
      
      logger.info(`Original image: ${metadata.width}x${metadata.height}`);

      // Target dimensions
      const targetWidth = 1280;
      const targetHeight = 720;
      const targetRatio = targetWidth / targetHeight;
      
      if (!metadata.width || !metadata.height) {
        throw new Error('Invalid image metadata');
      }

      const currentRatio = metadata.width / metadata.height;

      let processedImage;

      if (Math.abs(currentRatio - targetRatio) < 0.1) {
        // Already close to 16:9, just resize
        processedImage = image.resize(targetWidth, targetHeight, {
          fit: 'fill',
          kernel: 'lanczos3'
        });
      } else if (currentRatio > targetRatio) {
        // Image is wider, crop width and resize
        const cropWidth = Math.floor(metadata.height * targetRatio);
        const cropX = Math.floor((metadata.width - cropWidth) / 2);
        
        processedImage = image
          .extract({ 
            left: cropX, 
            top: 0, 
            width: cropWidth, 
            height: metadata.height 
          })
          .resize(targetWidth, targetHeight, {
            fit: 'fill',
            kernel: 'lanczos3'
          });
      } else {
        // Image is taller, crop height and resize
        const cropHeight = Math.floor(metadata.width / targetRatio);
        const cropY = Math.floor((metadata.height - cropHeight) / 2);
        
        processedImage = image
          .extract({ 
            left: 0, 
            top: cropY, 
            width: metadata.width, 
            height: cropHeight 
          })
          .resize(targetWidth, targetHeight, {
            fit: 'fill',
            kernel: 'lanczos3'
          });
      }

      // Apply post-processing for web optimization
      const finalImage = await processedImage
        .jpeg({ 
          quality: 85,
          progressive: true,
          mozjpeg: true 
        })
        .toBuffer();

      logger.info(`Processed image to ${targetWidth}x${targetHeight} (${finalImage.length} bytes)`);
      return finalImage;

    } catch (error) {
      logger.error('Image processing error:', error);
      
      // Fallback: simple resize without cropping
      return sharp(imageBuffer)
        .resize(1280, 720, { fit: 'fill' })
        .jpeg({ quality: 80 })
        .toBuffer();
    }
  }

  /**
   * Enhance prompt for better image generation
   */
  private enhancePrompt(originalPrompt: string, articleTitle: string): string {
    // Extract main subject from article title
    const subject = articleTitle
      .replace(/^(the|a|an|how to|what is|why|when|where)\s+/i, '')
      .replace(/[^\w\s]/g, '')
      .split(' ')
      .slice(0, 3)
      .join(' ');

    // Build enhanced prompt with style and quality modifiers
    const styleModifiers = [
      'professional',
      'clean design',
      'modern',
      'high quality',
      '16:9 aspect ratio',
      'digital art style',
      'vibrant colors',
      'well-lit',
      'sharp focus',
      'detailed'
    ];

    const negativePrompts = [
      'blurry',
      'low quality',
      'watermark',
      'text overlay',
      'logo',
      'signature',
      'duplicate',
      'cropped edges',
      'distorted',
      'ugly'
    ];

    let enhancedPrompt = originalPrompt;
    
    // Add subject if not already in prompt
    if (!enhancedPrompt.toLowerCase().includes(subject.toLowerCase())) {
      enhancedPrompt = `${subject}, ${enhancedPrompt}`;
    }

    // Add style modifiers
    enhancedPrompt += `, ${styleModifiers.join(', ')}`;
    
    // Add negative prompt instruction (some models support this)
    enhancedPrompt += `. Avoid: ${negativePrompts.join(', ')}`;

    logger.debug(`Enhanced prompt: ${enhancedPrompt}`);
    return enhancedPrompt;
  }

  /**
   * Generate appropriate alt text for the image
   */
  private generateAltText(articleTitle: string, prompt: string): string {
    // Create descriptive alt text based on article title and prompt
    const subject = articleTitle
      .replace(/^(the|a|an|how to|what is|why|when|where)\s+/i, '')
      .toLowerCase();

    const altText = `Professional illustration showing ${subject}. ${prompt.slice(0, 100)}`;
    
    return altText.slice(0, 150); // Keep alt text concise
  }

  /**
   * Generate filename for the image
   */
  private generateFilename(articleTitle: string): string {
    const slug = articleTitle
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 30);
    
    const timestamp = Date.now();
    return `${slug}-${timestamp}.jpg`;
  }

  /**
   * Generate multiple image variations
   */
  async generateImageVariations(
    prompt: string, 
    articleTitle: string, 
    count: number = 3
  ): Promise<GeneratedImage[]> {
    logger.info(`Generating ${count} image variations for: "${articleTitle}"`);

    const variations = [];
    const prompts = this.createPromptVariations(prompt, count);

    for (let i = 0; i < count; i++) {
      try {
        const model = Object.values(this.MODELS)[i % Object.values(this.MODELS).length];
        const variation = await this.generateImage(prompts[i], `${articleTitle} (v${i + 1})`, model);
        variations.push(variation);
        
        // Add delay between requests to respect rate limits
        if (i < count - 1) {
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      } catch (error) {
        logger.warn(`Failed to generate variation ${i + 1}:`, error);
      }
    }

    logger.info(`Successfully generated ${variations.length}/${count} image variations`);
    return variations;
  }

  /**
   * Create different prompt variations for variety
   */
  private createPromptVariations(basePrompt: string, count: number): string[] {
    const styleVariations = [
      'modern minimalist design',
      'detailed illustration style',
      'professional photography style',
      'abstract conceptual art',
      'infographic style visualization'
    ];

    const variations = [];
    for (let i = 0; i < count; i++) {
      const style = styleVariations[i % styleVariations.length];
      variations.push(`${basePrompt}, ${style}`);
    }

    return variations;
  }

  /**
   * Validate generated image meets requirements
   */
  async validateImage(imageBuffer: Buffer): Promise<boolean> {
    try {
      const metadata = await sharp(imageBuffer).metadata();
      
      // Check if image meets minimum requirements
      const validWidth = metadata.width && metadata.width >= 800;
      const validHeight = metadata.height && metadata.height >= 450;
      const validFormat = ['jpeg', 'jpg', 'png', 'webp'].includes(metadata.format || '');
      const validSize = imageBuffer.length > 10000 && imageBuffer.length < 5000000; // 10KB - 5MB
      
      return !!(validWidth && validHeight && validFormat && validSize);
      
    } catch (error) {
      logger.error('Image validation error:', error);
      return false;
    }
  }
}

export const imageService = new ImageService();