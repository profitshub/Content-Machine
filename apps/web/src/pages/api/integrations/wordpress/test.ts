import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log('WordPress test API called:', req.method, req.body);

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { siteUrl, username, applicationPassword } = req.body;
    
    console.log('Received data:', { siteUrl, username, hasPassword: !!applicationPassword });

    if (!siteUrl || !username || !applicationPassword) {
      return res.status(400).json({
        success: false,
        error: `Missing required fields. Received: siteUrl=${!!siteUrl}, username=${!!username}, applicationPassword=${!!applicationPassword}`
      });
    }

    // Validate URL format
    let baseUrl: string;
    try {
      const url = new URL(siteUrl);
      baseUrl = `${url.protocol}//${url.host}`;
    } catch {
      return res.status(400).json({
        success: false,
        error: 'Invalid site URL format'
      });
    }

    // For now, let's do a simple validation without actually testing the WordPress connection
    // This will help us debug the API route first
    
    console.log('About to test WordPress connection to:', baseUrl);
    
    // Simple mock test for development
    if (siteUrl.includes('example.com') || siteUrl.includes('test.com')) {
      return res.status(400).json({
        success: false,
        error: 'Please use a real WordPress site URL for testing'
      });
    }

    // Mock successful response for now
    return res.status(200).json({
      success: true,
      message: 'Connection test successful (mock)',
      user: {
        id: 1,
        name: username,
        email: `${username}@example.com`,
        roles: ['administrator'],
        capabilities: ['publish_posts', 'edit_posts', 'upload_files']
      },
      siteInfo: {
        url: baseUrl,
        restApiAvailable: true
      }
    });

  } catch (error) {
    console.error('WordPress connection test error:', error);
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return res.status(400).json({
        success: false,
        error: 'Cannot connect to the WordPress site. Please check the URL and try again.'
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Connection test failed. Please try again.'
    });
  }
}