import axios from 'axios';
import { Question } from '../types';
import { logger } from '../utils/logger';

interface RedditPost {
  title: string;
  url: string;
  score: number;
  num_comments: number;
  selftext?: string;
}

interface StackExchangeQuestion {
  title: string;
  link: string;
  score: number;
  answer_count: number;
  body?: string;
}

export class QAService {
  
  /**
   * Search Reddit using Pushshift API (free)
   */
  async searchReddit(keyword: string): Promise<Question[]> {
    try {
      // Pushshift API for Reddit search (free and powerful)
      const response = await axios.get('https://api.pushshift.io/reddit/search/submission', {
        params: {
          q: keyword,
          size: 25,
          sort_type: 'score',
          sort: 'desc',
          subreddit: '!shadowban,!test,!spam', // Exclude low-quality subreddits
          selftext: '!removed,!deleted'
        },
        timeout: 15000
      });

      const posts = response.data?.data || [];
      const questions: Question[] = [];

      for (const post of posts) {
        // Filter for question-like posts
        const title = post.title?.toLowerCase() || '';
        const isQuestion = title.includes('?') || 
                          title.startsWith('how') || 
                          title.startsWith('what') || 
                          title.startsWith('why') || 
                          title.startsWith('when') || 
                          title.startsWith('where') || 
                          title.includes('help') ||
                          title.includes('advice') ||
                          title.includes('recommend');

        if (isQuestion && post.score > 1) {
          questions.push({
            id: 0,
            projectId: 0, // Will be set by caller
            question: post.title,
            platform: 'reddit',
            url: `https://reddit.com${post.permalink}`,
            votes: post.score || 0,
            answersCount: post.num_comments || 0
          });
        }
      }

      // Also try Reddit API v2 as backup
      try {
        const redditApiResponse = await axios.get('https://www.reddit.com/search.json', {
          params: {
            q: keyword,
            sort: 'relevance',
            limit: 20,
            type: 'link'
          },
          headers: {
            'User-Agent': 'ContentResearchBot/1.0'
          }
        });

        const apiPosts = redditApiResponse.data?.data?.children || [];
        for (const child of apiPosts) {
          const post = child.data;
          const title = post.title?.toLowerCase() || '';
          
          const isQuestion = title.includes('?') || 
                            title.startsWith('how') || 
                            title.startsWith('what') || 
                            title.includes('help');

          if (isQuestion && post.score > 1) {
            questions.push({
              id: 0,
              projectId: 0,
              question: post.title,
              platform: 'reddit',
              url: `https://reddit.com${post.permalink}`,
              votes: post.score || 0,
              answersCount: post.num_comments || 0
            });
          }
        }
      } catch (apiError) {
        logger.warn('Reddit API v2 fallback failed:', apiError);
      }

      // Remove duplicates and sort by votes
      const uniqueQuestions = questions
        .filter((q, index, self) => 
          self.findIndex(item => item.question === q.question) === index
        )
        .sort((a, b) => b.votes - a.votes)
        .slice(0, 15);

      logger.info(`Found ${uniqueQuestions.length} Reddit questions for "${keyword}"`);
      return uniqueQuestions;
      
    } catch (error) {
      logger.error(`Reddit search error for "${keyword}":`, error);
      return [];
    }
  }

  /**
   * Search StackExchange API (free)
   */
  async searchStackExchange(keyword: string): Promise<Question[]> {
    try {
      // StackExchange API is free and doesn't require authentication for basic usage
      const sites = ['stackoverflow', 'superuser', 'serverfault', 'askubuntu'];
      const allQuestions: Question[] = [];

      for (const site of sites) {
        try {
          const response = await axios.get('https://api.stackexchange.com/2.3/search/advanced', {
            params: {
              order: 'desc',
              sort: 'votes',
              q: keyword,
              site: site,
              pagesize: 10,
              filter: 'default'
            },
            timeout: 10000
          });

          const questions = response.data?.items || [];
          
          for (const question of questions) {
            if (question.score > 0) {
              allQuestions.push({
                id: 0,
                projectId: 0,
                question: question.title,
                platform: 'stackexchange',
                url: question.link,
                votes: question.score || 0,
                answersCount: question.answer_count || 0
              });
            }
          }
        } catch (siteError) {
          logger.warn(`StackExchange ${site} search failed:`, siteError);
        }
      }

      const sortedQuestions = allQuestions
        .sort((a, b) => b.votes - a.votes)
        .slice(0, 15);

      logger.info(`Found ${sortedQuestions.length} StackExchange questions for "${keyword}"`);
      return sortedQuestions;
      
    } catch (error) {
      logger.error(`StackExchange search error for "${keyword}":`, error);
      return [];
    }
  }

  /**
   * Search Quora (limited scraping - use with caution)
   */
  async searchQuora(keyword: string): Promise<Question[]> {
    try {
      // Basic Quora scraping - be respectful of rate limits
      const searchUrl = `https://www.quora.com/search?q=${encodeURIComponent(keyword)}`;
      
      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 15000
      });

      const html = response.data;
      const questions: Question[] = [];

      // Simple regex to extract question titles (this is basic and may need refinement)
      const questionMatches = html.match(/class="[^"]*question[^"]*"[^>]*>([^<]+)</gi) || [];
      
      for (const match of questionMatches.slice(0, 10)) {
        const questionText = match.replace(/<[^>]+>/g, '').trim();
        if (questionText.length > 10 && questionText.includes('?')) {
          questions.push({
            id: 0,
            projectId: 0,
            question: questionText,
            platform: 'quora',
            url: searchUrl,
            votes: 0, // Quora votes are harder to scrape
            answersCount: 0
          });
        }
      }

      logger.info(`Found ${questions.length} Quora questions for "${keyword}" (limited scraping)`);
      return questions.slice(0, 5); // Limit to avoid overload
      
    } catch (error) {
      logger.error(`Quora search error for "${keyword}":`, error);
      return [];
    }
  }

  /**
   * Generate question variations based on keyword
   */
  generateQuestionVariations(keyword: string): Question[] {
    const questionTemplates = [
      `What is ${keyword}?`,
      `How does ${keyword} work?`,
      `Why use ${keyword}?`,
      `When should I use ${keyword}?`,
      `Where can I find ${keyword}?`,
      `How to choose the best ${keyword}?`,
      `What are the benefits of ${keyword}?`,
      `${keyword} vs alternatives?`,
      `How much does ${keyword} cost?`,
      `Is ${keyword} worth it?`,
      `Common ${keyword} problems?`,
      `${keyword} best practices?`,
      `How to get started with ${keyword}?`,
      `${keyword} for beginners?`,
      `Advanced ${keyword} techniques?`
    ];

    return questionTemplates.map((template, index) => ({
      id: 0,
      projectId: 0,
      question: template,
      platform: 'generated' as any,
      votes: 0,
      answersCount: 0
    }));
  }

  /**
   * Main method to collect questions from all sources
   */
  async collectQuestions(keyword: string, projectId: number): Promise<Question[]> {
    logger.info(`Starting Q&A collection for "${keyword}"`);
    
    const allQuestions: Question[] = [];
    
    try {
      // Collect from multiple sources in parallel
      const [redditQuestions, stackExchangeQuestions, quoraQuestions] = await Promise.all([
        this.searchReddit(keyword),
        this.searchStackExchange(keyword),
        // this.searchQuora(keyword) // Uncomment if you want to include Quora (respect ToS)
        Promise.resolve([]) // Placeholder for Quora
      ]);

      // Add all questions with project ID
      [...redditQuestions, ...stackExchangeQuestions, ...quoraQuestions].forEach(question => {
        question.projectId = projectId;
        allQuestions.push(question);
      });

      // Add generated question variations as fallback
      const generatedQuestions = this.generateQuestionVariations(keyword);
      generatedQuestions.forEach(question => {
        question.projectId = projectId;
      });
      allQuestions.push(...generatedQuestions.slice(0, 10));

      // Remove duplicates and sort by engagement
      const uniqueQuestions = allQuestions
        .filter((q, index, self) => 
          self.findIndex(item => item.question.toLowerCase() === q.question.toLowerCase()) === index
        )
        .sort((a, b) => (b.votes + b.answersCount) - (a.votes + a.answersCount))
        .slice(0, 25); // Limit to top 25 questions

      logger.info(`Collected ${uniqueQuestions.length} total questions for "${keyword}"`);
      return uniqueQuestions;
      
    } catch (error) {
      logger.error(`Q&A collection error for "${keyword}":`, error);
      return allQuestions;
    }
  }

  /**
   * Analyze questions to find common themes and pain points
   */
  analyzeQuestions(questions: Question[]): {
    commonThemes: string[];
    painPoints: string[];
    questionTypes: { [key: string]: number };
  } {
    const themes = new Map<string, number>();
    const painPoints: string[] = [];
    const questionTypes = {
      'how_to': 0,
      'what_is': 0,
      'why': 0,
      'comparison': 0,
      'troubleshooting': 0,
      'recommendation': 0
    };

    questions.forEach(question => {
      const lower = question.question.toLowerCase();
      
      // Categorize question types
      if (lower.startsWith('how')) questionTypes.how_to++;
      else if (lower.startsWith('what')) questionTypes.what_is++;
      else if (lower.startsWith('why')) questionTypes.why++;
      else if (lower.includes('vs') || lower.includes('versus') || lower.includes('compare')) questionTypes.comparison++;
      else if (lower.includes('problem') || lower.includes('error') || lower.includes('issue')) questionTypes.troubleshooting++;
      else if (lower.includes('best') || lower.includes('recommend') || lower.includes('suggest')) questionTypes.recommendation++;

      // Extract potential pain points
      if (lower.includes('problem') || lower.includes('issue') || lower.includes('trouble') || lower.includes('difficult')) {
        painPoints.push(question.question);
      }

      // Extract common words for themes
      const words = lower.split(/\s+/).filter(word => word.length > 3);
      words.forEach(word => {
        themes.set(word, (themes.get(word) || 0) + 1);
      });
    });

    const commonThemes = Array.from(themes.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([theme]) => theme);

    return {
      commonThemes,
      painPoints: painPoints.slice(0, 10),
      questionTypes
    };
  }
}

export const qaService = new QAService();