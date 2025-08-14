export interface Project {
  id: number;
  name: string;
  seedKeyword: string;
  tone: 'professional' | 'casual' | 'technical' | 'persuasive';
  targetWordCount: number;
  status: 'created' | 'researching' | 'outlining' | 'writing' | 'publishing' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export interface Keyword {
  id: number;
  projectId: number;
  keyword: string;
  searchVolume?: number;
  competitionScore?: number;
  intent?: 'informational' | 'commercial' | 'transactional' | 'navigational';
  source: string;
}

export interface Source {
  id: number;
  projectId: number;
  url: string;
  title?: string;
  content?: string;
  author?: string;
  publishedDate?: Date;
  domain?: string;
  authorityScore?: number;
  serpPosition?: number;
  wordCount?: number;
  sourceType: 'article' | 'reddit' | 'stackexchange' | 'news';
}

export interface Question {
  id: number;
  projectId: number;
  question: string;
  platform: 'reddit' | 'stackexchange' | 'quora';
  url?: string;
  votes: number;
  answersCount: number;
}

export interface Outline {
  id: number;
  projectId: number;
  titleOptions: string[];
  keyTakeaways: string[];
  structure: OutlineSection[];
  sourcesUsed: SourceReference[];
  approved: boolean;
}

export interface OutlineSection {
  level: number; // 1 = H1, 2 = H2, etc.
  heading: string;
  description?: string;
}

export interface SourceReference {
  title: string;
  url: string;
  authorityScore: number;
}

export interface Article {
  id: number;
  projectId: number;
  outlineId: number;
  title: string;
  metaTitle: string;
  metaDescription: string;
  slug: string;
  content: string;
  htmlContent: string;
  wordCount: number;
  readabilityScore?: number;
  seoScore?: number;
  faqs: FAQ[];
  references: SourceReference[];
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface GeneratedImage {
  id: number;
  articleId: number;
  filename: string;
  altText: string;
  prompt: string;
  width: number;
  height: number;
  fileSize: number;
  wpMediaId?: number;
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface JobData {
  projectId: number;
  type: 'keyword_research' | 'source_collection' | 'qa_mining' | 'outline_generation' | 'content_generation' | 'image_generation' | 'wordpress_publish';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  data: any;
  result?: any;
  errorMessage?: string;
}

// API Request/Response types
export interface StartResearchRequest {
  seedKeyword: string;
  projectName?: string;
  tone?: Project['tone'];
  targetWordCount?: number;
}

export interface ApproveOutlineRequest {
  outlineId: number;
  selectedTitle: string;
  modifications?: {
    keyTakeaways?: string[];
    structure?: OutlineSection[];
  };
}

export interface GenerateContentRequest {
  outlineId: number;
  tone: Project['tone'];
  additionalInstructions?: string;
}