-- Content Research Database Schema

-- Projects table to organize research sessions
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  seed_keyword VARCHAR(255) NOT NULL,
  tone VARCHAR(50) DEFAULT 'professional',
  target_word_count INTEGER DEFAULT 1200,
  status VARCHAR(50) DEFAULT 'created',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Keywords discovered during research
CREATE TABLE IF NOT EXISTS keywords (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  keyword TEXT NOT NULL,
  search_volume INTEGER,
  competition_score DECIMAL(3,2),
  intent VARCHAR(50),
  source VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Articles and sources discovered
CREATE TABLE IF NOT EXISTS sources (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  title TEXT,
  content TEXT,
  author VARCHAR(255),
  published_date TIMESTAMP,
  domain VARCHAR(255),
  authority_score DECIMAL(5,2),
  serp_position INTEGER,
  word_count INTEGER,
  source_type VARCHAR(50), -- 'article', 'reddit', 'stackexchange', etc.
  raw_html TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(project_id, url)
);

-- Questions mined from forums/social media
CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  platform VARCHAR(50), -- 'reddit', 'stackexchange', etc.
  url TEXT,
  votes INTEGER DEFAULT 0,
  answers_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Generated content outlines
CREATE TABLE IF NOT EXISTS outlines (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  title_options JSONB, -- Array of title options
  key_takeaways JSONB, -- Array of takeaways
  structure JSONB, -- Outline structure with headings
  sources_used JSONB, -- Top sources referenced
  approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Final generated articles
CREATE TABLE IF NOT EXISTS articles (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  outline_id INTEGER REFERENCES outlines(id),
  title VARCHAR(255),
  meta_title VARCHAR(60),
  meta_description VARCHAR(155),
  slug VARCHAR(255),
  content TEXT,
  html_content TEXT,
  word_count INTEGER,
  readability_score DECIMAL(3,1),
  seo_score DECIMAL(3,1),
  faqs JSONB,
  references JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Generated images
CREATE TABLE IF NOT EXISTS images (
  id SERIAL PRIMARY KEY,
  article_id INTEGER REFERENCES articles(id) ON DELETE CASCADE,
  filename VARCHAR(255),
  alt_text TEXT,
  prompt TEXT,
  width INTEGER,
  height INTEGER,
  file_size INTEGER,
  wp_media_id INTEGER, -- WordPress media ID after upload
  created_at TIMESTAMP DEFAULT NOW()
);

-- WordPress publishing tracking
CREATE TABLE IF NOT EXISTS publications (
  id SERIAL PRIMARY KEY,
  article_id INTEGER REFERENCES articles(id) ON DELETE CASCADE,
  wp_post_id INTEGER,
  wp_url TEXT,
  status VARCHAR(50), -- 'draft', 'published', 'failed'
  published_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Job tracking for background processing
CREATE TABLE IF NOT EXISTS jobs (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  job_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  data JSONB,
  result JSONB,
  error_message TEXT,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_sources_project_authority ON sources(project_id, authority_score DESC);
CREATE INDEX IF NOT EXISTS idx_questions_project_votes ON questions(project_id, votes DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_keywords_project ON keywords(project_id);