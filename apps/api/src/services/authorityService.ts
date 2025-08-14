import axios from 'axios';
import { Source } from '../types';
import { logger } from '../utils/logger';

interface AuthorityMetrics {
  domainAuthority: number;
  backlinks: number;
  socialSignals: number;
  contentQuality: number;
  freshness: number;
  expertiseSignals: number;
  totalScore: number;
}

interface DomainMetrics {
  domain: string;
  authority: number;
  backlinks: number;
  traffic: number;
  trustRank: number;
}

export class AuthorityService {

  // Weights for authority scoring (total = 100)
  private readonly WEIGHTS = {
    domainAuthority: 20,    // Domain reputation and backlinks
    serpPosition: 18,       // Search engine ranking position
    freshness: 12,          // Content recency
    authorCredibility: 10,  // Author expertise indicators
    contentDepth: 10,       // Word count and structure quality
    citations: 8,           // Outbound links and references
    socialSignals: 7,       // Social media engagement
    structuredData: 5,      // Schema markup and SEO signals
    semanticRelevance: 10   // Topic coverage and relevance
  };

  /**
   * Get domain authority using free approximation methods
   */
  async getDomainAuthorityFree(domain: string): Promise<number> {
    try {
      // Method 1: Check if domain appears in top results for its own name
      const response = await axios.get(`https://www.google.com/search?q=${encodeURIComponent(domain)}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });

      let authorityScore = 30; // Base score

      // Boost for well-known domains
      const highAuthorityDomains = [
        'wikipedia.org', 'github.com', 'stackoverflow.com', 'medium.com',
        'reddit.com', 'quora.com', 'youtube.com', 'linkedin.com',
        'techcrunch.com', 'wired.com', 'arstechnica.com', 'theverge.com',
        'forbes.com', 'businessinsider.com', 'cnbc.com', 'bloomberg.com'
      ];

      const mediumAuthorityDomains = [
        'dev.to', 'hashnode.com', 'substack.com', 'notion.so',
        'atlassian.com', 'zapier.com', 'hubspot.com', 'salesforce.com'
      ];

      if (highAuthorityDomains.some(d => domain.includes(d))) {
        authorityScore = 90;
      } else if (mediumAuthorityDomains.some(d => domain.includes(d))) {
        authorityScore = 70;
      } else if (domain.endsWith('.edu')) {
        authorityScore = 85;
      } else if (domain.endsWith('.gov')) {
        authorityScore = 95;
      } else if (domain.endsWith('.org')) {
        authorityScore = 60;
      }

      // Check for SSL and modern web practices
      try {
        const sslCheck = await axios.get(`https://${domain}`, { 
          timeout: 5000, 
          maxRedirects: 1 
        });
        if (sslCheck.status === 200) {
          authorityScore += 5;
        }
      } catch (sslError) {
        authorityScore -= 10; // Penalty for SSL issues
      }

      return Math.min(authorityScore, 100);
      
    } catch (error) {
      logger.warn(`Free domain authority check failed for ${domain}:`, error);
      return 40; // Default medium authority
    }
  }

  /**
   * Use premium APIs for domain authority (Moz, Ahrefs fallback)
   */
  async getDomainAuthorityPremium(domain: string): Promise<number> {
    // Try Moz API if available
    if (process.env.MOZ_ACCESS_ID && process.env.MOZ_SECRET_KEY) {
      try {
        const expires = Math.floor(Date.now() / 1000) + 300;
        const stringToSign = `${process.env.MOZ_ACCESS_ID}\n${expires}`;
        const signature = require('crypto')
          .createHmac('sha1', process.env.MOZ_SECRET_KEY)
          .update(stringToSign)
          .digest('base64');

        const response = await axios.get(`https://lsapi.seomoz.com/v2/url_metrics`, {
          params: {
            targets: [domain]
          },
          headers: {
            'Authorization': `Basic ${Buffer.from(`${process.env.MOZ_ACCESS_ID}:${signature}`).toString('base64')}`
          }
        });

        const metrics = response.data?.results?.[0];
        if (metrics) {
          return Math.min(metrics.domain_authority || 40, 100);
        }
      } catch (mozError) {
        logger.warn('Moz API error:', mozError);
      }
    }

    // Fallback to free method
    return this.getDomainAuthorityFree(domain);
  }

  /**
   * Calculate content freshness score
   */
  calculateFreshnessScore(publishedDate?: Date): number {
    if (!publishedDate) return 50; // Neutral score for unknown dates
    
    const now = new Date();
    const ageInDays = Math.floor((now.getTime() - publishedDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (ageInDays <= 30) return 100;      // Very fresh
    if (ageInDays <= 90) return 90;       // Fresh
    if (ageInDays <= 180) return 80;      // Recent
    if (ageInDays <= 365) return 60;      // Within a year
    if (ageInDays <= 730) return 40;      // Within two years
    return 20; // Older content
  }

  /**
   * Analyze author credibility signals
   */
  analyzeAuthorCredibility(source: Source): number {
    let credibilityScore = 30; // Base score
    
    if (source.author) {
      credibilityScore += 20; // Has author attribution
      
      // Check for expertise indicators in author name/bio
      const authorLower = source.author.toLowerCase();
      if (authorLower.includes('dr.') || authorLower.includes('professor') || authorLower.includes('phd')) {
        credibilityScore += 20;
      }
      if (authorLower.includes('ceo') || authorLower.includes('founder') || authorLower.includes('director')) {
        credibilityScore += 15;
      }
      if (authorLower.includes('expert') || authorLower.includes('specialist') || authorLower.includes('consultant')) {
        credibilityScore += 10;
      }
    }

    return Math.min(credibilityScore, 100);
  }

  /**
   * Analyze content depth and quality
   */
  analyzeContentQuality(source: Source): number {
    let qualityScore = 0;
    
    // Word count scoring
    const wordCount = source.wordCount || 0;
    if (wordCount >= 2000) qualityScore += 30;
    else if (wordCount >= 1000) qualityScore += 25;
    else if (wordCount >= 500) qualityScore += 20;
    else if (wordCount >= 200) qualityScore += 15;
    else qualityScore += 5;

    // Title quality
    if (source.title) {
      const title = source.title.toLowerCase();
      if (title.includes('guide') || title.includes('tutorial') || title.includes('how to')) {
        qualityScore += 10; // In-depth content indicators
      }
      if (title.includes('2024') || title.includes('2025') || title.includes('latest')) {
        qualityScore += 5; // Currency indicators
      }
    }

    // Content structure analysis
    if (source.content) {
      const content = source.content.toLowerCase();
      const hasLists = content.includes('1.') || content.includes('•') || content.includes('-');
      const hasHeaders = content.includes('##') || content.includes('#');
      const hasConclusion = content.includes('conclusion') || content.includes('summary');
      
      if (hasLists) qualityScore += 5;
      if (hasHeaders) qualityScore += 5;
      if (hasConclusion) qualityScore += 5;
    }

    return Math.min(qualityScore, 100);
  }

  /**
   * Estimate social signals (basic implementation)
   */
  async estimateSocialSignals(url: string): Promise<number> {
    try {
      // Try to get basic social signals from ShareThis or similar free APIs
      // This is a simplified implementation - in production you'd use proper social APIs
      
      let socialScore = 20; // Base score
      
      // Check if URL is from social platforms (higher engagement expected)
      const domain = new URL(url).hostname;
      if (domain.includes('linkedin.com')) socialScore += 20;
      if (domain.includes('medium.com')) socialScore += 15;
      if (domain.includes('dev.to')) socialScore += 15;
      
      return Math.min(socialScore, 100);
      
    } catch (error) {
      logger.warn(`Social signals estimation failed for ${url}:`, error);
      return 30; // Default score
    }
  }

  /**
   * Check for structured data and SEO signals
   */
  analyzeStructuredData(source: Source): number {
    let structureScore = 20; // Base score
    
    // Check domain for SEO best practices
    const domain = source.domain || '';
    if (domain.length < 15 && !domain.includes('-')) {
      structureScore += 10; // Clean domain structure
    }
    
    // Check URL structure
    if (source.url) {
      const url = source.url.toLowerCase();
      if (url.includes('https://')) structureScore += 10;
      if (!url.includes('?') || url.split('?')[1].length < 20) {
        structureScore += 10; // Clean URL structure
      }
    }

    return Math.min(structureScore, 100);
  }

  /**
   * Calculate semantic relevance to the topic
   */
  calculateSemanticRelevance(source: Source, keywords: string[]): number {
    if (!source.content && !source.title) return 30;
    
    const text = ((source.title || '') + ' ' + (source.content || '')).toLowerCase();
    const keywordList = keywords.map(k => k.toLowerCase());
    
    let relevanceScore = 0;
    let matchCount = 0;
    
    keywordList.forEach(keyword => {
      const keywordWords = keyword.split(/\s+/);
      const exactMatches = (text.match(new RegExp(keyword, 'g')) || []).length;
      const partialMatches = keywordWords.reduce((acc, word) => {
        return acc + (text.match(new RegExp(`\\b${word}\\b`, 'g')) || []).length;
      }, 0);
      
      matchCount += exactMatches * 2 + partialMatches;
    });
    
    // Score based on keyword density and matches
    const textLength = text.split(/\s+/).length;
    const density = textLength > 0 ? (matchCount / textLength) * 100 : 0;
    
    if (density >= 2) relevanceScore = 100;
    else if (density >= 1) relevanceScore = 80;
    else if (density >= 0.5) relevanceScore = 60;
    else if (matchCount >= 3) relevanceScore = 40;
    else relevanceScore = 20;
    
    return relevanceScore;
  }

  /**
   * Main method to calculate comprehensive authority score
   */
  async calculateAuthorityScore(source: Source, keywords: string[]): Promise<AuthorityMetrics> {
    logger.info(`Calculating authority score for: ${source.domain}`);
    
    const metrics: AuthorityMetrics = {
      domainAuthority: 0,
      backlinks: 0,
      socialSignals: 0,
      contentQuality: 0,
      freshness: 0,
      expertiseSignals: 0,
      totalScore: 0
    };

    try {
      // Calculate individual components
      const domainAuthority = await this.getDomainAuthorityPremium(source.domain || '');
      const serpPositionScore = source.serpPosition ? 
        Math.max(100 - (source.serpPosition - 1) * 10, 10) : 50;
      const freshnessScore = this.calculateFreshnessScore(source.publishedDate);
      const authorScore = this.analyzeAuthorCredibility(source);
      const contentScore = this.analyzeContentQuality(source);
      const socialScore = await this.estimateSocialSignals(source.url);
      const structureScore = this.analyzeStructuredData(source);
      const relevanceScore = this.calculateSemanticRelevance(source, keywords);

      // Apply weights and calculate total score
      const totalScore = Math.round(
        (domainAuthority * this.WEIGHTS.domainAuthority +
         serpPositionScore * this.WEIGHTS.serpPosition +
         freshnessScore * this.WEIGHTS.freshness +
         authorScore * this.WEIGHTS.authorCredibility +
         contentScore * this.WEIGHTS.contentDepth +
         socialScore * this.WEIGHTS.socialSignals +
         structureScore * this.WEIGHTS.structuredData +
         relevanceScore * this.WEIGHTS.semanticRelevance) / 100
      );

      metrics.domainAuthority = domainAuthority;
      metrics.contentQuality = contentScore;
      metrics.freshness = freshnessScore;
      metrics.expertiseSignals = authorScore;
      metrics.socialSignals = socialScore;
      metrics.totalScore = Math.min(totalScore, 100);

      logger.info(`Authority score for ${source.domain}: ${metrics.totalScore}/100`);
      return metrics;
      
    } catch (error) {
      logger.error(`Authority calculation error for ${source.url}:`, error);
      
      // Return default scores on error
      metrics.totalScore = 40;
      return metrics;
    }
  }

  /**
   * Batch score multiple sources and return ranked list
   */
  async scoreAndRankSources(sources: Source[], keywords: string[]): Promise<Source[]> {
    logger.info(`Scoring ${sources.length} sources for authority ranking`);
    
    const scoringPromises = sources.map(async (source) => {
      const metrics = await this.calculateAuthorityScore(source, keywords);
      source.authorityScore = metrics.totalScore;
      return source;
    });

    const scoredSources = await Promise.all(scoringPromises);
    
    // Sort by authority score (highest first)
    const rankedSources = scoredSources.sort((a, b) => 
      (b.authorityScore || 0) - (a.authorityScore || 0)
    );

    logger.info(`Ranked sources - Top 3 scores: ${rankedSources.slice(0, 3).map(s => s.authorityScore).join(', ')}`);
    return rankedSources;
  }

  /**
   * Get top N sources for content generation
   */
  getTopSources(sources: Source[], count: number = 5): Source[] {
    return sources
      .filter(source => source.authorityScore && source.authorityScore > 30) // Filter low-quality sources
      .slice(0, count);
  }
}

export const authorityService = new AuthorityService();