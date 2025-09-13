# Frontend Integration Guide

## Quick Start

Your AI Reel Generator API is ready! Here's how to connect your frontend:

### 1. Start the Mastra Server

```bash
npm run dev
```

This starts the server at `http://localhost:3000` with these endpoints:

- **POST** `/generate-reel` - Generate a reel from text
- **GET** `/files/:filename` - Get generated video files
- **GET** `/health` - Health check

### 2. Frontend Code Example

```javascript
// Function to generate a reel
async function generateReel(text, style) {
  try {
    // Show loading state
    setLoading(true);
    
    // Call the API
    const response = await fetch('http://localhost:3000/generate-reel', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        text: text,
        style: style // Optional - will auto-detect if not provided
      }),
    });

    const data = await response.json();
    
    if (data.success) {
      // Video URL is ready!
      console.log('Video URL:', data.videoUrl);
      
      // Display the video
      const videoElement = document.createElement('video');
      videoElement.src = data.videoUrl;
      videoElement.controls = true;
      videoElement.style.width = '360px';
      videoElement.style.height = '640px';
      document.body.appendChild(videoElement);
    } else {
      console.error('Generation failed:', data.error);
    }
  } catch (error) {
    console.error('Request failed:', error);
  } finally {
    setLoading(false);
  }
}

// Example usage
generateReel("The future of AI is here", "Cyberpunk");
```

### 3. React Component Example

```jsx
import React, { useState } from 'react';

function ReelGenerator() {
  const [text, setText] = useState('');
  const [style, setStyle] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');

  const availableStyles = [
    'Cinematic', 'Anime', 'Cyberpunk', 'Fantasy', 
    'Photorealistic', 'Watercolor', 'Comic Book', 
    'Noir', 'Minimalist', 'Retro 80s', 'Studio Ghibli', 
    'Abstract', 'Steampunk', 'Documentary', 'Pixar'
  ];

  const handleGenerate = async () => {
    setLoading(true);
    setVideoUrl('');

    try {
      const response = await fetch('http://localhost:3000/generate-reel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, style }),
      });

      const data = await response.json();
      
      if (data.success && data.videoUrl) {
        setVideoUrl(data.videoUrl);
      } else {
        alert('Generation failed: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      alert('Request failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>AI Reel Generator</h1>
      
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter your text here..."
        style={{ width: '100%', height: '100px', marginBottom: '10px' }}
      />
      
      <select 
        value={style} 
        onChange={(e) => setStyle(e.target.value)}
        style={{ width: '100%', marginBottom: '10px' }}
      >
        <option value="">Auto-detect style</option>
        {availableStyles.map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      
      <button 
        onClick={handleGenerate} 
        disabled={loading || !text}
        style={{ width: '100%', padding: '10px' }}
      >
        {loading ? 'Generating... (1-2 minutes)' : 'Generate Reel'}
      </button>
      
      {videoUrl && (
        <div style={{ marginTop: '20px' }}>
          <h3>Your Reel is Ready!</h3>
          <video 
            src={videoUrl} 
            controls 
            style={{ width: '100%', maxWidth: '360px' }}
          />
        </div>
      )}
    </div>
  );
}

export default ReelGenerator;
```

## API Details

### Generate Reel Endpoint

**POST** `/generate-reel`

Request:
```json
{
  "text": "Your text prompt here",
  "style": "Cyberpunk" // Optional - auto-detects if not provided
}
```

Response:
```json
{
  "success": true,
  "message": "Reel generated successfully!",
  "videoUrl": "http://localhost:3000/files/reel_cyberpunk_1234567890.mp4",
  "result": { /* detailed generation info */ }
}
```

### Available Styles

- **Cinematic** - Hollywood movie quality
- **Anime** - Japanese animation style
- **Cyberpunk** - Futuristic neon aesthetics
- **Fantasy** - Magical and mythical
- **Photorealistic** - Ultra-realistic
- **Watercolor** - Soft artistic paintings
- **Comic Book** - Bold graphic novel style
- **Noir** - Dark dramatic atmosphere
- **Minimalist** - Clean and simple
- **Retro 80s** - Nostalgic synthwave
- **Studio Ghibli** - Whimsical hand-drawn
- **Abstract** - Artistic and conceptual
- **Steampunk** - Victorian sci-fi
- **Documentary** - Realistic journalism
- **Pixar** - 3D animated charm

## Important Notes

1. **Generation Time**: Takes 60-90 seconds per reel
2. **CORS**: Already enabled for all origins
3. **File Format**: MP4 video, 9:16 aspect ratio (perfect for social media)
4. **Duration**: 7-12 seconds per reel

## Testing

1. Check if server is running:
```bash
curl http://localhost:3000/health
```

2. Generate a test reel:
```bash
curl -X POST http://localhost:3000/generate-reel \
  -H "Content-Type: application/json" \
  -d '{"text": "Test reel generation"}'
```

## Hackathon Demo Tips

1. **Pre-generate Examples**: Have 2-3 pre-generated reels ready to show instantly
2. **Show Style Variety**: Demo same text with different styles
3. **Highlight Speed**: ~1 minute for professional-quality content
4. **Mobile Ready**: 9:16 format perfect for TikTok/Instagram Reels

## Troubleshooting

- **CORS Issues**: Server already has CORS enabled for all origins
- **Timeout**: Generation can take 60-90 seconds, ensure frontend doesn't timeout
- **Port Conflicts**: Server runs on port 3000, change in `src/mastra/index.ts` if needed
