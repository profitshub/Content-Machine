import axios, { AxiosInstance } from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import { Article, GeneratedImage, FAQ } from '../types';
import { logger } from '../utils/logger';

interface WordPressPost {
  id: number;
  title: { rendered: string };
  content: { rendered: string };
  link: string;
  status: string;
  featured_media: number;
  meta: any;
}

interface WordPressMedia {
  id: number;
  source_url: string;
  alt_text: string;
  media_details: {
    width: number;
    height: number;
  };
}

export class WordPressService {
  private client: AxiosInstance;
  private baseUrl: string;
  private username: string;
  private appPassword: string;

  constructor() {
    this.baseUrl = process.env.WP_URL || '';
    this.username = process.env.WP_USERNAME || '';
    this.appPassword = process.env.WP_APP_PASSWORD || '';

    if (!this.baseUrl || !this.username || !this.appPassword) {
      throw new Error('WordPress credentials not configured. Set WP_URL, WP_USERNAME, and WP_APP_PASSWORD');
    }

    this.client = axios.create({
      baseURL: `${this.baseUrl}/wp-json/wp/v2`,
      auth: {
        username: this.username,
        password: this.appPassword
      },
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Upload image to WordPress media library
   */
  async uploadImage(image: GeneratedImage, imagePath: string): Promise<WordPressMedia> {
    logger.info(`Uploading image: ${image.filename}`);

    try {
      // Check if file exists
      if (!fs.existsSync(imagePath)) {
        throw new Error(`Image file not found: ${imagePath}`);
      }

      const formData = new FormData();
      formData.append('file', fs.createReadStream(imagePath));
      formData.append('alt_text', image.altText);
      formData.append('caption', `Generated image for article`);

      const response = await axios.post(`${this.baseUrl}/wp-json/wp/v2/media`, formData, {
        auth: {
          username: this.username,
          password: this.appPassword
        },
        headers: {
          ...formData.getHeaders(),
          'Content-Disposition': `attachment; filename="${image.filename}"`
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      });

      const media: WordPressMedia = response.data;
      logger.info(`Image uploaded successfully: ID ${media.id}, URL: ${media.source_url}`);
      
      return media;

    } catch (error) {
      logger.error('Image upload error:', error);
      throw new Error('Failed to upload image to WordPress');
    }
  }

  /**
   * Create WordPress post
   */
  async createPost(
    article: Article,
    featuredMediaId?: number,
    status: 'draft' | 'publish' = 'draft'
  ): Promise<WordPressPost> {
    logger.info(`Creating WordPress post: "${article.title}"`);

    try {
      const postData = {
        title: article.title,
        content: this.prepareContent(article),
        excerpt: article.metaDescription,
        status: status,
        slug: article.slug,
        featured_media: featuredMediaId || 0,
        meta: {
          // Custom meta fields (will vary based on your WordPress setup)
          _yoast_wpseo_title: article.metaTitle,
          _yoast_wpseo_metadesc: article.metaDescription,
          _yoast_wpseo_focuskw: this.extractFocusKeyword(article.title),
          _yoast_wpseo_canonical: '',
          // RankMath meta fields (alternative to Yoast)
          rank_math_title: article.metaTitle,
          rank_math_description: article.metaDescription,
          rank_math_focus_keyword: this.extractFocusKeyword(article.title)
        }
      };

      const response = await this.client.post('/posts', postData);
      const post: WordPressPost = response.data;

      logger.info(`WordPress post created successfully: ID ${post.id}, Status: ${post.status}`);
      
      // Set SEO metadata using plugin-specific endpoints
      await this.setSEOMetadata(post.id, article);
      
      return post;

    } catch (error) {
      logger.error('WordPress post creation error:', error);
      throw new Error('Failed to create WordPress post');
    }
  }

  /**
   * Set SEO metadata using Yoast or RankMath APIs
   */
  private async setSEOMetadata(postId: number, article: Article): Promise<void> {
    try {
      // Try Yoast SEO API first
      await this.setYoastSEO(postId, article);
    } catch (yoastError) {
      logger.warn('Yoast SEO API not available, trying RankMath...');
      try {
        await this.setRankMathSEO(postId, article);
      } catch (rankMathError) {
        logger.warn('RankMath API not available, using WordPress meta fields...');
        await this.setWordPressMeta(postId, article);
      }
    }
  }

  /**
   * Set Yoast SEO metadata
   */
  private async setYoastSEO(postId: number, article: Article): Promise<void> {
    try {
      const yoastData = {
        yoast_head_json: {
          title: article.metaTitle,
          description: article.metaDescription,
          canonical: `${this.baseUrl}/${article.slug}`,
          og_title: article.title,
          og_description: article.metaDescription,
          twitter_title: article.title,
          twitter_description: article.metaDescription
        }
      };

      await axios.put(`${this.baseUrl}/wp-json/yoast/v1/posts/${postId}`, yoastData, {
        auth: {
          username: this.username,
          password: this.appPassword
        }
      });

      logger.info(`Yoast SEO metadata set for post ${postId}`);
    } catch (error) {
      throw new Error('Yoast SEO API error');
    }
  }

  /**
   * Set RankMath SEO metadata
   */
  private async setRankMathSEO(postId: number, article: Article): Promise<void> {
    try {
      const rankMathData = {
        meta: {
          rank_math_title: article.metaTitle,
          rank_math_description: article.metaDescription,
          rank_math_canonical_url: `${this.baseUrl}/${article.slug}`,
          rank_math_focus_keyword: this.extractFocusKeyword(article.title),
          rank_math_seo_score: 75 // Default good score
        }
      };

      await this.client.put(`/posts/${postId}`, rankMathData);
      logger.info(`RankMath SEO metadata set for post ${postId}`);
    } catch (error) {
      throw new Error('RankMath SEO API error');
    }
  }

  /**
   * Set WordPress meta fields directly
   */
  private async setWordPressMeta(postId: number, article: Article): Promise<void> {
    const metaFields = [
      { key: '_yoast_wpseo_title', value: article.metaTitle },
      { key: '_yoast_wpseo_metadesc', value: article.metaDescription },
      { key: '_yoast_wpseo_focuskw', value: this.extractFocusKeyword(article.title) },
      { key: 'rank_math_title', value: article.metaTitle },
      { key: 'rank_math_description', value: article.metaDescription }
    ];

    for (const meta of metaFields) {
      try {
        await axios.post(`${this.baseUrl}/wp-json/wp/v2/posts/${postId}/meta`, {
          meta_key: meta.key,
          meta_value: meta.value
        }, {
          auth: {
            username: this.username,
            password: this.appPassword
          }
        });
      } catch (metaError) {
        logger.warn(`Failed to set meta field ${meta.key}:`, metaError);
      }
    }

    logger.info(`WordPress meta fields set for post ${postId}`);
  }

  /**
   * Prepare article content with proper HTML structure and schema
   */
  private prepareContent(article: Article): string {
    let content = '';

    // Add structured data for FAQ (JSON-LD schema)
    if (article.faqs && article.faqs.length > 0) {
      const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": article.faqs.map((faq: FAQ) => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer
          }
        }))
      };

      content += `<script type="application/ld+json">${JSON.stringify(faqSchema)}</script>\n\n`;
    }

    // Add main article content
    content += article.htmlContent;

    // Add FAQ section if not already in content
    if (article.faqs && article.faqs.length > 0 && !article.htmlContent.toLowerCase().includes('faq')) {
      content += '\n\n<h2>Frequently Asked Questions</h2>\n';
      
      article.faqs.forEach((faq: FAQ) => {
        content += `<h3>${faq.question}</h3>\n`;
        content += `<p>${faq.answer}</p>\n\n`;
      });
    }

    // Add references section
    if (article.references && article.references.length > 0) {
      content += '\n\n<h2>References</h2>\n<ol>\n';
      article.references.forEach(ref => {
        content += `<li><a href="${ref.url}" target="_blank" rel="noopener">${ref.title}</a></li>\n`;
      });
      content += '</ol>\n';
    }

    return content;
  }

  /**
   * Extract focus keyword from title
   */
  private extractFocusKeyword(title: string): string {
    // Remove common words and extract main keywords
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    const words = title.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(' ')
      .filter(word => word.length > 2 && !stopWords.includes(word));
    
    return words.slice(0, 3).join(' ');
  }

  /**
   * Update post status (draft to published)
   */
  async publishPost(postId: number): Promise<WordPressPost> {
    logger.info(`Publishing WordPress post: ${postId}`);

    try {
      const response = await this.client.put(`/posts/${postId}`, {
        status: 'publish'
      });

      const post: WordPressPost = response.data;
      logger.info(`Post published successfully: ${post.link}`);
      
      return post;

    } catch (error) {
      logger.error('Post publishing error:', error);
      throw new Error('Failed to publish WordPress post');
    }
  }

  /**
   * Delete post (if needed)
   */
  async deletePost(postId: number): Promise<void> {
    logger.info(`Deleting WordPress post: ${postId}`);

    try {
      await this.client.delete(`/posts/${postId}?force=true`);
      logger.info(`Post deleted successfully: ${postId}`);
    } catch (error) {
      logger.error('Post deletion error:', error);
      throw new Error('Failed to delete WordPress post');
    }
  }

  /**
   * Get post by ID
   */
  async getPost(postId: number): Promise<WordPressPost> {
    try {
      const response = await this.client.get(`/posts/${postId}`);
      return response.data;
    } catch (error) {
      logger.error(`Failed to get post ${postId}:`, error);
      throw new Error('Failed to retrieve WordPress post');
    }
  }

  /**
   * Complete workflow: upload image and create post
   */
  async publishArticleWithImage(
    article: Article,
    image: GeneratedImage,
    imagePath: string,
    status: 'draft' | 'publish' = 'draft'
  ): Promise<{ post: WordPressPost; media: WordPressMedia }> {
    logger.info(`Publishing complete article workflow: "${article.title}"`);

    try {
      // Step 1: Upload featured image
      const media = await this.uploadImage(image, imagePath);
      
      // Step 2: Create post with featured image
      const post = await this.createPost(article, media.id, status);
      
      // Step 3: Validate post was created successfully
      const createdPost = await this.getPost(post.id);
      
      logger.info(`Article published successfully: ${createdPost.link}`);
      
      return { post: createdPost, media };

    } catch (error) {
      logger.error('Complete article publishing error:', error);
      throw new Error('Failed to publish article with image');
    }
  }

  /**
   * Test WordPress connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.get('/');
      logger.info('WordPress connection test successful');
      return true;
    } catch (error) {
      logger.error('WordPress connection test failed:', error);
      return false;
    }
  }

  /**
   * Get WordPress site info
   */
  async getSiteInfo(): Promise<any> {
    try {
      const response = await axios.get(`${this.baseUrl}/wp-json/wp/v2/`);
      return {
        name: response.data.name,
        url: response.data.url,
        description: response.data.description,
        gmt_offset: response.data.gmt_offset,
        timezone_string: response.data.timezone_string
      };
    } catch (error) {
      logger.error('Failed to get site info:', error);
      throw new Error('Failed to retrieve WordPress site information');
    }
  }
}

export const wordpressService = new WordPressService();