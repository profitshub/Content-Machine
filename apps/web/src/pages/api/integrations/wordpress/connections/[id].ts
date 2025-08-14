import { NextApiRequest, NextApiResponse } from 'next';
import { wordpressConnectionsDb } from '../../../../../lib/mock-db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log('DELETE API called with:', req.method, req.query);
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, error: 'Connection ID is required' });
  }

  try {
    switch (req.method) {
      case 'DELETE':
        return handleDelete(id, res);
      case 'PUT':
        return handlePut(id, req, res);
      default:
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('WordPress connection API error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error', details: error.message });
  }
}

async function handleDelete(id: string, res: NextApiResponse) {
  console.log('Attempting to delete connection with ID:', id);
  
  try {
    const deleted = wordpressConnectionsDb.delete(id);
    console.log('Delete result:', deleted);
    
    if (!deleted) {
      console.log('Connection not found for ID:', id);
      return res.status(404).json({ success: false, error: 'Connection not found' });
    }

    console.log('Connection deleted successfully');
    return res.status(200).json({
      success: true,
      message: 'Connection removed successfully'
    });
  } catch (error) {
    console.error('Error in handleDelete:', error);
    throw error;
  }
}

async function handlePut(id: string, req: NextApiRequest, res: NextApiResponse) {
  const { siteName, siteUrl, username, applicationPassword } = req.body;

  if (!siteName || !siteUrl || !username || !applicationPassword) {
    return res.status(400).json({
      success: false,
      error: 'All fields are required'
    });
  }

  // Update the connection
  const updatedConnection = wordpressConnectionsDb.update(id, {
    siteName,
    siteUrl: siteUrl.replace(/\/$/, ''),
    username,
    applicationPassword // Should be encrypted in production
  });

  if (!updatedConnection) {
    return res.status(404).json({ success: false, error: 'Connection not found' });
  }

  return res.status(200).json({
    success: true,
    connection: updatedConnection
  });
}