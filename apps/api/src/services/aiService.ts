import OpenAI from 'openai';
import axios from 'axios';
import { Source, Question, Outline, Article, OutlineSection, FAQ } from '../types';
import { logger } from '../utils/logger';

interface PerplexityResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export class AIService {
  private openai?: OpenAI;
  
  constructor() {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });
    }
  }

  /**
   * Generate outline using top sources and questions
   */
  async generateOutline(
    keyword: string,
    sources: Source[],
    questions: Question[],
    tone: 'professional' | 'casual' | 'technical' | 'persuasive' = 'professional'
  ): Promise<Outline> {
    logger.info(`Generating outline for "${keyword}" with ${sources.length} sources`);

    const topSources = sources.slice(0, 5);
    const topQuestions = questions.slice(0, 10);

    const systemPrompt = `You are an expert SEO content strategist and editor. Create comprehensive blog post outlines that are optimized for search engines and engaging for readers.

Your task is to analyze the provided sources and user questions to create 3 different outline options for a blog post about "${keyword}".

TONE: ${tone}
TARGET AUDIENCE: People searching for information about "${keyword}"

Requirements:
1. Create 3 different outline variations: Short (800-1000 words), Medium (1200-1600 words), Long (1800-2500 words)
2. Each outline should include H1, H2, and H3 headings with brief descriptions
3. Include 3 SEO-optimized title options for each outline
4. Extract 3-5 key takeaways that will be highlighted at the top of the article
5. Ensure the outline addresses the most common questions people have about this topic
6. Include a References section that cites the 3 most authoritative sources

Return your response as a JSON object with this exact structure:
{
  "titleOptions": ["Title 1", "Title 2", "Title 3"],
  "keyTakeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
  "outlines": [
    {
      "type": "short",
      "estimatedWords": 900,
      "sections": [
        {
          "level": 1,
          "heading": "Main Title (H1)",
          "description": "Brief description of what this section covers"
        },
        {
          "level": 2,
          "heading": "Section Title (H2)",
          "description": "Brief description"
        }
      ]
    },
    {
      "type": "medium",
      "estimatedWords": 1400,
      "sections": [...]
    },
    {
      "type": "long", 
      "estimatedWords": 2000,
      "sections": [...]
    }
  ],
  "sourcesUsed": [
    {
      "title": "Source Title",
      "url": "https://example.com",
      "authorityScore": 85
    }
  ]
}`;

    const userPrompt = this.buildOutlinePrompt(keyword, topSources, topQuestions);

    try {
      const response = await this.callAI(systemPrompt, userPrompt);
      const outlineData = this.parseJSONResponse(response);

      const outline: Outline = {
        id: 0,
        projectId: 0,
        titleOptions: outlineData.titleOptions || [],
        keyTakeaways: outlineData.keyTakeaways || [],
        structure: this.convertToOutlineStructure(outlineData.outlines?.[1]?.sections || []), // Default to medium
        sourcesUsed: outlineData.sourcesUsed || [],
        approved: false
      };

      logger.info(`Generated outline with ${outline.titleOptions.length} title options`);
      return outline;

    } catch (error) {
      logger.error('Outline generation error:', error);
      
      // Return fallback outline
      return this.createFallbackOutline(keyword, topSources);
    }
  }

  /**
   * Generate full article based on approved outline
   */
  async generateArticle(
    outline: Outline,
    sources: Source[],
    keyword: string,
    tone: 'professional' | 'casual' | 'technical' | 'persuasive',
    selectedTitle: string,
    targetWordCount: number = 1200
  ): Promise<Article> {
    logger.info(`Generating ${targetWordCount}-word article: "${selectedTitle}"`);

    const systemPrompt = `You are an expert content writer and SEO specialist. Write a comprehensive, engaging, and SEO-optimized blog post based on the provided outline and sources.

WRITING REQUIREMENTS:
- Tone: ${tone}
- Target word count: ${targetWordCount} words
- Primary keyword: "${keyword}" (use naturally throughout)
- Write in a ${tone === 'casual' ? 'conversational and friendly' : tone === 'technical' ? 'precise and authoritative' : tone === 'persuasive' ? 'compelling and action-oriented' : 'clear and professional'} style
- Include internal linking suggestions where appropriate
- Use active voice and engaging subheadings
- Write for human readers first, SEO second

STRUCTURE REQUIREMENTS:
1. Meta title (max 60 characters) - include primary keyword
2. Meta description (max 155 characters) - compelling summary with keyword
3. URL slug (kebab-case, include primary keyword)
4. H1 title (the selected title)
5. Introduction (2-3 paragraphs, hook + overview + what readers will learn)
6. Key takeaways section (bullet points)
7. Main body following the provided outline structure
8. Conclusion (summarize key points + call to action)
9. FAQ section (5 relevant questions with concise answers)
10. References section (cite top 3 sources)

OUTPUT FORMAT: Return as JSON with this structure:
{
  "metaTitle": "SEO Title (max 60 chars)",
  "metaDescription": "SEO description (max 155 chars)", 
  "slug": "url-friendly-slug",
  "h1": "Main Article Title",
  "htmlContent": "<article>Full HTML content with proper headings and structure</article>",
  "wordCount": 1250,
  "faqs": [
    {"question": "Question?", "answer": "Concise answer..."}
  ],
  "references": [
    {"title": "Source Title", "url": "https://example.com"}
  ],
  "internalLinks": [
    {"anchor": "suggested anchor text", "description": "what this should link to"}
  ]
}`;

    const userPrompt = this.buildArticlePrompt(outline, sources, selectedTitle, targetWordCount);

    try {
      const response = await this.callAI(systemPrompt, userPrompt, true); // Use longer context for articles
      const articleData = this.parseJSONResponse(response);

      const article: Article = {
        id: 0,
        projectId: 0,
        outlineId: outline.id,
        title: selectedTitle,
        metaTitle: articleData.metaTitle || selectedTitle.slice(0, 60),
        metaDescription: articleData.metaDescription || '',
        slug: articleData.slug || this.createSlug(selectedTitle),
        content: this.extractTextContent(articleData.htmlContent || ''),
        htmlContent: articleData.htmlContent || '',
        wordCount: articleData.wordCount || 0,
        faqs: articleData.faqs || [],
        references: articleData.references || []
      };

      logger.info(`Generated article: ${article.wordCount} words`);
      return article;

    } catch (error) {
      logger.error('Article generation error:', error);
      throw new Error('Failed to generate article content');
    }
  }

  /**
   * Call AI service (OpenAI or Perplexity)
   */
  private async callAI(systemPrompt: string, userPrompt: string, longContext: boolean = false): Promise<string> {
    
    // Try Perplexity first for research-style content
    if (process.env.PERPLEXITY_API_KEY) {
      try {
        const response = await axios.post('https://api.perplexity.ai/chat/completions', {
          model: 'llama-3.1-sonar-large-128k-online',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          max_tokens: longContext ? 4000 : 2000,
          temperature: 0.3
        }, {
          headers: {
            'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
            'Content-Type': 'application/json'
          }
        });

        return response.data.choices[0]?.message?.content || '';
      } catch (perplexityError) {
        logger.warn('Perplexity API failed, falling back to OpenAI:', perplexityError);
      }
    }

    // Fallback to OpenAI
    if (this.openai) {
      const completion = await this.openai.chat.completions.create({
        model: longContext ? 'gpt-4' : 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: longContext ? 4000 : 2000,
        temperature: 0.3
      });

      return completion.choices[0]?.message?.content || '';
    }

    throw new Error('No AI service available');
  }

  /**
   * Build prompt for outline generation
   */
  private buildOutlinePrompt(keyword: string, sources: Source[], questions: Question[]): string {
    let prompt = `RESEARCH CONTEXT for "${keyword}":\n\n`;

    prompt += `TOP SOURCES:\n`;
    sources.forEach((source, index) => {
      prompt += `${index + 1}. ${source.title} (Authority: ${source.authorityScore}/100)\n`;
      prompt += `   URL: ${source.url}\n`;
      prompt += `   Key points: ${source.content?.slice(0, 300)}...\n\n`;
    });

    prompt += `USER QUESTIONS (from Reddit/StackExchange):\n`;
    questions.slice(0, 8).forEach((q, index) => {
      prompt += `${index + 1}. ${q.question} (${q.votes} votes, ${q.platform})\n`;
    });

    prompt += `\nBased on this research, create comprehensive outline options that address the most important aspects of "${keyword}" and answer the questions people are actually asking.`;

    return prompt;
  }

  /**
   * Build prompt for article generation
   */
  private buildArticlePrompt(outline: Outline, sources: Source[], title: string, wordCount: number): string {
    let prompt = `ARTICLE TITLE: ${title}\n\n`;

    prompt += `APPROVED OUTLINE:\n`;
    prompt += `Key Takeaways: ${outline.keyTakeaways.join(', ')}\n\n`;
    
    prompt += `Structure:\n`;
    outline.structure.forEach((section, index) => {
      prompt += `${'#'.repeat(section.level)} ${section.heading}\n`;
    });

    prompt += `\n\nSOURCE MATERIAL:\n`;
    sources.slice(0, 5).forEach((source, index) => {
      prompt += `Source ${index + 1}: ${source.title}\n`;
      prompt += `Content: ${source.content?.slice(0, 500)}...\n\n`;
    });

    prompt += `\nWrite a comprehensive ${wordCount}-word article following this outline and incorporating insights from the source material. Make it engaging, informative, and SEO-optimized.`;

    return prompt;
  }

  /**
   * Parse JSON response from AI
   */
  private parseJSONResponse(response: string): any {
    try {
      // Try to extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // If no JSON found, try parsing the entire response
      return JSON.parse(response);
      
    } catch (error) {
      logger.error('JSON parsing error:', error);
      logger.debug('Raw response:', response);
      throw new Error('Invalid JSON response from AI');
    }
  }

  /**
   * Convert AI outline sections to OutlineSection format
   */
  private convertToOutlineStructure(sections: any[]): OutlineSection[] {
    return sections.map(section => ({
      level: section.level || 2,
      heading: section.heading || '',
      description: section.description
    }));
  }

  /**
   * Create fallback outline when AI fails
   */
  private createFallbackOutline(keyword: string, sources: Source[]): Outline {
    return {
      id: 0,
      projectId: 0,
      titleOptions: [
        `The Complete Guide to ${keyword}`,
        `Everything You Need to Know About ${keyword}`,
        `${keyword}: Best Practices and Expert Tips`
      ],
      keyTakeaways: [
        `Understanding the fundamentals of ${keyword}`,
        `Key benefits and practical applications`,
        `Expert recommendations and best practices`
      ],
      structure: [
        { level: 1, heading: `The Complete Guide to ${keyword}` },
        { level: 2, heading: 'Introduction' },
        { level: 2, heading: `What is ${keyword}?` },
        { level: 2, heading: 'Key Benefits' },
        { level: 2, heading: 'Best Practices' },
        { level: 2, heading: 'Common Challenges' },
        { level: 2, heading: 'Expert Tips' },
        { level: 2, heading: 'Conclusion' }
      ],
      sourcesUsed: sources.slice(0, 3).map(source => ({
        title: source.title || '',
        url: source.url,
        authorityScore: source.authorityScore || 0
      })),
      approved: false
    };
  }

  /**
   * Create URL slug from title
   */
  private createSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
      .slice(0, 50);
  }

  /**
   * Extract text content from HTML
   */
  private extractTextContent(html: string): string {
    // Simple HTML tag removal - in production, use a proper HTML parser
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
}

export const aiService = new AIService();