
import { Mastra } from '@mastra/core';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { textChunkingAgent } from './agents/text-chunking-agent';
import { voiceAgent } from './agents/voice-agent';
import { imageAgent } from './agents/image-agent';
import { videoAgent } from './agents/video-agent';
import { stitchAgent } from './agents/stitch-agent';
import { reelsWorkflow } from './workflows/reels-workflow';
import { fixedReelsWorkflow } from './workflows/fixed-reels-workflow';
import { properReelsWorkflow } from './workflows/proper-reels-workflow';
import { cleanReelsWorkflow } from './workflows/clean-reels-workflow';
import 'dotenv/config';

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
  },
  storage: sharedStorage, // Enable shared storage for memory
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
});

// Export schemas for type safety
export * from './schemas/reels-schema';

// Export memory configuration
export * from './memory-config';

// Export convenience function for complete pipeline
export async function generateReelsFromText(text: string) {
  console.log('🎬 Starting PROPER SINGLE REEL workflow pipeline...');
  console.log(`📝 Input text: "${text.substring(0, 100)}..."`);
  console.log(`🎯 CREDIT SAFETY: This will generate exactly 1 audio + 1 image + 1 video + 1 final reel`);
  console.log(`✨ PROPER APPROACH: Using agents with getStepResult() for structured data access`);
  
  try {
    console.log(`🔄 Creating PROPER workflow run...`);
    const run = await properReelsWorkflow.createRunAsync();
    
    console.log(`🚀 Starting PROPER workflow execution...`);
    const result = await run.start({
      inputData: { text }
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
