import { NextApiRequest, NextApiResponse } from 'next';
import { wordpressConnectionsDb } from '../../../../lib/mock-db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    switch (req.method) {
      case 'GET':
        return handleGet(req, res);
      case 'POST':
        return handlePost(req, res);
      default:
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('WordPress connections API error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
}

async function handleGet(req: NextApiRequest, res: NextApiResponse) {
  const connections = wordpressConnectionsDb.getAll();
  return res.status(200).json({
    success: true,
    connections
  });
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  const { siteName, siteUrl, username, applicationPassword } = req.body;

  if (!siteName || !siteUrl || !username || !applicationPassword) {
    return res.status(400).json({
      success: false,
      error: 'All fields are required'
    });
  }

  // Validate URL format
  try {
    new URL(siteUrl);
  } catch {
    return res.status(400).json({
      success: false,
      error: 'Invalid site URL format'
    });
  }

  // Create new connection using the database
  const newConnection = wordpressConnectionsDb.create({
    siteName,
    siteUrl: siteUrl.replace(/\/$/, ''), // Remove trailing slash
    username,
    applicationPassword, // Should be encrypted in production
    status: 'connected',
    lastSync: new Date().toISOString(),
    postsPublished: 0,
    connectionMethod: 'rest_api',
    capabilities: ['publish_posts', 'edit_posts', 'upload_files']
  });

  return res.status(201).json({
    success: true,
    connection: newConnection
  });
}