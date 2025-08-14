# Content Machine Setup Guide

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Method 1: Run setup script (Windows)
setup.bat

# Method 2: Manual installation
npm install
cd apps/api && npm install
cd ../worker && npm install  
cd ../web && npm install
cd ../..
```

### 2. Configure Environment

```bash
# Copy environment template
copy .env.example .env

# Edit .env with your API keys
notepad .env
```

### 3. Start the System

```bash
# Start infrastructure (PostgreSQL, Redis, Qdrant)
npm run docker:up

# Start development servers
npm run dev
```

### 4. Access the Interface

- **Web App**: http://localhost:3000
- **API Server**: http://localhost:3001
- **Settings**: http://localhost:3000/settings

## ⚙️ Professional Settings Interface

The new settings interface provides:

### **Connection Management**
- **Visual connection cards** with real-time status
- **Test connections** before using them
- **Secure credential storage** (encrypted in production)
- **Error diagnostics** with helpful messages

### **Supported Integrations**

#### **WordPress** (Publishing)
- Site URL, Username, App Password
- Automatic post creation with SEO metadata
- Featured image upload and attachment
- Yoast/RankMath SEO field integration

#### **OpenAI** (Content Generation)
- API key management
- Model selection (GPT-3.5, GPT-4, GPT-4 Turbo)
- Usage tracking and rate limiting

#### **Perplexity AI** (Alternative AI)
- API key configuration  
- Model selection with web search capabilities
- Fallback option for content generation

#### **Hugging Face** (Image Generation)
- Free API token setup
- Model selection for text-to-image
- 16:9 image processing pipeline

#### **DataForSEO** (Premium SERP Data)
- Login credentials management
- Sandbox vs Live environment selection
- Professional keyword and SERP analytics

#### **Moz** (SEO Metrics)
- Access ID and Secret Key
- Domain Authority and backlink data
- SEO scoring integration

### **Security Features**
- **Password masking** in forms
- **Connection testing** before saving
- **Error handling** with user-friendly messages
- **Credential validation** on input

## 🔧 System Architecture Updates

### **Settings Storage**
- In-memory for development
- Database persistence for production
- Encrypted credential storage
- Audit logging for changes

### **Connection Testing**
- **Real API calls** to validate credentials
- **Timeout handling** for slow responses
- **Error categorization** (auth, network, API limits)
- **Status caching** to avoid repeated tests

### **UI/UX Improvements**
- **Professional design** following modern practices
- **Responsive layout** for all screen sizes
- **Loading states** and progress indicators
- **Toast notifications** for actions
- **Keyboard shortcuts** for power users

## 📱 Usage Workflow

### **First-Time Setup**
1. Open http://localhost:3000/settings
2. Configure at minimum:
   - **OpenAI** (for content generation)
   - **Hugging Face** (for image generation)
   - **WordPress** (for publishing)
3. Test each connection to ensure they work
4. Return to main page to create projects

### **API Connection Priorities**
- **Essential**: OpenAI/Perplexity + HuggingFace + WordPress
- **Enhanced**: DataForSEO (better SERP data)
- **Professional**: Moz (domain authority scoring)

### **Connection Status Monitoring**
- **Green indicator**: All systems operational
- **Yellow indicator**: Partial connectivity
- **Red indicator**: Critical services down

## 🎨 Design Principles

### **Professional Grade Interface**
- **Clean, modern design** with consistent spacing
- **Intuitive iconography** for quick recognition
- **Status-driven colors** (green=good, red=error, yellow=warning)
- **Responsive grid layouts** for different screen sizes

### **User Experience Focus**
- **Minimal clicks** to complete tasks
- **Clear error messages** with actionable advice
- **Progressive disclosure** of advanced features
- **Contextual help** and tooltips

### **Best Practices Implementation**
- **Secure credential handling** with masked inputs
- **Real-time validation** with instant feedback
- **Graceful error recovery** with fallback options
- **Performance optimization** with connection pooling

## 🔍 Troubleshooting

### **Common Setup Issues**

**"Connection test failed"**
- Check API key format and validity
- Verify network connectivity
- Review firewall settings
- Check API usage limits

**"WordPress authentication failed"**
- Ensure REST API is enabled
- Create Application Password (not regular password)
- Check user permissions for post creation

**"Settings not saving"**
- Verify form validation passes
- Check browser console for errors
- Ensure API server is running

### **Performance Tips**
- Test connections during setup, not before each use
- Use sandbox endpoints for development
- Monitor API usage to avoid rate limits
- Cache connection status for better UX

## 🚀 Production Deployment

### **Security Checklist**
- [ ] Enable HTTPS for all connections
- [ ] Use environment variables for secrets
- [ ] Implement proper authentication
- [ ] Set up SSL certificates
- [ ] Configure firewall rules

### **Monitoring Setup**
- [ ] API endpoint health checks
- [ ] Connection status monitoring
- [ ] Error rate alerting
- [ ] Performance metrics tracking

The professional settings interface transforms Content Machine from a developer tool into a **enterprise-ready application** with proper credential management, connection testing, and user-friendly configuration.