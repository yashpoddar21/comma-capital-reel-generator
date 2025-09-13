import { generateReel } from '../generate-reel';

export const config = {
  api: {
    bodyParser: true,
    // Increase timeout for video generation
    maxDuration: 300, // 5 minutes (Vercel Pro/Enterprise)
  },
};

// Enable CORS
const allowCors = (fn: any) => async (req: any, res: any) => {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }
  
  return await fn(req, res);
};

async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { text, style } = req.body;

    if (!text) {
      return res.status(400).json({ 
        error: 'Text is required',
        success: false 
      });
    }

    console.log(`🌐 Vercel API: Generating reel for text: "${text.substring(0, 50)}..."`);
    
    // Generate the reel
    const result = await generateReel(text, style);
    
    // Since we can't serve files from Vercel serverless, 
    // we need to upload to a cloud storage (like Vercel Blob)
    // For now, return the result with local paths
    
    return res.status(200).json({
      success: true,
      message: "Reel generated successfully!",
      result: result,
      note: "For production, upload files to cloud storage like Vercel Blob or S3"
    });
    
  } catch (error: any) {
    console.error('🌐 API Error:', error);
    return res.status(500).json({ 
      error: error.message,
      success: false 
    });
  }
}

export default allowCors(handler);
