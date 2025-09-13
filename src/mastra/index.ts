
import { Mastra } from '@mastra/core';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { registerApiRoute } from '@mastra/core/server';
import { textChunkingAgent } from './agents/text-chunking-agent';
import { voiceAgent } from './agents/voice-agent';
import { imageAgent } from './agents/image-agent';
import { videoAgent } from './agents/video-agent';
import { stitchAgent } from './agents/stitch-agent';
import { reelsWorkflow } from './workflows/reels-workflow';
import { fixedReelsWorkflow } from './workflows/fixed-reels-workflow';
import { properReelsWorkflow } from './workflows/proper-reels-workflow';
import { cleanReelsWorkflow } from './workflows/clean-reels-workflow';
import { testReelsWorkflow } from './workflows/test-reels-workflow';
import 'dotenv/config';
import fs from 'fs';
import path from 'path';

// Create shared storage for all memory instances
const sharedStorage = new LibSQLStore({
  url: "file:mastra-memory.db",
});

export const mastra = new Mastra({
  agents: {
    textChunkingAgent,
    voiceAgent,
    imageAgent,
    videoAgent,
    stitchAgent,
  },
  workflows: {
    reelsWorkflow,
    fixedReelsWorkflow,
    properReelsWorkflow,
    cleanReelsWorkflow,
    testReelsWorkflow,
  },
  storage: sharedStorage, // Enable shared storage for memory
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
  server: {
    port: 3000,
    cors: {
      origin: "*", // Allow all origins for demo
      allowMethods: ["GET", "POST", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization"],
    },
    apiRoutes: [
      // Main reels generation endpoint
      registerApiRoute("/generate-reel", {
        method: "POST",
        handler: async (c) => {
          try {
            const { text, style } = await c.req.json();
            
            if (!text) {
              return c.json({ error: "Text is required" }, 400);
            }

            console.log(`🌐 API: Generating reel for text: "${text.substring(0, 50)}..." with style: ${style || 'auto'}`);
            
            // Use the existing function that handles the workflow properly
            const result = await generateReelsFromText(text, style);
            
            // Extract the video path from the result
            let videoPath = null;
            
            try {
              // Try to parse the nested result structure
              if (result && typeof result === 'object' && 'result' in result) {
                const parsedResult = JSON.parse((result as any).result);
                if (parsedResult && parsedResult.text) {
                  const finalResult = JSON.parse(parsedResult.text);
                  videoPath = finalResult.stitchedPath;
                }
              }
            } catch (e) {
              console.log('Could not parse nested result, trying fallback');
            }
            
            // Fallback: Check for the final_reel.mp4 file
            if (!videoPath) {
              const fs = await import('fs');
              const finalReelPath = '/Users/yashpoddar/comma-capital-reels-generator/.mastra/output/final-reels/final_reel.mp4';
              
              if (fs.existsSync(finalReelPath)) {
                videoPath = finalReelPath;
                console.log('Found video at fallback path:', videoPath);
              }
            }
            
            if (!videoPath) {
              return c.json({ 
                error: "Failed to find generated video", 
                success: false 
              }, 500);
            }
            
            // Extract just the filename
            const filename = path.basename(videoPath);
            const videoUrl = `/files/${filename}`;
            
            return c.json({
              success: true,
              message: "Reel generated successfully!",
              videoUrl: videoUrl
            });
            
          } catch (error: any) {
            console.error('🌐 API Error:', error);
            return c.json({ 
              error: error.message,
              success: false 
            }, 500);
          }
        },
      }),
      
      // Serve video files
      registerApiRoute("/files/:filename", {
        method: "GET",
        handler: async (c) => {
          try {
            const filename = c.req.param('filename');
            
            // Try multiple possible file locations
            const possiblePaths = [
              path.join(process.cwd(), 'final-reels', filename),
              path.join(process.cwd(), '../../final-reels', filename),
              path.join(process.cwd(), '.mastra/output/final-reels', filename),
              path.join(process.cwd(), '../../.mastra/output/final-reels', filename),
            ];
            
            let filePath = null;
            for (const testPath of possiblePaths) {
              if (fs.existsSync(testPath)) {
                filePath = testPath;
                break;
              }
            }
            
            if (!filePath) {
              return c.json({ error: 'File not found' }, 404);
            }
            
            const fileBuffer = fs.readFileSync(filePath);
            const mimeType = filename.endsWith('.mp4') ? 'video/mp4' : 'application/octet-stream';
            
            return new Response(fileBuffer, {
              headers: {
                'Content-Type': mimeType,
                'Content-Length': fileBuffer.length.toString(),
              },
            });
            
          } catch (error: any) {
            return c.json({ error: error.message }, 500);
          }
        },
      }),
      
      // Health check endpoint
      registerApiRoute("/health", {
        method: "GET",
        handler: async (c) => {
          return c.json({
            status: "healthy",
            timestamp: Date.now(),
            message: "AI Reels Generator API is running!"
          });
        },
      }),
      
      // Serve frontend
      registerApiRoute("/", {
        method: "GET",
        handler: async (c) => {
          const fs = await import('fs');
          // Use absolute path to ensure we find the file
          const frontendPath = '/Users/yashpoddar/comma-capital-reels-generator/frontend/index.html';
          
          try {
            const html = fs.readFileSync(frontendPath, 'utf-8');
            return c.html(html);
          } catch (error) {
            console.error('Error reading frontend file:', error);
            return c.text('Error loading frontend', 500);
          }
        },
      }),
    ],
  },
});

// Export schemas for type safety
export * from './schemas/reels-schema';

// Export memory configuration
export * from './memory-config';

// Export style system
export * from './styles';

// Export convenience function for complete pipeline
export async function generateReelsFromText(text: string, style?: string) {
  console.log('🎬 Starting PROPER SINGLE REEL workflow pipeline...');
  console.log(`📝 Input text: "${text.substring(0, 100)}..."`);
  if (style) {
    console.log(`🎨 Visual style: ${style}`);
  }
  console.log(`🎯 CREDIT SAFETY: This will generate exactly 1 audio + 1 image + 1 video + 1 final reel`);
  console.log(`✨ PROPER APPROACH: Using agents with getStepResult() for structured data access`);
  
  try {
    console.log(`🔄 Creating PROPER workflow run...`);
    const run = await properReelsWorkflow.createRunAsync();
    
    console.log(`🚀 Starting PROPER workflow execution...`);
    const result = await run.start({
      inputData: { text, style }
    });
    
    console.log('✅ PROPER Pipeline completed successfully!');
    console.log(`📊 Final result type:`, typeof result);
    console.log(`📊 Final result keys:`, typeof result === 'object' ? Object.keys(result) : 'N/A');
    return result;
    
  } catch (error: any) {
    console.error('❌ PROPER Pipeline failed:', error);
    console.error('❌ Error type:', typeof error);
    console.error('❌ Error message:', error.message);
    throw error;
  }
}

// Export test function that only generates voice and image (no video)
export async function testGenerateReels(text: string, style?: string) {
  console.log('🧪 Starting TEST workflow (voice + image only)...');
  console.log(`📝 Input text: "${text.substring(0, 100)}..."`);
  if (style) {
    console.log(`🎨 Visual style: ${style}`);
  }
  console.log(`💰 COST SAVINGS: This will only generate audio + image (no video/stitch)`);
  console.log(`✨ Perfect for testing styles and prompts`);
  
  try {
    console.log(`🔄 Creating TEST workflow run...`);
    const run = await testReelsWorkflow.createRunAsync();
    
    console.log(`🚀 Starting TEST workflow execution...`);
    const result = await run.start({
      inputData: { text, style }
    });
    
    console.log('✅ TEST workflow completed successfully!');
    console.log(`📊 Result:`, result);
    return result;
    
  } catch (error: any) {
    console.error('❌ TEST workflow failed:', error);
    console.error('❌ Error type:', typeof error);
    console.error('❌ Error message:', error.message);
    throw error;
  }
}
