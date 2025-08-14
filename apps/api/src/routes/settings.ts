import express from 'express';
import { z } from 'zod';
import { APIResponse } from '../types';
import { logger } from '../utils/logger';
import { wordpressService } from '../services/wordpressService';
import { localDb } from '../services/localDbService';
import axios from 'axios';

const router = express.Router();

// Use local database service for development
const useLocalDb = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('sqlite');

// Connection validation schemas
const connectionSchemas = {
  wordpress: z.object({
    url: z.string().url(),
    username: z.string().min(1),
    appPassword: z.string().min(1)
  }),
  openai: z.object({
    apiKey: z.string().min(1),
    model: z.enum(['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'])
  }),
  perplexity: z.object({
    apiKey: z.string().min(1),
    model: z.string().min(1)
  }),
  huggingface: z.object({
    apiKey: z.string().min(1),
    defaultModel: z.string().min(1)
  }),
  dataforseo: z.object({
    login: z.string().min(1),
    password: z.string().min(1),
    endpoint: z.enum(['live', 'sandbox'])
  }),
  moz: z.object({
    accessId: z.string().min(1),
    secretKey: z.string().min(1)
  })
};

/**
 * GET /api/settings/connections - List all connections
 */
router.get('/connections', async (req, res) => {
  try {
    const connections = useLocalDb ? await localDb.getConnections() : [];
    
    // Don't expose sensitive data
    const sanitizedConnections = connections.map(conn => ({
      id: conn.id,
      type: conn.type,
      title: getConnectionTitle(conn.type),
      description: getConnectionDescription(conn.type),
      status: conn.status || 'disconnected',
      lastTested: conn.lastTested,
      config: {}, // Don't send actual config data
      errorMessage: conn.errorMessage
    }));

    const response: APIResponse = {
      success: true,
      data: sanitizedConnections
    };

    res.json(response);
  } catch (error) {
    logger.error('List connections error:', error);
    res.status(500).json({ success: false, error: 'Failed to list connections' });
  }
});

/**
 * POST /api/settings/connections - Create new connection
 */
router.post('/connections', async (req, res) => {
  try {
    const { type, config } = req.body;

    if (!connectionSchemas[type as keyof typeof connectionSchemas]) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid connection type' 
      });
    }

    // Validate config data
    const schema = connectionSchemas[type as keyof typeof connectionSchemas];
    const validatedConfig = schema.parse(config);

    const newConnection = {
      id: `${type}_${Date.now()}`,
      type,
      title: getConnectionTitle(type),
      description: getConnectionDescription(type),
      config: validatedConfig,
      status: 'disconnected',
      createdAt: new Date().toISOString()
    };

    if (useLocalDb) {
      await localDb.createConnection(newConnection);
    }

    logger.info(`Created new ${type} connection`);

    const response: APIResponse = {
      success: true,
      data: { id: newConnection.id },
      message: 'Connection created successfully'
    };

    res.status(201).json(response);
  } catch (error) {
    logger.error('Create connection error:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors
      });
    }

    res.status(500).json({ success: false, error: 'Failed to create connection' });
  }
});

/**
 * PUT /api/settings/connections/:id - Update connection
 */
router.put('/connections/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { config } = req.body;

    const connections = useLocalDb ? await localDb.getConnections() : [];
    const connection = connections.find((conn: any) => conn.id === id);
    
    if (!connection) {
      return res.status(404).json({ 
        success: false, 
        error: 'Connection not found' 
      });
    }

    const schema = connectionSchemas[connection.type as keyof typeof connectionSchemas];
    const validatedConfig = schema.parse(config);

    if (useLocalDb) {
      await localDb.updateConnection(id, {
        config: validatedConfig,
        status: 'disconnected', // Reset status when config changes
        updatedAt: new Date().toISOString()
      });
    }

    logger.info(`Updated ${connection.type} connection`);

    res.json({ success: true, message: 'Connection updated successfully' });
  } catch (error) {
    logger.error('Update connection error:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors
      });
    }

    res.status(500).json({ success: false, error: 'Failed to update connection' });
  }
});

/**
 * DELETE /api/settings/connections/:id - Delete connection
 */
router.delete('/connections/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const connections = useLocalDb ? await localDb.getConnections() : [];
    const connection = connections.find((conn: any) => conn.id === id);
    
    if (!connection) {
      return res.status(404).json({ 
        success: false, 
        error: 'Connection not found' 
      });
    }

    if (useLocalDb) {
      await localDb.deleteConnection(id);
    }

    logger.info(`Deleted ${connection.type} connection`);

    res.json({ success: true, message: 'Connection deleted successfully' });
  } catch (error) {
    logger.error('Delete connection error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete connection' });
  }
});

/**
 * POST /api/settings/connections/:id/test - Test connection
 */
router.post('/connections/:id/test', async (req, res) => {
  try {
    const { id } = req.params;

    const connections = useLocalDb ? await localDb.getConnections() : [];
    const connection = connections.find((conn: any) => conn.id === id);
    if (!connection) {
      return res.status(404).json({ 
        success: false, 
        error: 'Connection not found' 
      });
    }

    let testResult: { success: boolean; error?: string } = { success: false };

    // Test based on connection type
    switch (connection.type) {
      case 'wordpress':
        testResult = await testWordPressConnection(connection.config);
        break;
      case 'openai':
        testResult = await testOpenAIConnection(connection.config);
        break;
      case 'perplexity':
        testResult = await testPerplexityConnection(connection.config);
        break;
      case 'huggingface':
        testResult = await testHuggingFaceConnection(connection.config);
        break;
      case 'dataforseo':
        testResult = await testDataForSEOConnection(connection.config);
        break;
      case 'moz':
        testResult = await testMozConnection(connection.config);
        break;
      default:
        testResult = { success: false, error: 'Unknown connection type' };
    }

    // Update connection status
    if (useLocalDb) {
      await localDb.updateConnection(id, {
        status: testResult.success ? 'connected' : 'error',
        lastTested: new Date().toISOString(),
        errorMessage: testResult.error
      });
    }

    if (testResult.success) {
      res.json({ success: true, message: 'Connection test successful' });
    } else {
      res.status(400).json({ success: false, error: testResult.error });
    }

  } catch (error) {
    logger.error('Test connection error:', error);
    res.status(500).json({ success: false, error: 'Connection test failed' });
  }
});

// Helper functions
function getConnectionTitle(type: string): string {
  const titles: Record<string, string> = {
    wordpress: 'WordPress',
    openai: 'OpenAI',
    perplexity: 'Perplexity AI',
    huggingface: 'Hugging Face',
    dataforseo: 'DataForSEO',
    moz: 'Moz'
  };
  return titles[type] || type;
}

function getConnectionDescription(type: string): string {
  const descriptions: Record<string, string> = {
    wordpress: 'Connect to your WordPress site for automated publishing',
    openai: 'AI content generation and text processing',
    perplexity: 'Alternative AI provider with web search capabilities',
    huggingface: 'Free AI image generation and model hosting',
    dataforseo: 'Professional SERP and keyword data (Premium)',
    moz: 'Domain Authority and SEO metrics (Premium)'
  };
  return descriptions[type] || '';
}

// Connection test functions
async function testWordPressConnection(config: any): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await axios.get(`${config.url}/wp-json/wp/v2/posts`, {
      auth: {
        username: config.username,
        password: config.appPassword
      },
      params: { per_page: 1 },
      timeout: 10000
    });

    return { success: response.status === 200 };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.response?.status === 401 
        ? 'Authentication failed - check username and app password'
        : error.message || 'Connection failed'
    };
  }
}

async function testOpenAIConnection(config: any): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: config.model,
      messages: [{ role: 'user', content: 'Test' }],
      max_tokens: 5
    }, {
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    return { success: response.status === 200 };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.response?.status === 401 
        ? 'Invalid API key'
        : error.message || 'Connection failed'
    };
  }
}

async function testPerplexityConnection(config: any): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await axios.post('https://api.perplexity.ai/chat/completions', {
      model: config.model,
      messages: [{ role: 'user', content: 'Test' }],
      max_tokens: 5
    }, {
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    return { success: response.status === 200 };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.response?.status === 401 
        ? 'Invalid API key'
        : error.message || 'Connection failed'
    };
  }
}

async function testHuggingFaceConnection(config: any): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await axios.post(`https://api-inference.huggingface.co/models/${config.defaultModel}`, {
      inputs: 'test image generation'
    }, {
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
      },
      timeout: 30000,
      responseType: 'arraybuffer'
    });

    return { success: response.status === 200 };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.response?.status === 401 
        ? 'Invalid API token'
        : error.message || 'Connection failed'
    };
  }
}

async function testDataForSEOConnection(config: any): Promise<{ success: boolean; error?: string }> {
  try {
    const auth = Buffer.from(`${config.login}:${config.password}`).toString('base64');
    const baseUrl = config.endpoint === 'sandbox' 
      ? 'https://sandbox.dataforseo.com' 
      : 'https://api.dataforseo.com';
    
    const response = await axios.get(`${baseUrl}/v3/user`, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    return { success: response.status === 200 };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.response?.status === 401 
        ? 'Invalid login credentials'
        : error.message || 'Connection failed'
    };
  }
}

async function testMozConnection(config: any): Promise<{ success: boolean; error?: string }> {
  try {
    const expires = Math.floor(Date.now() / 1000) + 300;
    const stringToSign = `${config.accessId}\n${expires}`;
    const signature = require('crypto')
      .createHmac('sha1', config.secretKey)
      .update(stringToSign)
      .digest('base64');

    const response = await axios.get('https://lsapi.seomoz.com/v2/url_metrics', {
      params: { targets: ['example.com'] },
      headers: {
        'Authorization': `Basic ${Buffer.from(`${config.accessId}:${signature}`).toString('base64')}`
      },
      timeout: 10000
    });

    return { success: response.status === 200 };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.response?.status === 401 
        ? 'Invalid access credentials'
        : error.message || 'Connection failed'
    };
  }
}

export default router;