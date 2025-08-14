import { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log('Test API called:', req.method);
  res.status(200).json({ success: true, message: 'API is working', method: req.method });
}