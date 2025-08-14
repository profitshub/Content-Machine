import axios from 'axios';
import * as cheerio from 'cheerio';
import { Readability } from 'node-readability';
import { Source } from '../types';
import { logger } from '../utils/logger';

interface SerpResult {
  position: number;
  title: string;
  url: string;
  snippet: string;
  domain: string;
}

export class SourceService {
  
  /**
   * Free SERP scraping using Google Search
   */
  async scrapeSerpGoogle(keyword: string, maxResults: number = 10): Promise<SerpResult[]> {
    try {
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(keyword)}&num=${maxResults}`;
      
      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'Connection': 'keep-alive'
        },
        timeout: 15000
      });

      const $ = cheerio.load(response.data);
      const results: SerpResult[] = [];

      // Parse Google search results
      $('div.g').each((index, element) => {
        if (index >= maxResults) return false;
        
        const $element = $(element);
        const titleElement = $element.find('h3');
        const linkElement = $element.find('a');
        const snippetElement = $element.find('.VwiC3b');
        
        const title = titleElement.text().trim();
        const url = linkElement.attr('href');
        const snippet = snippetElement.text().trim();
        
        if (title && url && url.startsWith('http')) {
          const domain = new URL(url).hostname.replace('www.', '');
          
          results.push({
            position: index + 1,
            title,
            url,
            snippet,
            domain
          });
        }
      });

      logger.info(`Scraped ${results.length} SERP results for keyword: ${keyword}`);
      return results;
      
    } catch (error) {
      logger.error(`Google SERP scraping error for "${keyword}":`, error);
      return [];
    }
  }

  /**
   * Use DataForSEO for professional SERP data (paid fallback)
   */
  async getSerpDataForSEO(keyword: string, maxResults: number = 10): Promise<SerpResult[]> {
    if (!process.env.DATAFORSEO_LOGIN || !process.env.DATAFORSEO_PASSWORD) {
      logger.warn('DataForSEO credentials not configured, using free scraping');
      return this.scrapeSerpGoogle(keyword, maxResults);
    }

    try {
      const auth = Buffer.from(`${process.env.DATAFORSEO_LOGIN}:${process.env.DATAFORSEO_PASSWORD}`).toString('base64');
      
      const response = await axios.post('https://api.dataforseo.com/v3/serp/google/organic/live/advanced', [{
        keyword,
        language_name: 'English',
        location_name: 'United States',
        device: 'desktop',
        os: 'windows',
        depth: maxResults
      }], {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        }
      });

      const items = response.data?.tasks?.[0]?.result?.[0]?.items || [];
      
      const results: SerpResult[] = items
        .filter((item: any) => item.type === 'organic')
        .map((item: any, index: number) => ({
          position: item.rank_absolute || index + 1,
          title: item.title || '',
          url: item.url || '',
          snippet: item.snippet || '',
          domain: item.domain || ''
        }));

      logger.info(`DataForSEO returned ${results.length} SERP results for: ${keyword}`);
      return results;
      
    } catch (error) {
      logger.error('DataForSEO SERP error:', error);
      // Fallback to free scraping
      return this.scrapeSerpGoogle(keyword, maxResults);
    }
  }

  /**
   * Extract clean article content from URL
   */
  async extractArticleContent(url: string): Promise<{
    title?: string;
    content?: string;
    author?: string;
    publishedDate?: Date;
    wordCount?: number;
    cleanHtml?: string;
  }> {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 20000,
        maxRedirects: 3
      });

      const html = response.data;
      
      // Use Readability to extract clean content
      const readabilityResult = await new Promise<any>((resolve, reject) => {
        Readability.parse(html, url, (err, article) => {
          if (err) reject(err);
          else resolve(article);
        });
      });

      const $ = cheerio.load(html);
      
      // Extract metadata
      const title = readabilityResult?.title || 
                   $('title').text().trim() || 
                   $('h1').first().text().trim();
      
      const content = readabilityResult?.content || '';
      const cleanContent = cheerio.load(content).text().trim();
      
      // Try to find author
      const author = $('meta[name="author"]').attr('content') ||
                    $('meta[property="article:author"]').attr('content') ||
                    $('.author').first().text().trim() ||
                    $('[rel="author"]').first().text().trim();

      // Try to find published date
      let publishedDate: Date | undefined;
      const dateSelectors = [
        'meta[property="article:published_time"]',
        'meta[name="publish_date"]',
        'meta[name="date"]',
        'time[datetime]',
        '.publish-date',
        '.date'
      ];

      for (const selector of dateSelectors) {
        const dateStr = $(selector).attr('content') || $(selector).attr('datetime') || $(selector).text();
        if (dateStr) {
          const parsed = new Date(dateStr);
          if (!isNaN(parsed.getTime())) {
            publishedDate = parsed;
            break;
          }
        }
      }

      const wordCount = cleanContent.split(/\s+/).filter(word => word.length > 0).length;

      logger.info(`Extracted article: ${title} (${wordCount} words) from ${url}`);

      return {
        title,
        content: cleanContent,
        author: author || undefined,
        publishedDate,
        wordCount,
        cleanHtml: readabilityResult?.content
      };
      
    } catch (error) {
      logger.error(`Article extraction failed for ${url}:`, error);
      return {};
    }
  }

  /**
   * Fetch news articles from free news APIs
   */
  async fetchNewsArticles(keyword: string): Promise<Source[]> {
    const sources: Source[] = [];

    try {
      // Try NewsAPI (free tier available)
      if (process.env.NEWSAPI_KEY) {
        const newsResponse = await axios.get('https://newsapi.org/v2/everything', {
          params: {
            q: keyword,
            language: 'en',
            sortBy: 'relevancy',
            pageSize: 10,
            apiKey: process.env.NEWSAPI_KEY
          }
        });

        const articles = newsResponse.data?.articles || [];
        for (const article of articles) {
          sources.push({
            id: 0,
            projectId: 0, // Will be set by caller
            url: article.url,
            title: article.title,
            content: article.description + '\n\n' + (article.content || ''),
            author: article.author,
            publishedDate: article.publishedAt ? new Date(article.publishedAt) : undefined,
            domain: new URL(article.url).hostname,
            sourceType: 'news'
          });
        }
      }

      // Alternative: scrape RSS feeds
      const rssFeeds = [
        'https://feeds.feedburner.com/TechCrunch',
        'https://www.wired.com/feed/',
        'https://feeds.arstechnica.com/arstechnica/index/'
      ];

      for (const feedUrl of rssFeeds.slice(0, 2)) { // Limit to avoid overload
        try {
          const feedResponse = await axios.get(feedUrl, { timeout: 10000 });
          const $ = cheerio.load(feedResponse.data, { xmlMode: true });
          
          $('item').slice(0, 5).each((_, item) => {
            const $item = $(item);
            const title = $item.find('title').text();
            const url = $item.find('link').text();
            const description = $item.find('description').text();
            
            if (title.toLowerCase().includes(keyword.toLowerCase()) ||
                description.toLowerCase().includes(keyword.toLowerCase())) {
              sources.push({
                id: 0,
                projectId: 0,
                url,
                title,
                content: description,
                publishedDate: new Date($item.find('pubDate').text()),
                domain: new URL(url).hostname,
                sourceType: 'news'
              });
            }
          });
        } catch (feedError) {
          logger.warn(`RSS feed error for ${feedUrl}:`, feedError);
        }
      }

      logger.info(`Fetched ${sources.length} news articles for "${keyword}"`);
      return sources;
      
    } catch (error) {
      logger.error(`News fetching error for "${keyword}":`, error);
      return sources;
    }
  }

  /**
   * Main method to collect all sources for a keyword
   */
  async collectSources(keyword: string, projectId: number): Promise<Source[]> {
    logger.info(`Starting source collection for "${keyword}"`);
    
    const sources: Source[] = [];
    
    try {
      // Get SERP results
      const serpResults = await this.getSerpDataForSEO(keyword, 10);
      
      // Extract content from top SERP results (with concurrency limit)
      const extractionPromises = serpResults.slice(0, 8).map(async (result, index) => {
        try {
          await new Promise(resolve => setTimeout(resolve, index * 2000)); // Stagger requests
          const extracted = await this.extractArticleContent(result.url);
          
          return {
            id: 0,
            projectId,
            url: result.url,
            title: extracted.title || result.title,
            content: extracted.content || result.snippet,
            author: extracted.author,
            publishedDate: extracted.publishedDate,
            domain: result.domain,
            authorityScore: 0, // Will be calculated later
            serpPosition: result.position,
            wordCount: extracted.wordCount || 0,
            sourceType: 'article' as const
          };
        } catch (error) {
          logger.warn(`Failed to extract from ${result.url}:`, error);
          return null;
        }
      });

      const extractedSources = (await Promise.all(extractionPromises))
        .filter((source): source is Source => source !== null);
      
      sources.push(...extractedSources);
      
      // Add news articles
      const newsArticles = await this.fetchNewsArticles(keyword);
      newsArticles.forEach(article => {
        article.projectId = projectId;
      });
      sources.push(...newsArticles);
      
      logger.info(`Collected ${sources.length} total sources for "${keyword}"`);
      return sources;
      
    } catch (error) {
      logger.error(`Source collection error for "${keyword}":`, error);
      return sources;
    }
  }
}

export const sourceService = new SourceService();