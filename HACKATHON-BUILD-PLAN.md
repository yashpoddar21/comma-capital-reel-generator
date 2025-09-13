# 🎬 AI Reels Generator - 4-Hour Hackathon Build Plan

**GOAL:** Working demo that converts text → AI voice + AI video → ready-to-post MP4 reels

## 📋 Pre-Build Setup Checklist

### Environment Setup
- [x] Claude API key configured in `.env` 
- [ ] 11 Labs API key: `ELEVENLABS_API_KEY=your_key`
- [ ] Runway API key: `RUNWAY_API_KEY=your_key` 
- [ ] Google API key: `GOOGLE_API_KEY=your_key` (for Gemini)

### Template Analysis Complete ✅
- **Agent Structure:** Multi-agent pipeline with tools
- **Network Pattern:** Agent networks for orchestration  
- **Schema Validation:** Zod schemas for type safety
- **Memory Management:** LibSQL for persistence
- **Tool Integration:** createTool pattern
- **Export System:** Built-in PDF/file generation

---

## ⏰ 4-Hour Build Timeline

### 🕐 HOUR 1: Foundation & Text Chunking (60 min)
**Goal:** Get basic Mastra structure working with text chunking

#### Step 1.1: Copy Template Structure (15 min)
```bash
# Copy key files from template
cp template-reference/src/mastra/index.ts src/mastra/index.ts
cp template-reference/src/mastra/memory-config.ts src/mastra/memory-config.ts
cp -r template-reference/src/mastra/schemas src/mastra/
```

**Test Case:** `npm run dev` starts without errors

#### Step 1.2: Create Reels Schemas (15 min)
Create `src/mastra/schemas/reels-schema.ts`:
```typescript
export const TextChunkSchema = z.object({
  text: z.string().min(10).max(200),
  duration: z.number().min(10).max(30), // seconds
  visualPrompt: z.string(),
  chunkIndex: z.number(),
});

export const ReelsDataSchema = z.object({
  chunks: z.array(TextChunkSchema),
  metadata: z.object({
    totalChunks: z.number(),
    style: z.string().default("cinematic"),
    aspectRatio: z.string().default("9:16"),
  }),
});
```

**Test Case:** Schema imports and validates correctly

#### Step 1.3: Create Text Chunking Agent (20 min)
Create `src/mastra/agents/text-chunking-agent.ts`:
```typescript
import { anthropic } from '@ai-sdk/anthropic';
import { Agent } from '@mastra/core/agent';

export const textChunkingAgent = new Agent({
  name: 'text-chunking-agent',
  description: 'Splits long text into short reel-friendly chunks with visual prompts',
  instructions: `You split long text into 3-4 short chunks (50-80 words each) perfect for 15-30 second reels.

For each chunk:
1. Extract the key point/message
2. Make it conversational and engaging
3. Create a visual prompt describing what should be shown
4. Ensure chunks flow logically

Return JSON only with this structure:
{
  "chunks": [
    {
      "text": "engaging narration text",
      "duration": 20,
      "visualPrompt": "cinematic shot of...",
      "chunkIndex": 1
    }
  ],
  "metadata": {
    "totalChunks": 3,
    "style": "cinematic",
    "aspectRatio": "9:16"
  }
}`,
  model: anthropic('claude-3-5-sonnet-20241022'),
});
```

**Test Case:** Agent generates valid JSON with 3-4 chunks from sample text

#### Step 1.4: Register Agent & Test (10 min)
Update `src/mastra/index.ts`:
```typescript
import { textChunkingAgent } from './agents/text-chunking-agent';

export const mastra = new Mastra({
  agents: { textChunkingAgent },
  // ... other config
});
```

**Test Case:** Playground shows agent, generates chunks from "AI is transforming how we work..."

---

### 🕑 HOUR 2: Voice Generation with 11 Labs (60 min)
**Goal:** Generate MP3 files from text chunks

#### Step 2.1: Create Voice Generation Tool (25 min)
Create `src/mastra/tools/voice-generation-tool.ts`:
```typescript
import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';

export const voiceGenerationTool = createTool({
  id: 'generate-voice',
  description: 'Generate MP3 audio from text using 11 Labs',
  inputSchema: z.object({
    text: z.string(),
    voiceId: z.string().default('21m00Tcm4TlvDq8ikWAM'), // Default voice
    chunkIndex: z.number(),
  }),
  outputSchema: z.object({
    audioPath: z.string(),
    duration: z.number(),
    success: z.boolean(),
  }),
  execute: async ({ context }) => {
    const { text, voiceId, chunkIndex } = context;
    
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': process.env.ELEVENLABS_API_KEY!,
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`11 Labs API error: ${response.statusText}`);
    }

    // Save audio file
    const audioBuffer = await response.arrayBuffer();
    const fileName = `chunk_${chunkIndex}_${Date.now()}.mp3`;
    const audioPath = path.join(process.cwd(), 'generated-audio', fileName);
    
    // Ensure directory exists
    const dir = path.dirname(audioPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    fs.writeFileSync(audioPath, Buffer.from(audioBuffer));

    return {
      audioPath: fileName, // Return relative path
      duration: 20, // Estimate, could use audio analysis
      success: true,
    };
  },
});
```

**Test Case:** Tool generates MP3 file from "Hello world" text

#### Step 2.2: Create Voice Agent (20 min)
Create `src/mastra/agents/voice-agent.ts`:
```typescript
import { anthropic } from '@ai-sdk/anthropic';
import { Agent } from '@mastra/core/agent';
import { voiceGenerationTool } from '../tools/voice-generation-tool';

export const voiceAgent = new Agent({
  name: 'voice-agent',
  description: 'Generates AI voice narration for reel chunks',
  instructions: `Generate high-quality voice narration for video reels.

Your job:
1. Take text chunks and generate MP3 audio files
2. Use appropriate voice settings for engaging content
3. Return the file paths and duration info

Always use the voice generation tool for each chunk.`,
  model: anthropic('claude-3-5-sonnet-20241022'),
  tools: { voiceGenerationTool },
});
```

**Test Case:** Agent uses tool and returns audio file info

#### Step 2.3: Test Voice Pipeline (15 min)
Update main config and test in playground:
```typescript
import { voiceAgent } from './agents/voice-agent';

export const mastra = new Mastra({
  agents: { textChunkingAgent, voiceAgent },
  // ... config
});
```

**Test Case:** Voice agent generates MP3 from chunk text, file exists in `generated-audio/`

---

### 🕒 HOUR 3: Video Generation with Runway (60 min)
**Goal:** Generate MP4 background videos

#### Step 3.1: Create Video Generation Tool (30 min)
Create `src/mastra/tools/video-generation-tool.ts`:
```typescript
import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';

export const videoGenerationTool = createTool({
  id: 'generate-video',
  description: 'Generate MP4 video from visual prompt using Runway',
  inputSchema: z.object({
    visualPrompt: z.string(),
    duration: z.number().min(5).max(30),
    chunkIndex: z.number(),
    aspectRatio: z.string().default('9:16'),
  }),
  outputSchema: z.object({
    videoPath: z.string(),
    success: z.boolean(),
    taskId: z.string().optional(),
  }),
  execute: async ({ context }) => {
    const { visualPrompt, duration, chunkIndex, aspectRatio } = context;
    
    // Step 1: Create generation task
    const createResponse = await fetch('https://api.runwayml.com/v1/image_to_video', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RUNWAY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gen3a_turbo',
        prompt: visualPrompt,
        duration: duration,
        ratio: aspectRatio,
        watermark: false,
      }),
    });

    if (!createResponse.ok) {
      throw new Error(`Runway create error: ${createResponse.statusText}`);
    }

    const createResult = await createResponse.json();
    const taskId = createResult.id;

    // Step 2: Poll for completion (simplified for hackathon)
    let attempts = 0;
    const maxAttempts = 60; // 5 minutes max
    
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5s
      
      const statusResponse = await fetch(`https://api.runwayml.com/v1/tasks/${taskId}`, {
        headers: {
          'Authorization': `Bearer ${process.env.RUNWAY_API_KEY}`,
        },
      });

      const statusResult = await statusResponse.json();
      
      if (statusResult.status === 'SUCCEEDED') {
        // Download video
        const videoUrl = statusResult.output[0];
        const videoResponse = await fetch(videoUrl);
        const videoBuffer = await videoResponse.arrayBuffer();
        
        const fileName = `video_${chunkIndex}_${Date.now()}.mp4`;
        const videoPath = path.join(process.cwd(), 'generated-videos', fileName);
        
        const dir = path.dirname(videoPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        
        fs.writeFileSync(videoPath, Buffer.from(videoBuffer));
        
        return {
          videoPath: fileName,
          success: true,
          taskId,
        };
      } else if (statusResult.status === 'FAILED') {
        throw new Error(`Runway generation failed: ${statusResult.failure_reason}`);
      }
      
      attempts++;
    }
    
    throw new Error('Runway generation timeout');
  },
});
```

**Test Case:** Tool generates MP4 from visual prompt (may take 2-3 minutes)

#### Step 3.2: Create Video Agent (15 min)
Create `src/mastra/agents/video-agent.ts`:
```typescript
import { anthropic } from '@ai-sdk/anthropic';
import { Agent } from '@mastra/core/agent';
import { videoGenerationTool } from '../tools/video-generation-tool';

export const videoAgent = new Agent({
  name: 'video-agent', 
  description: 'Generates AI video backgrounds for reels',
  instructions: `Generate engaging video backgrounds for social media reels.

Your job:
1. Take visual prompts and generate MP4 video files
2. Ensure videos are 9:16 aspect ratio for reels
3. Match video duration to audio duration
4. Return file paths and success status

Always use the video generation tool.`,
  model: anthropic('claude-3-5-sonnet-20241022'),
  tools: { videoGenerationTool },
});
```

**Test Case:** Agent generates video file from "cinematic forest scene" prompt

#### Step 3.3: Test Video Pipeline (15 min)
Register agent and test:
```typescript
import { videoAgent } from './agents/video-agent';

export const mastra = new Mastra({
  agents: { textChunkingAgent, voiceAgent, videoAgent },
  // ... config
});
```

**Test Case:** Video agent creates MP4 file in `generated-videos/`

---

### 🕓 HOUR 4: Integration & Demo (60 min)
**Goal:** Chain agents together and create working demo

#### Step 4.1: Create Agent Network (15 min)
Create `src/mastra/agentnetwork/reels-network.ts`:
```typescript
import { NewAgentNetwork } from '@mastra/core/network/vNext';
import { anthropic } from '@ai-sdk/anthropic';
import { textChunkingAgent } from '../agents/text-chunking-agent';
import { voiceAgent } from '../agents/voice-agent';
import { videoAgent } from '../agents/video-agent';
import { LibSQLStore } from '@mastra/libsql';
import { Memory } from '@mastra/memory';

const networkMemory = new Memory({
  storage: new LibSQLStore({
    url: "file:reels-memory.db",
  }),
});

export const reelsNetwork = new NewAgentNetwork({
  id: 'reels-generator-network',
  name: 'AI Reels Generator Network',
  agents: {
    textChunkingAgent,
    voiceAgent,
    videoAgent,
  },
  model: anthropic('claude-3-5-sonnet-20241022'),
  memory: networkMemory,
  instructions: `You orchestrate the creation of AI-generated reels from text input.

COMPLETE PIPELINE:
1. Use textChunkingAgent to split input text into 3-4 engaging chunks
2. For EACH chunk, use voiceAgent to generate MP3 audio
3. For EACH chunk, use videoAgent to generate MP4 video background  
4. Return all generated file paths

CRITICAL: Process ALL chunks through BOTH voice and video agents.

Example flow:
- Input: "AI is transforming work..."
- textChunkingAgent → 3 chunks with visual prompts
- voiceAgent → 3 MP3 files (chunk_1.mp3, chunk_2.mp3, chunk_3.mp3)
- videoAgent → 3 MP4 files (video_1.mp4, video_2.mp4, video_3.mp4)
- Output: Complete file paths for all audio and video files

ALWAYS complete the full pipeline for ALL chunks.`,
});
```

**Test Case:** Network processes "AI trends" text through all 3 agents

#### Step 4.1b: Create Stitch Agent (15 min)
Create `src/mastra/agents/stitch-agent.ts`:
```typescript
import { anthropic } from '@ai-sdk/anthropic';
import { Agent } from '@mastra/core/agent';
import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';

const stitchTool = createTool({
  id: 'stitch-audio-video',
  description: 'Combine MP3 narration with MP4 background using ffmpeg',
  inputSchema: z.object({
    audioPath: z.string(),
    videoPath: z.string(),
    outputFile: z.string(),
  }),
  outputSchema: z.object({
    stitchedPath: z.string(),
    success: z.boolean(),
  }),
  execute: async ({ context }) => {
    const { audioPath, videoPath, outputFile } = context;
    
    // Ensure output directory exists
    const outputDir = path.join(process.cwd(), 'final-reels');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const fullAudioPath = path.join(process.cwd(), 'generated-audio', audioPath);
    const fullVideoPath = path.join(process.cwd(), 'generated-videos', videoPath);
    const fullOutputPath = path.join(outputDir, outputFile);

    // Use ffmpeg to combine audio and video
    const ffmpegCommand = `ffmpeg -y -i "${fullVideoPath}" -i "${fullAudioPath}" -c:v copy -c:a aac -shortest "${fullOutputPath}"`;
    
    try {
      execSync(ffmpegCommand, { stdio: 'inherit' });
      return { 
        stitchedPath: path.relative(process.cwd(), fullOutputPath), 
        success: true 
      };
    } catch (error) {
      console.error('FFmpeg error:', error);
      return { 
        stitchedPath: '', 
        success: false 
      };
    }
  },
});

export const stitchAgent = new Agent({
  name: 'stitch-agent',
  description: 'Combines audio and video files into final reels',
  instructions: `You combine MP3 audio files with MP4 video files to create final reels.

Your job:
1. Take audio and video file paths
2. Use ffmpeg to stitch them together
3. Output final MP4 reels ready for social media
4. Ensure audio and video are properly synchronized

Always use the stitch tool to combine files.`,
  model: anthropic('claude-3-5-sonnet-20241022'),
  tools: { stitchTool },
});
```

**Test Case:** Stitched file plays correctly with synced audio + video in `final-reels/`

#### Step 4.2: Register Network & Create Export (15 min)
Update main config:
```typescript
import { reelsNetwork } from './agentnetwork/reels-network';
import { stitchAgent } from './agents/stitch-agent';

export const mastra = new Mastra({
  agents: { textChunkingAgent, voiceAgent, videoAgent, stitchAgent },
  vnext_networks: { reelsNetwork },
  // ... config
});

// Export convenience function
export async function generateReelsFromText(text: string) {
  const stream = await reelsNetwork.stream(
    `Create complete reels from this text: "${text}". 
    
    FULL PIPELINE:
    1. Chunk text into 3-4 segments
    2. Generate MP3 audio for each chunk  
    3. Generate MP4 video for each chunk
    4. Stitch each audio+video pair into final MP4 reels
    
    Return paths to final stitched reel files ready for social media.`
  );
  
  let result = '';
  for await (const chunk of stream.textStream) {
    result += chunk;
  }
  
  return result;
}
```

**Test Case:** `generateReelsFromText("AI is changing everything...")` returns final stitched reel paths

#### Step 4.2b: Add Export Agent (10 min)
Create `src/mastra/tools/export-tool.ts`:
```typescript
import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

export const exportTool = createTool({
  id: 'export-reels',
  description: 'Bundle final reels into ZIP for download',
  inputSchema: z.object({
    reelPaths: z.array(z.string()),
    projectName: z.string().default('ai-reels'),
  }),
  outputSchema: z.object({
    zipPath: z.string(),
    downloadUrl: z.string(),
    totalReels: z.number(),
  }),
  execute: async ({ context }) => {
    const { reelPaths, projectName } = context;
    
    const timestamp = new Date().toISOString().slice(0, 10);
    const zipFileName = `${projectName}-${timestamp}.zip`;
    const zipPath = path.join(process.cwd(), 'exports', zipFileName);
    
    // Ensure export directory exists
    const exportDir = path.dirname(zipPath);
    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir, { recursive: true });
    }
    
    // Create ZIP with all reel files
    const fileList = reelPaths.map(p => `"${p}"`).join(' ');
    execSync(`zip -j "${zipPath}" ${fileList}`, { cwd: process.cwd() });
    
    return {
      zipPath: path.relative(process.cwd(), zipPath),
      downloadUrl: `/exports/${zipFileName}`, // For future API
      totalReels: reelPaths.length,
    };
  },
});
```

**Test Case:** Creates downloadable ZIP with all final reel MP4 files

#### Step 4.3: Create Demo Script (15 min)
Create `demo.ts`:
```typescript
import { generateReelsFromText } from './src/mastra';

async function demo() {
  console.log('🎬 Starting AI Reels Generation Demo...');
  
  const sampleText = `
    Artificial Intelligence is revolutionizing the way we work and live. 
    From automating repetitive tasks to generating creative content, AI tools 
    are becoming essential for productivity. The future of work will be a 
    collaboration between humans and AI, where each leverages their unique strengths.
  `;
  
  try {
    const result = await generateReelsFromText(sampleText);
    console.log('✅ Reels Generated!');
    console.log(result);
    
    // List generated files
    console.log('\n📁 Generated Files:');
    const fs = require('fs');
    if (fs.existsSync('generated-audio')) {
      console.log('Audio:', fs.readdirSync('generated-audio'));
    }
    if (fs.existsSync('generated-videos')) {
      console.log('Videos:', fs.readdirSync('generated-videos'));
    }
    if (fs.existsSync('final-reels')) {
      console.log('✅ Final Reels:', fs.readdirSync('final-reels'));
      console.log('🎬 Ready for social media posting!');
    }
  } catch (error) {
    console.error('❌ Demo failed:', error);
  }
}

demo();
```

**Test Case:** `npx tsx demo.ts` completes successfully with final stitched reels in `final-reels/`

#### Step 4.4: Frontend Integration Notes (5 min)
For future Framer frontend integration:
```markdown
➡️ API Endpoints:
- POST /api/reels/generate → starts pipeline, returns jobId
- GET /api/reels/:jobId → polls status, returns progress
- GET /api/reels/:jobId/download → downloads ZIP of final reels

➡️ Framer Integration:
- Upload text → polls `/api/reels/:jobId` → displays reel previews → "Download All" button for ZIP
- Judges can see real-time progress and final video reels
```

---

## 🧪 Testing Strategy

### Unit Tests (Per Hour)
- **Hour 1:** Text chunking produces 3-4 valid chunks
- **Hour 2:** Voice tool creates MP3 files that play
- **Hour 3:** Video tool creates MP4 files that play  
- **Hour 4:** Full pipeline creates matching audio/video pairs

### Integration Test
Final test: Input LinkedIn post → 3 complete stitched MP4 reels ready for posting

### Rollback Plans
- **Hour 1 fails:** Use simpler text splitting (manual chunks)
- **Hour 2 fails:** Use text-to-speech fallback or pre-recorded audio
- **Hour 3 fails:** Use static background videos or images
- **Hour 4 fails:** Show individual components working separately

---

## 🚨 Critical Success Factors

### Must-Have for Demo
1. ✅ Text input → multiple chunks
2. ✅ Each chunk → MP3 audio file
3. ✅ Each chunk → MP4 video file  
4. ✅ Files are playable and correct format
5. ✅ Mastra playground shows working agents

### Nice-to-Have
- Audio/video synchronization
- Advanced visual prompts
- Multiple voice options
- Video effects

### Judge Demo Script
1. **Show input:** "Paste this LinkedIn post about AI trends"
2. **Show processing:** Mastra playground with agent network
3. **Show output:** 3-4 final stitched MP4 reels ready for posting
4. **Play sample:** Complete reel with synced AI voice + AI visuals
5. **Show export:** ZIP download with all reels
6. **Explain scale:** "Transform any text into viral reels in minutes - scales infinitely!"

---

## 📋 Environment Variables Needed

```bash
# .env file
ANTHROPIC_API_KEY=your_claude_key_from_hackathon
ELEVENLABS_API_KEY=your_11labs_key
RUNWAY_API_KEY=your_runway_key
GOOGLE_API_KEY=your_google_key
```

---

## 🎯 Success Metrics

- [ ] Demo completes in under 5 minutes
- [ ] Generates 3+ reels from any text input
- [ ] Audio files are clear and match text
- [ ] Video files are 9:16 aspect ratio
- [ ] All files are downloadable/playable
- [ ] Judges can see the full pipeline working

**This plan prioritizes working functionality over perfect polish - exactly what's needed for a hackathon demo!**
