My Question: Okay, so I want to build a content research system that addresses people's questions in different niches. So here's how it works. First of all, this content needs to be right for blogs, and then I'll be able to repurpose that content for other social media platforms and other media formats like videos and graphics. So the primary model I am following is that from wordform.ai by Chris Munch, and the entire system goes like this. First of all, it researches a niche that people are asking about. So how does this research work? First of all, you're going to feed it a keyword in that niche, and it will come up with other related keywords. This is for SEO purposes. And number two, it's going to go out in a separate module within that system. It will look for article sourcing within that niche. And thirdly, it's going to source the questions that people are asking about that niche. That's a separate module. So we have three modules in one, the keyword sourcing system and the article sourcing systems, and the sources for the questions people are asking, whether that's on Reddit, especially on Reddit, whether that's on Facebook, whether that's on Quora, whether that's on other platforms that there may be medium. And so I want an integrated system where I connect APIs that will do the work. If there are free APIs, please recommend them. But I have a couple of APIs in mind. Data for SEO is one of them that is good for keyword research. And the next one will be perplexity.ai. But I want you to do a deep research on article sourcing systems, right? I would grade the articles based on different parameters that are important to show that an article was written by an authority source. And I want this integrated system together. And then when all of this research has been done, fed into the system, an AI system will come out and look at all these articles together and create an outline. First of all, it's going to come up with an SEO optimized title and content in the format of key takeaways, maybe an introduction, then body, and maybe frequently asked questions at the end of the article. Just an article that is suitable for blogs. Okay, so there will be that. And just whatever else I'm missing out on, help me put together a system, an automated system. I want to build it out of my Windows PC. I have a VS Code as my IDE. And then all these other systems can be integrated with modern infrastructure that will be able to support what I'm doing. I'm thinking React, JS, Next.js, and I'm thinking Vite. So just front end, back end, and everything works together. Let's go.
the reply: 
Nice — this is a great project brief. I love how you've broken it into three clear research modules (keywords, article sourcing, Q\&A sourcing) and want everything to feed a single AI content generator that produces SEO-first blog posts + repurposable assets. Below I map out a practical, buildable architecture, recommended APIs (free + paid), a scoring rubric for article authority, an end‑to‑end pipeline, tech stack choices (with reasons), an MVP roadmap, and the next steps I’d build for you. I’ll also call out real-world limitations (e.g., Quora/Facebook access) and good alternatives.

I researched current APIs and tools while writing this (DataForSEO, Perplexity, Pushshift/Reddit, Diffbot, Common Crawl / NewsCatcher and modern SEO tool rankings) so you can trust the recommendations. ([DataForSEO][1], [docs.perplexity.ai][2], [reddit-api.readthedocs.io][3], [Diffbot Docs][4], [TechRadar][5])

---

# 1) High-level architecture (single-pass summary)

User provides a seed keyword → Keyword module expands it → Article-sourcing module collects candidate articles (SERPs, news, RSS, domain crawl, article extraction) → Q\&A-sourcing module collects questions (Reddit, StackExchange, Quora alternatives) → Ingestion pipeline cleans & dedups content, calculates *authority scores* per article → Vectorize & store content in a DB + index → AI aggregator reads top sources and outputs: SEO title, key takeaways, intro, body (H2/H3s), and FAQ section → Output ready-for-blog + metadata for repurposing.

---

# 2) Modules, responsibilities & recommended APIs/tools

1. Keyword Sourcing (discover long tails for SEO)

* Inputs: seed keyword(s).
* Outputs: expanded keyword list + search intent classification (informational/transactional).
* Recommended APIs:

  * DataForSEO (robust pay-as-you-go keyword & SERP data — ideal for scale). ([DataForSEO][1])
  * Google Autocomplete / “suggest” scraper (free, great for long-tail ideas).
  * SerpAPI or ScraperAPI for SERP scraping if you can’t afford DataForSEO; Ahrefs/Semrush APIs are options (paid).
* Extras: integrate Google Trends (free) to detect seasonality.

2. Article Sourcing (gather candidate source articles)

* Inputs: keywords, SERP results, RSS feeds, news sources.
* Outputs: fetched article text + structured metadata (title, author, date, canonical URL).
* Recommended approaches/APIs:

  * SERP scraping via DataForSEO/SerpAPI or ScraperAPI to get top results for each keyword. ([DataForSEO][1], [ScraperAPI][6])
  * News / article extraction: Diffbot or a News API / NewsCatcher / Common Crawl feed for broader coverage. Diffbot is strong at clean article extraction (paid). Common Crawl is free but needs processing. ([Diffbot Docs][4], [newscatcherapi.com][7])
  * RSS + site-specific scrapers for niche blogs.
  * Use an HTML-to-article extractor (Diffbot, or open-source article-parsers) to normalize content.

3. Q\&A Sourcing (find the questions people ask)

* Inputs: keywords and topics.
* Outputs: ranked list of real user questions, grouped by intent.
* Recommended sources/APIs:

  * Reddit: Pushshift API or Reddit’s newer API (Pushshift has powerful full-text search & history). Great for fringe / authentic Qs. ([reddit-api.readthedocs.io][3])
  * StackExchange API (free) for technical niches.
  * Quora: no official public API — recommend either targeted scraping (ScraperAPI / Zyte / ScrapingBee) or using services that offer Quora data. Scraping Quora must respect ToS — I’ll flag this below.
  * Twitter/X (if needed) — API access is limited/paid; consider scraping or social listening tools.

4. Ingestion + ETL

* Deduplication (fuzzy & canonical URL checks).
* Normalization: extract text, strip boilerplate, keep structured data (h1/h2/time/author).
* Metadata enrichment (domain age/DA/backlink metrics from Moz/Ahrefs/Majestic — paid).
* Indexing in a vector DB (for semantic search / retrieval).

5. Authority / Quality Scoring (how you grade articles)

* Features to compute (suggested weights):

  * Domain authority/backlinks (20%) — Moz DA / Ahrefs DR / Majestic.
  * Publication date (freshness) (15%).
  * Author credibility (byline, author profile, number of relevant publications) (10%).
  * Content length & topical depth (10%).
  * Number + quality of outbound citations / references (10%).
  * On-page signals: structured data, schema, headings (5%).
  * Social traction (shares/engagement) if available (10%).
  * SERP position + presence of SERP features (featured snippet) (20%).
* Score each article using a weighted sum to rank sources for the AI summarizer.

6. AI Aggregator + Content Generator

* Use an LLM to:

  * Read top-N scored sources (or retrieve via vector database + RAG).
  * Produce SEO-optimized title, meta description, outline, and full draft (key takeaways, intro, body, FAQ).
  * Produce structured output (JSON) so the front-end can repurpose content (social captions, TL;DRs, video script bullets).
* Model choices: Perplexity.ai API for research-style answers and citations, or OpenAI/Anthropic for content generation. Perplexity exposes an API that supports search-style generation. ([docs.perplexity.ai][2])

---

# 3) Data sources, access limitations, and how to handle them

* Reddit: Pushshift is extremely useful for historical user questions & comments. Good free option. ([reddit-api.readthedocs.io][3])
* Quora & Facebook Groups: No official, friendly free API. Options:

  * Use a scraping provider (ScraperAPI, Zyte, ScrapingBee) and rate-limit to respect ToS; or
  * Use third-party datasets or ask users to provide high-value question lists manually.
  * For Facebook public pages, CrowdTangle (Meta) can provide public post data but has access limitations.
* News & articles: News APIs (NewsCatcher, NewsAPI) and Common Crawl (free, raw) are options. For clean article extraction, use Diffbot (paid) or roll your own extractor. ([Diffbot Docs][4], [newscatcherapi.com][7])

---

# 4) Tech stack (your Windows + VS Code, plus recommended infra)

* Frontend: React + Next.js (recommended for SEO pages and server-side rendering). Vite + React is fine for the app/SPA, but Next.js gives better SEO and route-based SSR for blog pages.
* Backend: Node.js + TypeScript (Express / Fastify / NestJS).
* Database:

  * Primary: PostgreSQL (content metadata, jobs, users).
  * Vector DB: Pinecone / Weaviate / Milvus / Qdrant (Pinecone or Qdrant are easiest to start with).
* Cache / queue: Redis + BullMQ for scraping & embedding jobs.
* Embeddings / LLM: OpenAI embeddings + LLMs or Perplexity API (for research + citations). If you prefer open-source, use local LLMs + local embedding models.
* Hosting: Vercel (Next.js frontend), Render/Cloud Run/AWS ECS for backend workers. DB on Neon or Supabase / RDS.
* Monitoring: Sentry + LogDNA.
* Dev tools: n8n for orchestration (optional) or plain cron + queues.
* Local dev: Docker compose to run Postgres + Redis + small worker.

---

# 5) Ingestion pipeline (detailed flow)

1. Seed input (keyword) → enqueue keyword job.
2. Keyword module:

   * Query DataForSEO + Google Suggest + SerpAPI → get long-tail list.
   * Store keywords with intent tags.
3. Article sourcing:

   * For each top keyword: fetch top SERP URLs (DataForSEO/SerpAPI).
   * Also query news APIs, RSS feeds, and site-specific crawls.
   * Use article extractor (Diffbot or in-house) to get clean content.
4. Q\&A sourcing:

   * Query Pushshift + StackExchange + social APIs for direct questions related to keyword.
   * Score and dedup questions.
5. Enrichment:

   * Run Authority checks (Moz / Ahrefs / Majestic) for domain metrics.
   * Check backlink counts and social signals where available.
6. Scoring & ranking: compute authority score for each article.
7. Vectorize top-K contents (embeddings) and store in vector DB.
8. AI aggregator:

   * Retrieve top M sources (by score + semantic relevancy).
   * Feed content into LLM with system prompt that enforces blog structure (SEO title, key takeaways, intro, body, FAQ).
   * Output JSON + HTML draft + recommended internal links + meta desc + suggested images/alt text.
9. Post-processing:

   * Run SEO checks (readability, keyword density, headings).
   * Generate schema.org FAQ markup from FAQ outputs.
10. Publish / export:

* Save to CMS (Headless WP, Ghost, or direct Next.js database pages).
* Provide repurpose assets (tweet threads, video script bullets, short captions).

---

# 6) Article authority scoring rubric (concrete)

Example weights (customizable per niche):

* Domain Authority / Ref Domains — 20
* SERP Position — 18
* Publication Date freshness — 12
* Author credibility — 10
* On‑page depth (word count, headings) — 10
* Backlink depth (citations & links out) — 8
* Social signals (shares/engagement) — 7
* Structured data/ schema present — 5
* Readability & topical coverage (semantic coverage measured via embeddings) — 10

Normalise to 0–100 and choose top N (e.g., top 5–10) to feed the AI.

---

# 7) MVP scope & roadmap (practical milestone plan)

MVP (4–6 weeks):

1. Minimal keyword expansion (Google suggest + DataForSEO trial) → export KW list.
2. SERP fetcher using DataForSEO or SerpAPI → fetch top 10 URLs per keyword.
3. Article extractor (open-source or Diffbot trial) → extract top article texts.
4. Pushshift integration → collect top Reddit questions for the topic.
5. Simple scoring (date + SERP rank + domain metrics via Moz free checks).
6. Basic AI aggregation (Perplexity/OpenAI) to output 800–1200 word blog draft with title + FAQ (JSON).
7. Simple Next.js site to show the generated draft with metadata.

Phase 2 (scale, reliability):

* Add vector DB, dedup, better authority metrics (Ahrefs/Majestic).
* Add scheduled refresh & incremental updates.
* Add full repurposing generator (tweet threads, TikTok script bullets).
* Add user dashboard + editorial reviews + CMS integration.

---

# 8) Costs & free options

* Free / low-cost:

  * Pushshift (Reddit), StackExchange API, Common Crawl (article corpus), Google Suggest.
  * Open-source article extractors and BeautifulSoup-based scrapers + ScraperAPI for stability.
* Paid (recommended for reliability & scale):

  * DataForSEO (pay-as-you-go pricing, \$50 min). Good for large-scale SERP/keyword data. ([DataForSEO][1])
  * Perplexity / OpenAI (for quality summarization & RAG). Perplexity has an API. ([docs.perplexity.ai][2])
  * Diffbot for clean article extraction (paid) or a robust scraping provider (Zyte).
  * Moz/Ahrefs/Majestic for authoritative metrics.

---

# 9) Security, compliance & ethics

* Respect robots.txt and target sites’ terms. For Quora / Facebook — be cautious; consider using partner datasets or explicit permission.
* Rate-limit scrapers and cache results.
* Add worker retries & backoff to avoid IP blocking.
* Log source provenance and keep raw source for transparency (useful for fact-checking).

---

# 10) Example prompts & RAG strategy (short)

* Retrieval step: "Retrieve top 5 articles (by authority and recency) on \[keyword]. Provide title, publication date, author, and full text. Summarize each in 2–3 bullets."
* LLM system prompt: "You are a senior content editor. Using the supplied sources, produce an SEO-optimized blog post (\~1000–1600 words) with: 1) catchy title (include target keyword), 2) 3 key takeaways, 3) short intro, 4) structured body with H2/H3 headings, 5) 5 FAQs with short answers. ALWAYS cite the 3 most authoritative sources inline in the output JSON."

---

# 11) Practical things you’ll want to build first (priority checklist)

1. Simple keyword expansion pipeline (Google Suggest + DataForSEO).
2. SERP fetch + article extractor (Diffbot or simple parser).
3. Pushshift/StackExchange question fetcher.
4. Small scoring engine (date + SERP rank + domain metric).
5. LLM aggregator: ingest top sources → generate article JSON.
6. Next.js demo site showing generated draft and exporting markdown.

---

# 12) Where I can help next

* I can produce a concrete folder scaffold (Next.js frontend + Node/TS backend) with sample endpoints:

  * /api/keywords → fetch expanded keywords (Google Suggest + DataForSEO stub)
  * /api/sources/fetch → fetch SERP & extract articles (Diffbot or local parser)
  * /api/questions → fetch from Pushshift
  * /api/generate → call LLM with RAG
* Or I can produce the scoring code (TypeScript) and a sample worker implementation using BullMQ + Redis.
* Or I can design the precise LLM prompt + JSON schema for the aggregator (so outputs are immediately consumable).

Which of those would you like me to build first? (I recommend starting with the keyword + SERP fetch + article extraction endpoints as your MVP.)

[1]: https://dataforseo.com/apis/keyword-data-api?utm_source=chatgpt.com "All Data for SEO & PPC Keyword Research - APIs - DataForSEO"
[2]: https://docs.perplexity.ai/?utm_source=chatgpt.com "Perplexity API"
[3]: https://reddit-api.readthedocs.io/?utm_source=chatgpt.com "Pushshift Reddit API v4.0 Documentation — Pushshift 4.0 ..."
[4]: https://docs.diffbot.com/reference/article?utm_source=chatgpt.com "Article - Diffbot Docs"
[5]: https://www.techradar.com/news/best-seo-tool?utm_source=chatgpt.com "Best SEO tool of 2025"
[6]: https://www.scraperapi.com/web-scraping/best-web-scraping-apis/google-serp-api/?utm_source=chatgpt.com "Top 7 Google SERP APIs in 2025 - ScraperAPI"
[7]: https://www.newscatcherapi.com/blog/top-4-free-and-open-ource-news-api-alternatives?utm_source=chatgpt.com "Top 4 Free & Open-Source News API Alternatives - NewsCatcher"

Update:
Okay, I forgot to add that this system also will be integrated with WordPress. It's going to have an image generation capacity. So, that means the final article that will be created, SEO optimized will have the correct metadata. And number two, image generation will be done through HuggingFace API. It provides the needed access to image generation, which is free. So, image generation will basically be free with the correct image size, that's 16 :9 ratio, rather. And all that, also, image will have its proper metadata, so that it will be integrated with the document. So, I need a separate module within that same system that integrates with the WordPress site, where I'm going to be publishing this content with the correct metadata. So, please factor that in as well. And then give me a complete brief. I'm going to have Claude code build everything out for me. So, I need a proper brief, or whatever else from research that you can get for me. I want this to be a system I can run 20-50 minutes on my system. Just feed it the keyword. It comes out with all of this research and things, keywords. Then it finally comes out with an outline that I'm going to approve. Once I approve it, it's going to write content that is humanized. Content that is professional when it needs to be professional. So, there will be different tones and all that. So, you come up with the system. You finalize the system rather. Do research if you have to.

the reply: 
Perfect — thanks for the extra details. I’ve folded WordPress integration and Hugging Face image generation into the design and finished a **complete, developer-ready brief** you can hand to Claude to build. I also researched the most important integration details (Hugging Face image parameters and WordPress REST behavior) and included citations for the load‑bearing pieces so the implementer knows what to expect. ([Hugging Face][1], [Stack Overflow][2], [Yoast developer portal][3], [Rank Math][4])

Below is a single, comprehensive brief. I kept it practical and prescriptive (endpoints, file layout, env vars, prompts, runtime estimates) so Claude can code with minimal follow‑ups.

---

# Final System Brief — Keyword → SEO Blog → WordPress (with HF images)

## Goal (concise)

Single-keyword trigger → produce SEO-optimized blog post (title, takeaways, intro, structured body, FAQs), generate a 16:9 featured image via Hugging Face, attach correct metadata (meta title, meta description, schema/FAQ markup), publish to WordPress via REST API — run locally in **\~20–50 minutes** for typical topics.

---

## High‑level architecture (modules)

1. UI / CLI trigger — enter seed keyword, select tone (professional / casual / persuasive / etc.), set target site.
2. Orchestration / Job queue (Redis + BullMQ) to run each pipeline step.
3. Keyword module — expand keywords & intent classification.
4. Source discovery module — fetch SERP + article extraction + RSS/news crawling.
5. Q\&A module — fetch Reddit (Pushshift), StackExchange, optional Quora (see limitations).
6. Scoring & dedupe — authority scoring, freshness, topical coverage.
7. Vectorize & RAG index — embeddings + vector DB (Qdrant/Pinecone).
8. AI aggregator / writer — produce outline; on approval, produce final draft in chosen tone.
9. Image generation module — Hugging Face Inference API (text-to-image); produce 16:9 image, alt text, and metadata.
10. Post processor — SEO checks, schema/FAQ generation, image processing (resize/crop/metadata, compression).
11. WordPress publisher — upload media to WP REST API, create post, set `featured_media`, and write SEO meta via Yoast/RankMath endpoints (or post meta).
12. Monitoring & logs — job UI, error handling & provenance of sources (store raw sources).

---

## Key integration details / gotchas (research highlights)

* **Hugging Face Inference API** supports text-to-image; some models accept a `target_size` parameter (width/height) to request non-square outputs, but **not all models honor arbitrary sizes**; you must pick a model that supports custom sizes or post-process. See Hugging Face text-to-image docs. ([Hugging Face][1])

  * Community threads show `target_size` usage (e.g., setting width/height to 1280x720), but behavior varies by model — plan for fallback cropping/padding/inpainting. ([Hugging Face][5], [Hugging Face Forums][6])
* **WordPress featured image flow**: upload image to `/wp/v2/media` (POST), then use returned `id` in `featured_media` when creating/updating a post. Using REST API correctly requires authentication (application password or OAuth). Multiple tutorials confirm this flow. ([Stack Overflow][2], [rudrastyh.com][7])
* **SEO meta fields** are plugin-managed (Yoast / Rank Math). Yoast exposes a REST API to read/write SEO metadata for headless scenarios; RankMath has headless support and endpoints but requires enabling headless options in RankMath settings. If plugin endpoints are unavailable, use `meta` fields on posts or call plugin-specific REST endpoints as a fallback. ([Yoast developer portal][3], [Rank Math][4])

---

## Tech stack (recommended)

* Frontend / UI: Next.js (for SSR & SEO preview) — or lightweight React + Vite for local UI.
* Backend: Node.js + TypeScript (NestJS / Fastify / Express).
* Queue: Redis + BullMQ.
* DB: PostgreSQL (metadata) + Qdrant (vector DB) — or Pinecone if preferred.
* Embeddings & LLM: OpenAI embeddings & LLMs OR Perplexity/Claude as you prefer (make the LLM pluggable).
* Image gen: Hugging Face Inference API (server-side calls).
* WordPress: Hosted WP site with application passwords (or JWT plugin), Yoast or RankMath for SEO fields.
* Deployment: Local dev via Docker Compose; production via Vercel (frontend) + Render/Cloud Run for workers.
* Utilities: sharp (node) for resizing/cropping, exiftool or node-exiftool for image metadata, axios for HTTP.

---

## Endpoints & file structure (what to hand to Claude)

Project root: `content-assembler/`

* `apps/api` (Node TS)

  * `src/routes/keywords.ts` — POST `{keyword}` → returns expanded keywords
  * `src/routes/sources/fetch.ts` — POST `{keywordList}` → returns top URLs + extracted HTML/text
  * `src/routes/questions/fetch.ts` — POST `{keyword}` → returns questions (Reddit/SE)
  * `src/routes/generate/outline.ts` — POST `{keyword, tone, length}` → returns outline (title, takeaways, H2/H3)
  * `src/routes/generate/article.ts` — POST `{outline, tone}` → returns final HTML + JSON schema + metadata
  * `src/routes/images/generate.ts` — POST `{prompt, size}` → returns image bytes + alt text + metadata
  * `src/routes/publish/wordpress.ts` — POST `{postPayload}` → uploads media, creates post, sets featured\_media, sets SEO meta
* `apps/worker`

  * `src/jobs/*` — job handlers for each step (fetch, enrich, embed, generate, publish)
* `packages/prompts` — LLM prompt templates (outline + article + tone variants)
* `docker-compose.yml` — Postgres, Redis, Qdrant (or placeholder), api, worker
* `.env.example`

  * `HF_TOKEN`, `DATAFORSEO_KEY`, `OPENAI_KEY` (or `CLAUDE_KEY`), `WP_URL`, `WP_USER`, `WP_APP_PASSWORD`, `POSTGRES_URL`, `REDIS_URL`, `VEC_DB_URL`

---

## Detailed module specs & implementation notes

### 1) Keyword Expansion

* Use DataForSEO (preferred) or SerpAPI + Google Suggest for free fallback.
* Output: CSV/JSON `keyword,search_volume,competition,intent`.
* Runtime estimate: 30s–3 min (API-dependent).

### 2) Article Sourcing

* For each top keyword:

  * Pull SERP (top 10) via DataForSEO / SerpAPI.
  * Fetch URL HTML (respect robots.txt).
  * Extract article text (Readability algorithm or Diffbot). If using Diffbot, you get high-quality extraction; otherwise use `node-readability` / `mercury-parser`.
* Store raw HTML and cleaned text for provenance.
* Runtime estimate: 2–10 min (depending on concurrency & number of URLs).

### 3) Q\&A Sourcing

* Use Pushshift for Reddit queries (keyword in titles/comments) and StackExchange API for technical Qs.
* Group & dedupe by semantic similarity (embeddings).
* Output top 10–20 user questions with upvote counts / timestamps.
* Runtime estimate: 1–3 min.

### 4) Scoring & Ranking

* Apply the authority rubric (weights we defined earlier: DA, SERP position, freshness, author, backlinks, social signals).
* For DA/backlink counts use Moz/Ahrefs (if available) or approximate with domain trust / presence in top results as proxy.
* Normalise and pick top 5 sources for RAG.
* Runtime estimate: 30s–2 min.

### 5) Vectorize & RAG (Retrieval)

* Create embeddings for the top-K paragraphs per source.
* Save to vector DB and use similarity search to fetch supporting passages for the LLM.
* Runtime estimate: 1–10 min (embedding provider dependent).

### 6) Outline generation (first step requiring human approval)

* Prompt the LLM: Provide title options (3) + 3 key takeaways + 3 outline variations (short, medium, long) + list of sources it used (top 3).
* Return a compact UI for you to pick/tweak the title and outline. (This is the human approval gate.)
* Runtime estimate: 30s–2 min.

### 7) Article generation (after approval)

* LLM instructions:

  * Tone: parameterized (professional / casual / sales / technical).
  * Length: 800-2000 words.
  * Structure: Meta title (≤60 chars), meta description (≤155 chars), H1 (keyword included), intro (3–4 lines), key takeaways, H2/H3 body, conclusion, 5 FAQs.
  * JSON output schema (for automated metadata): `{title, metaTitle, metaDesc, slug, h1, html_content, faqs:[{q,a}], images:[{url,alt,width,height,metadata}]}`.
* Include inline attributions to 2–3 top sources in a "References" section (links saved in raw source).
* Runtime estimate: 1–5 min.

### 8) Image generation (Hugging Face)

* Template prompt generator (example):
  `"{title} — hero image for blog article. Style: clean, professional hero header. Aspect: 16:9 (1280x720). Avoid logos/watermarks. Render subject: {short subject phrase}. Include negative prompts: text, watermark, low-res."`
* Call HF Inference API with `model` chosen (choose models that accept `target_size` or support custom sizes). If model ignores `target_size` and returns square, do:

  1. Generate at high-res square (1024/2048).
  2. Use `sharp` to extend canvas to 1280x720 and crop/resize intelligently; optionally run an inpainting pass to fill edges if needed.
* Attach EXIF-like metadata and alt text. Use `node-exiftool` to add metadata locally before upload (optional).
* Runtime estimate: 30s–3 min (model + postprocessing).

(see HF docs for `target_size` parameter and model compatibility). ([Hugging Face][1])

### 9) WordPress publishing

* Steps:

  1. Upload image: `POST /wp-json/wp/v2/media` with the image bytes. On success, take returned `id`.

     * Must include `Content-Disposition: attachment; filename="featured.jpg"` and proper auth. Tutorials confirm this is the correct approach. ([Stack Overflow][2], [rudrastyh.com][7])
  2. Create post: `POST /wp-json/wp/v2/posts` with fields:

     * `title`, `content` (HTML), `status: draft/publish`, `featured_media: <id>`, `excerpt`, `slug`.
  3. Set SEO metadata:

     * If Yoast: call Yoast REST API or write the plugin-specific values (Yoast exposes endpoints). If RankMath: enable headless support and use their endpoints or `meta` fields. If neither available, set `meta` fields on post. ([Yoast developer portal][3], [Rank Math][4])
* Runtime estimate: < 1 min (network dependent).

### 10) Post‑publish checks

* Validate schema/FAQ markup (JSON-LD) is present in post HTML.
* Validate canonical tag, meta title/desc lengths, image alt text.
* Send summary report with sources used and scores for auditability.

---

## LLM prompt templates (copy/paste ready)

I’ll include two: Outline generation and Article generation (short).

**Outline generator (system prompt)**
`System: You are an expert SEO content editor. Given the following supporting sources (titles + snippets + links), produce three SEO title options, three key takeaways, and three outline variants (short/medium/long). Always include target keyword in titles. Return JSON: {titles:[], takeaways:[], outlines:[{type, headings:[] }], sources:[{title,url}]} `

**Article generator (system prompt)**
`System: You are an expert editor and writer. Using these sources (attached as text snippets) and the approved outline, produce a humanized blog post that is SEO-optimized for the keyword "{keyword}". Tone: {tone}. Word count target: {min}-{max}. Output JSON: {metaTitle, metaDescription, slug, h1, html_content, faqs:[{q,a}], references:[{title,url}], images:[{prompt, alt_text, suggested_filename}]}. Use clear headings, include 3 internal link suggestions (based on site structure if provided), and include citations to the 3 most authoritative sources.`

---

## Authority scoring rubric (ready-to-code)

Normalized 0–100:

* Domain authority / backlink proxy — 20
* SERP position — 18
* Freshness (days since published) — 12
* Author credibility (exists? author page) — 10
* Content depth / word count & H2 coverage — 10
* Outbound references & citations — 8
* Social traction (if fetchable) — 7
* Structured data presence — 5
* Semantic coverage (embedding similarity to seed keyword) — 10

Return top N=5 sources for LLM ingest.

---

## Runtime budget (to meet 20–50 minutes on local system)

These are conservative estimations for **one** keyword run; scale up concurrency to fit inside 20–50 minutes for more sources.

* Keyword expansion: 30–90s
* SERP fetch + article extraction (top 10): 2–8 min
* Q\&A sourcing: 30–120s
* Authority scoring: 30–90s
* Embeddings & vector insert: 1–6 min
* Outline generation (LLM): 30–90s
* Article generation (LLM): 1–5 min
* Image generation + postprocess: 30–180s
* WordPress upload & publish: 30–90s

If any step is rate-limited (Hugging Face, DataForSEO, LLM), fallback to smaller `top_k` to reduce latency.

---

## Safety, compliance & operational notes

* Respect robots.txt and target sites’ ToS. Quora & Facebook scraping have restrictions — prefer Pushshift for Reddit and StackExchange API for Q\&A. If scraping is needed, use a scraping provider and throttle.
* Keep source URLs in post metadata for provenance.
* Log LLM tokens and HF image prompts to audit for hallucinations or copyright issues.
* Add a human approval gate (outline) before full article publish.

---

## Deliverables for Claude (what to code)

1. Full Node/TS repo scaffold with endpoints listed in the `apps/api` section.
2. Worker code for each job with retry/backoff and clear logs.
3. `prompts/` module with LLM prompt templates and example usage.
4. Hugging Face image generation module with “model selector” and `target_size` handling + postprocess with `sharp`.
5. WP publisher module: image upload + post create + SEO meta plugin hook (Yoast/RankMath support).
6. Docker Compose for local dev with instructions to run a single keyword job end-to-end.
7. README: env vars, run steps, how to swap LLM or vector DB providers, and limitations.
8. Sample test run: seed keyword `best noise cancelling earbuds 2025` with screenshots of generated outline, article, image, and sample published post.

---

## Next steps (pick one)

* I can export this brief into a polished single-page spec (Markdown or Google Doc) tailored for handing to Claude.
* Or I can produce the exact prompt(s) you’ll give Claude to generate the repository (including file templates & code snippets).
* Or I can build the first two endpoints (keyword expansion + SERP + article extraction) as a working Node example you can run locally.

Which do you want next? I recommend: **give me permission to produce the Claude-ready folder scaffold + the exact "build me" prompt** (I’ll include env var examples, sample responses, and test keyword).

[1]: https://huggingface.co/docs/inference-providers/en/tasks/text-to-image?utm_source=chatgpt.com "Text to Image - Hugging Face"
[2]: https://stackoverflow.com/questions/33103707/wp-rest-api-how-to-upload-featured-image?utm_source=chatgpt.com "WP REST API How to upload featured image? - Stack Overflow"
[3]: https://developer.yoast.com/customization/apis/rest-api/?utm_source=chatgpt.com "Yoast SEO: REST API"
[4]: https://rankmath.com/kb/headless-cms-support/?utm_source=chatgpt.com "How to Enable Headless CMS Support in Rank Math?"
[5]: https://huggingface.co/black-forest-labs/FLUX.1-dev/discussions/258?utm_source=chatgpt.com "API call - black-forest-labs/FLUX.1-dev - Hugging Face"
[6]: https://discuss.huggingface.co/t/how-to-have-custom-output-size-for-inference-api/31868?utm_source=chatgpt.com "How to have custom output size for inference API"
[7]: https://rudrastyh.com/wordpress/upload-featured-image-rest-api.html?utm_source=chatgpt.com "Upload an Image using WordPress REST API - Misha Rudrastyh"
