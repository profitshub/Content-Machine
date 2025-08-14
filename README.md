# Content Machine 🤖

An automated content research and generation system that transforms a single keyword into SEO-optimized blog posts with featured images, ready for WordPress publishing.

## ✨ Features

- **Free-First Architecture**: Prioritizes free APIs and services
- **Comprehensive Research**: Keywords, SERP analysis, Q&A mining from Reddit/StackExchange  
- **Authority Scoring**: Ranks sources by domain authority, freshness, and relevance
- **AI Content Generation**: Creates outlines → human approval → full articles
- **Image Generation**: 16:9 hero images via Hugging Face
- **WordPress Integration**: Auto-publish with SEO metadata
- **20-50 Minute Runtime**: Complete keyword-to-publish workflow

## 🏗️ Architecture

```
Keyword → Research → Outline Approval → Content Generation → WordPress Publishing
   ↓         ↓            ↓                     ↓                    ↓
Keywords   Sources    AI Outline           AI Article         WP Post + Image
SERP Data  Q&As      (Manual Gate)       HF Image Gen        SEO Metadata  
Authority  Analysis                                           Schema Markup
```

## 📋 Prerequisites

- **Node.js 18+**
- **Docker & Docker Compose**
- **Windows PC with VS Code**
- **WordPress site with REST API enabled**

## ⚡ Quick Start

### 1. Clone and Setup

```bash
git clone <your-repo>
cd Content-Machine

# Install dependencies
npm install

# Copy environment file
copy .env.example .env
```

### 2. Configure Environment Variables

Edit `.env` file:

```bash
# Database
DATABASE_URL=postgresql://contentmachine:dev_password@localhost:5432/content_research
REDIS_URL=redis://localhost:6379
QDRANT_URL=http://localhost:6333

# AI Services (Choose one)
OPENAI_API_KEY=your_openai_key_here
# OR
PERPLEXITY_API_KEY=your_perplexity_key_here

# Image Generation (Free)
HUGGINGFACE_API_KEY=your_hf_key_here

# WordPress Integration
WP_URL=https://yourblog.com
WP_USERNAME=your_wp_username  
WP_APP_PASSWORD=your_wp_app_password

# Optional Premium APIs (fallbacks)
DATAFORSEO_LOGIN=your_login
DATAFORSEO_PASSWORD=your_password
MOZ_ACCESS_ID=your_moz_id
MOZ_SECRET_KEY=your_moz_secret
```

### 3. Start Services

```bash
# Start infrastructure (PostgreSQL, Redis, Qdrant)
npm run docker:up

# Start the development environment
npm run dev
```

This starts:
- **API Server**: http://localhost:3001
- **Web Interface**: http://localhost:3000  
- **Background Workers**: Processing jobs
- **Databases**: PostgreSQL, Redis, Qdrant

### 4. Create Your First Project

1. Open http://localhost:3000
2. Enter a seed keyword (e.g., "best wireless headphones 2024")
3. Choose tone and word count
4. Click "Start Research"
5. Wait for outline generation (~5-10 minutes)
6. Approve outline
7. Wait for article + image generation (~10-15 minutes)
8. Article auto-publishes to WordPress

## 🔧 Free APIs Setup

### Required (Free Tiers)

1. **OpenAI API** or **Perplexity API**
   - OpenAI: $5 credit free, then pay-per-use
   - Perplexity: Limited free tier

2. **Hugging Face** (Image Generation)
   - Sign up at huggingface.co
   - Get free API token
   - 1000 requests/month free

3. **WordPress REST API**
   - Enable REST API in WordPress
   - Create Application Password in user settings

### Optional (Enhanced Features)

4. **DataForSEO** (Professional SERP data)
   - $50 minimum, pay-per-use
   - Alternative: Free Google scraping (rate limited)

5. **Moz API** (Domain Authority)
   - Free tier: 2,500 queries/month
   - Alternative: Free approximation algorithm

## 📊 System Workflow

### Phase 1: Research (5-15 minutes)
```
Input: "best wireless headphones 2024"
  ↓
🔍 Keyword Expansion (Google Suggest, DataForSEO)
  → 25+ related keywords
  ↓  
📚 Source Collection (SERP scraping, news APIs)
  → Top 10 articles per keyword
  ↓
❓ Q&A Mining (Reddit, StackExchange) 
  → 20+ real user questions
  ↓
⭐ Authority Scoring (Domain metrics, freshness)
  → Ranked source list
```

### Phase 2: Outline Generation (2-5 minutes)
```
🤖 AI Analysis of Research Data
  ↓
📋 Generate 3 Outline Options
  → Short (800w), Medium (1200w), Long (1800w)
  → 3 SEO title variations each
  → Key takeaways extraction
  ↓
👤 Human Approval Gate
```

### Phase 3: Content Creation (10-20 minutes)
```
📝 Article Generation (AI)
  → SEO-optimized HTML content
  → Meta title/description  
  → FAQ section
  → Schema markup
  ↓
🖼️ Image Generation (Parallel)
  → HuggingFace text-to-image
  → 16:9 ratio processing
  → Alt text generation
```

### Phase 4: Publishing (1-3 minutes)
```
📤 WordPress Integration
  → Upload featured image
  → Create post with SEO meta
  → Set Yoast/RankMath fields
  → Publish or save as draft
```

## 🎛️ API Endpoints

### Projects
- `POST /api/projects` - Create research project
- `GET /api/projects` - List projects  
- `GET /api/projects/:id` - Get project details

### Research
- `POST /api/keywords/expand/:projectId` - Expand keywords
- `POST /api/sources/collect/:projectId` - Collect sources
- `POST /api/questions/mine/:projectId` - Mine Q&As

### Generation  
- `POST /api/outlines/generate` - Generate outline
- `POST /api/articles/generate` - Generate article
- `POST /api/images/generate` - Generate image

### Publishing
- `POST /api/publish/wordpress` - Publish to WordPress

## 💰 Cost Breakdown (Monthly)

### Free Tier (~$0-5/month)
- **HuggingFace**: 1000 free images/month
- **OpenAI**: $5 free credit
- **Perplexity**: Limited free requests
- **Google APIs**: Rate limited but free
- **Reddit/StackExchange**: Free

### Premium Tier (~$50-100/month)
- **DataForSEO**: $50+ for professional SERP data
- **Moz API**: $99/month for 120K queries
- **OpenAI**: $20-50/month for heavy usage
- **Hosting**: $10-20/month (Render, Vercel)

## 🔍 Quality Controls

### Authority Scoring Algorithm
```
Domain Authority (20%) + SERP Position (18%) + Freshness (12%) + 
Author Credibility (10%) + Content Depth (10%) + Citations (8%) + 
Social Signals (7%) + Structured Data (5%) + Relevance (10%) = 100%
```

### Content Validation
- Minimum word count enforcement
- SEO metadata validation  
- Image quality checks
- WordPress compatibility testing
- Source attribution tracking

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production (Docker)
```bash
npm run build
docker-compose -f docker-compose.prod.yml up -d
```

### Cloud Hosting
- **Frontend**: Deploy to Vercel (free)
- **API/Worker**: Deploy to Render or Cloud Run
- **Database**: Neon PostgreSQL (free tier)
- **Redis**: Upstash (free tier)
- **Vector DB**: Qdrant Cloud (free tier)

## 🔧 Advanced Configuration

### Custom Prompts
Edit `packages/prompts/` files to customize AI generation:
- Outline generation prompts
- Article writing prompts  
- Tone variations
- Industry-specific templates

### Source Prioritization
Modify `authorityService.ts` weights:
```typescript
private readonly WEIGHTS = {
  domainAuthority: 20,    // Adjust importance
  serpPosition: 18,       // of different factors
  freshness: 12,
  // ... etc
};
```

### Rate Limiting
Configure in `apps/worker/src/worker.ts`:
```typescript
limiter: {
  max: 10,           // Max jobs
  duration: 60000    // Per minute
}
```

## 📈 Monitoring

### Job Queue Dashboard
- View at http://localhost:3001/admin/queues
- Monitor job status, failures, retries
- Real-time progress tracking

### Logging
```bash
# API logs
tail -f apps/api/logs/combined.log

# Worker logs  
tail -f apps/worker/logs/worker.log

# Error tracking
tail -f apps/api/logs/error.log
```

## 🐛 Troubleshooting

### Common Issues

**"WordPress connection failed"**
```bash
# Test WP REST API
curl -u username:app_password https://yoursite.com/wp-json/wp/v2/posts
```

**"HuggingFace timeout"**
- Switch to lighter model in imageService.ts
- Increase timeout in image generation

**"Redis connection error"**
```bash
docker restart content-machine_redis_1
```

**"SERP scraping blocked"**
- Enable DataForSEO API
- Reduce request frequency
- Use proxy rotation

### Performance Optimization

**Speed up research phase:**
- Increase concurrency limits
- Use DataForSEO instead of scraping
- Cache frequent keyword expansions

**Reduce AI costs:**
- Use GPT-3.5 instead of GPT-4
- Implement result caching
- Optimize prompt lengths

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Support

- **Issues**: GitHub Issues
- **Documentation**: /docs folder
- **API Reference**: http://localhost:3001/api/docs (when running)

---

**Built with ❤️ for content creators who want to scale their research and writing while maintaining quality and authenticity.**