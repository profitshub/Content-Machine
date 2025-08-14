import axios from 'axios';
import { Keyword } from '../types';
import { logger } from '../utils/logger';

interface GoogleSuggestResponse {
  suggestions: string[];
}

interface DataForSEOKeyword {
  keyword: string;
  search_volume: number;
  competition: number;
  intent: string;
}

export class KeywordService {
  
  /**
   * Expand keywords using free Google Suggest API
   */
  async expandKeywordsGoogle(seedKeyword: string): Promise<string[]> {
    try {
      // Google Autocomplete API (free)
      const response = await axios.get('http://suggestqueries.google.com/complete/search', {
        params: {
          client: 'firefox',
          q: seedKeyword,
          hl: 'en'
        },
        timeout: 10000
      });

      const suggestions = response.data[1] || [];
      logger.info(`Found ${suggestions.length} Google suggestions for "${seedKeyword}"`);
      
      return suggestions.filter((suggestion: string) => 
        suggestion.toLowerCase() !== seedKeyword.toLowerCase()
      );
      
    } catch (error) {
      logger.error('Google Suggest API error:', error);
      return [];
    }
  }

  /**
   * Get related searches from Google SERP
   */
  async getRelatedSearches(seedKeyword: string): Promise<string[]> {
    try {
      // Scrape Google's "People also search for" section
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(seedKeyword)}`;
      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 15000
      });

      const html = response.data;
      const relatedSearchRegex = /"([^"]+)"/g;
      const matches = html.match(relatedSearchRegex) || [];
      
      const relatedSearches = matches
        .map((match: string) => match.replace(/"/g, ''))
        .filter((term: string) => 
          term.length > 3 && 
          term.length < 100 &&
          term.toLowerCase().includes(seedKeyword.toLowerCase().split(' ')[0])
        )
        .slice(0, 10);

      logger.info(`Found ${relatedSearches.length} related searches for "${seedKeyword}"`);
      return relatedSearches;
      
    } catch (error) {
      logger.error('Related searches error:', error);
      return [];
    }
  }

  /**
   * Use DataForSEO API for professional keyword data (paid fallback)
   */
  async expandKeywordsDataForSEO(seedKeyword: string): Promise<DataForSEOKeyword[]> {
    if (!process.env.DATAFORSEO_LOGIN || !process.env.DATAFORSEO_PASSWORD) {
      logger.warn('DataForSEO credentials not configured, skipping');
      return [];
    }

    try {
      const auth = Buffer.from(`${process.env.DATAFORSEO_LOGIN}:${process.env.DATAFORSEO_PASSWORD}`).toString('base64');
      
      const response = await axios.post('https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live', [{
        keywords: [seedKeyword],
        language_name: 'English',
        location_name: 'United States',
        include_adult_keywords: false
      }], {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        }
      });

      const results = response.data?.tasks?.[0]?.result || [];
      logger.info(`DataForSEO returned ${results.length} keyword insights`);
      
      return results.map((item: any) => ({
        keyword: item.keyword,
        search_volume: item.search_volume || 0,
        competition: item.competition || 0,
        intent: this.classifyIntent(item.keyword)
      }));
      
    } catch (error) {
      logger.error('DataForSEO API error:', error);
      return [];
    }
  }

  /**
   * Generate long-tail variations
   */
  generateLongTails(seedKeyword: string): string[] {
    const modifiers = [
      'best', 'top', 'how to', 'what is', 'why', 'when', 'where',
      'guide', 'tutorial', 'tips', 'tricks', 'examples', 'tools',
      'free', 'cheap', 'premium', 'professional', 'beginner',
      '2024', '2025', 'latest', 'new', 'updated'
    ];

    const suffixes = [
      'guide', 'tutorial', 'tips', 'examples', 'tools', 'software',
      'app', 'service', 'solution', 'strategy', 'method', 'technique',
      'review', 'comparison', 'vs', 'alternative', 'pricing'
    ];

    const variations: string[] = [];
    
    // Add modifiers before keyword
    modifiers.forEach(modifier => {
      variations.push(`${modifier} ${seedKeyword}`);
    });
    
    // Add suffixes after keyword
    suffixes.forEach(suffix => {
      variations.push(`${seedKeyword} ${suffix}`);
    });

    // Question-based long tails
    const questions = [
      `how to use ${seedKeyword}`,
      `what is ${seedKeyword}`,
      `why ${seedKeyword}`,
      `when to use ${seedKeyword}`,
      `where to find ${seedKeyword}`,
      `${seedKeyword} vs alternatives`
    ];

    variations.push(...questions);
    
    logger.info(`Generated ${variations.length} long-tail variations for "${seedKeyword}"`);
    return variations.slice(0, 20); // Limit to top 20
  }

  /**
   * Classify search intent based on keyword
   */
  private classifyIntent(keyword: string): 'informational' | 'commercial' | 'transactional' | 'navigational' {
    const lower = keyword.toLowerCase();
    
    // Commercial intent keywords
    if (lower.match(/\b(buy|purchase|price|cost|cheap|deal|discount|sale)\b/)) {
      return 'commercial';
    }
    
    // Transactional intent keywords
    if (lower.match(/\b(download|signup|register|subscribe|order|booking)\b/)) {
      return 'transactional';
    }
    
    // Navigational intent keywords
    if (lower.match(/\b(login|website|homepage|contact|about)\b/)) {
      return 'navigational';
    }
    
    // Default to informational
    return 'informational';
  }

  /**
   * Main method to expand keywords using all available sources
   */
  async expandKeywords(seedKeyword: string, projectId: number): Promise<Keyword[]> {
    logger.info(`Starting keyword expansion for "${seedKeyword}"`);
    
    const allKeywords = new Set<string>();
    allKeywords.add(seedKeyword);
    
    // Try free methods first
    try {
      const googleSuggestions = await this.expandKeywordsGoogle(seedKeyword);
      googleSuggestions.forEach(kw => allKeywords.add(kw));
      
      const relatedSearches = await this.getRelatedSearches(seedKeyword);
      relatedSearches.forEach(kw => allKeywords.add(kw));
      
      const longTails = this.generateLongTails(seedKeyword);
      longTails.forEach(kw => allKeywords.add(kw));
      
      // Try premium API if available
      const dataForSEOResults = await this.expandKeywordsDataForSEO(seedKeyword);
      dataForSEOResults.forEach(result => allKeywords.add(result.keyword));
      
    } catch (error) {
      logger.error('Error in keyword expansion:', error);
    }
    
    // Convert to Keyword objects
    const keywords: Keyword[] = Array.from(allKeywords).map(keyword => ({
      id: 0, // Will be set by database
      projectId,
      keyword,
      intent: this.classifyIntent(keyword),
      source: 'keyword_expansion'
    }));
    
    logger.info(`Expanded "${seedKeyword}" to ${keywords.length} total keywords`);
    return keywords;
  }
}

export const keywordService = new KeywordService();