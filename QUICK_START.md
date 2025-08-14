# 🚀 Quick Start Guide - No Docker Required

## Immediate Setup (5 minutes)

### 1. Run Local Setup
```bash
# Run the local setup script
setup-local.bat

# OR manually:
npm install
npm install cross-env --save-dev
```

### 2. Configure API Keys
Edit `.env` file with minimum required keys:

```bash
# Essential APIs (Get free keys)
OPENAI_API_KEY=sk-your_openai_key_here
HUGGINGFACE_API_KEY=hf_your_hugging_face_token

# WordPress Publishing (Your blog)
WP_URL=https://yourblog.com
WP_USERNAME=your_wp_username
WP_APP_PASSWORD=your_wp_application_password

# Development settings (leave as-is)
NODE_ENV=development
DATABASE_URL=sqlite:./dev.db
REDIS_URL=memory://localhost
```

### 3. Start the System
```bash
# Start all services (no Docker needed)
npm run dev:local
```

### 4. Access Your System
- **Web Interface**: http://localhost:3000
- **API Server**: http://localhost:3001

## 📋 Getting Your API Keys

### **OpenAI** (Content Generation)
1. Go to: https://platform.openai.com/api-keys
2. Sign up/login
3. Create new API key
4. You get $5 free credit

### **Hugging Face** (Image Generation) 
1. Go to: https://huggingface.co/settings/tokens
2. Sign up/login  
3. Create new token with "Read" access
4. 1000 free images per month

### **WordPress** (Publishing)
1. Go to your WP Admin → Users → Your Profile
2. Scroll to "Application Passwords"
3. Create new application password
4. Use your username + this password (not your regular password)

## 🎯 First Test

1. Open http://localhost:3000
2. Go to Settings → Configure your API connections
3. Test each connection (green = working)
4. Create your first project with keyword: "best coffee makers"
5. Watch the magic happen!

## ⚡ Local vs Docker Differences

### **Local Development** (Current Setup)
- ✅ **Instant startup** - no Docker installation needed
- ✅ **All features work** - complete functionality
- ✅ **In-memory storage** - data persists during session
- ⚠️ **Data resets** when you restart the system

### **Docker Production** (Optional)
- ✅ **Persistent database** - PostgreSQL with permanent storage
- ✅ **Redis job queue** - professional background processing  
- ✅ **Vector database** - Qdrant for advanced search
- ⚠️ **Requires Docker** installation

## 🔧 Local Development Features

**What Works:**
- ✅ Keyword research and expansion
- ✅ Article sourcing from SERP/Reddit/StackExchange
- ✅ AI content generation with outline approval
- ✅ Hugging Face image generation
- ✅ WordPress publishing with SEO metadata
- ✅ Project-based organization
- ✅ Publishing history dashboard
- ✅ Professional settings interface

**Temporary Limitations:**
- 🔄 Data resets when restarting (use Docker for persistence)
- 🔄 In-memory job processing (no Redis queue)

## 🚨 Troubleshooting

### **"Module not found" errors**
```bash
# Install missing dependencies
npm install
cd apps/api && npm install
cd ../worker && npm install
cd ../web && npm install
```

### **"Port already in use"**
```bash
# Kill processes using the ports
taskkill /f /im node.exe
# Then restart: npm run dev:local
```

### **API connection failures**
- Check your `.env` file has correct API keys
- Verify API keys are valid (not expired)
- Test connections in Settings page

### **WordPress publishing issues**
- Use Application Password, not regular password
- Ensure WordPress REST API is enabled
- Check WP_URL format: `https://yourblog.com` (no trailing slash)

## 📊 What You Get

This local setup gives you a **fully functional content machine**:

1. **Professional Interface** - Project management, settings, history
2. **Complete Workflow** - Keyword → Research → Outline → Content → Publish
3. **Free-First Approach** - Prioritizes free APIs, premium as fallbacks
4. **Publishing Integration** - Direct WordPress publishing with SEO
5. **Project Organization** - Each keyword research is isolated
6. **Performance Tracking** - Publishing history with analytics

## 🎉 Ready to Create Content!

Your Content Machine is now ready to transform any keyword into a complete, SEO-optimized blog post with featured images, automatically published to WordPress.

**Start with any keyword and watch the entire pipeline work its magic!**

---

*Once you're comfortable with the system, consider installing Docker for permanent data storage and enhanced performance.*