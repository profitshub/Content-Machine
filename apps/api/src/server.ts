import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from 'dotenv';
import winston from 'winston';

// Load environment variables
config();

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Import routes
import projectRoutes from './routes/projects';
import keywordRoutes from './routes/keywords';
import sourceRoutes from './routes/sources';
import questionRoutes from './routes/questions';
import outlineRoutes from './routes/outlines';
import articleRoutes from './routes/articles';
import imageRoutes from './routes/images';
import publishRoutes from './routes/publish';
import settingsRoutes from './routes/settings';
import publishingRoutes from './routes/publishing';
import keywordResearchRoutes from './routes/keyword-research';
import articleResearchRoutes from './routes/article-research';
import sourceManagementRoutes from './routes/source-management';
import aiConfigurationRoutes from './routes/ai-configuration';
import outlineGenerationRoutes from './routes/outline-generation';
import knowledgeBaseRoutes from './routes/knowledge-base';
import systemRoutes from './routes/system';
import workflowRoutes from './routes/workflows';

const app = express();
const PORT = process.env.API_PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourapp.com'] 
    : ['http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API routes
app.use('/api/projects', projectRoutes);
app.use('/api/keywords', keywordRoutes);
app.use('/api/sources', sourceRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/outlines', outlineRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/publish', publishRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/publishing', publishingRoutes);
app.use('/api/keyword-research', keywordResearchRoutes);
app.use('/api/article-research', articleResearchRoutes);
app.use('/api/source-management', sourceManagementRoutes);
app.use('/api/ai-configuration', aiConfigurationRoutes);
app.use('/api/outline-generation', outlineGenerationRoutes);
app.use('/api/knowledge-base', knowledgeBaseRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/workflows', workflowRoutes);

// Error handling middleware
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled error:', error);
  
  res.status(error.statusCode || 500).json({
    success: false,
    error: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : error.message,
    ...(process.env.NODE_ENV !== 'production' && { stack: error.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 Content Machine API server running on port ${PORT}`);
  logger.info(`📊 Health check: http://localhost:${PORT}/health`);
  
  if (process.env.NODE_ENV === 'development') {
    logger.info(`🔧 Environment: Development`);
    logger.info(`📝 Logs: ./logs/`);
  }
});

export default app;