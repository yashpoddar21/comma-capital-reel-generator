import { createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { voiceGenerationTool } from '../tools/voice-generation-tool';
import { imageGenerationTool } from '../tools/image-generation-tool';
import { videoGenerationTool } from '../tools/video-generation-tool';
import { stitchTool } from '../tools/stitch-tool';

// Create the CLEAN reels workflow that calls tools directly
export const cleanReelsWorkflow = createWorkflow({
  id: 'clean-reels-workflow',
  description: 'AI reels generation pipeline using tools directly (no agent wrappers)',
  inputSchema: z.object({
    text: z.string(),
  }),
  outputSchema: z.object({
    stitchedPath: z.string(),
    success: z.boolean(),
    audioPath: z.string(),
    videoPath: z.string(),
    fileSize: z.number(),
    duration: z.number(),
  }),
})
  // Step 1: Generate voice directly
  .map(async ({ inputData }) => {
    console.log(`🔍 CLEAN WORKFLOW: Starting with input:`, inputData);
    console.log(`🎤 CALLING VOICE TOOL DIRECTLY...`);
    
    // Create engaging 10-15 second script
    const script = `AI is transforming business. Companies using AI are scaling faster than ever. The question is: how quickly can you adapt?`;
    
    const voiceResult = await voiceGenerationTool.execute({
      context: {
        text: script,
        voiceId: '21m00Tcm4TlvDq8ikWAM', // Rachel voice
        stability: 0.5,
        similarityBoost: 0.5,
        chunkIndex: 1,
        outputDir: 'generated-audio'
      },
      runtimeContext: {} // Empty runtime context
    });
    
    console.log(`✅ VOICE TOOL RESULT:`, voiceResult);
    return voiceResult;
  })
  
  // Step 2: Generate image directly  
  .map(async ({ inputData }) => {
    console.log(`🎨 CALLING IMAGE TOOL DIRECTLY...`);
    
    const imageResult = await imageGenerationTool.execute({
      context: {
        visualPrompt: 'Cinematic view of a futuristic office environment with advanced AI technology seamlessly integrated into the workspace, holographic displays showing data analytics and machine learning algorithms, warm blue lighting creating a professional atmosphere, sleek modern furniture and glass surfaces, 9:16 vertical composition perfect for social media, no text overlays or logos',
        ratio: '720:1280',
        chunkIndex: 1,
        outputDir: 'generated-images'
      },
      runtimeContext: {}
    });
    
    console.log(`✅ IMAGE TOOL RESULT:`, imageResult);
    
    return {
      audioPath: inputData.audioPath,
      imagePath: imageResult.imagePath,
      audioResult: inputData,
      imageResult: imageResult
    };
  })
  
  // Step 3: Generate video directly
  .map(async ({ inputData }) => {
    console.log(`🎬 CALLING VIDEO TOOL DIRECTLY...`);
    
    const videoResult = await videoGenerationTool.execute({
      context: {
        imagePath: inputData.imagePath,
        motionPrompt: 'Smooth camera dolly forward, gently revealing depth and layers in the composition, with subtle lighting changes and floating holographic elements creating a dynamic yet professional atmosphere',
        duration: 8,
        aspectRatio: '9:16',
        chunkIndex: 1,
        outputDir: 'generated-videos'
      },
      runtimeContext: {}
    });
    
    console.log(`✅ VIDEO TOOL RESULT:`, videoResult);
    
    return {
      audioPath: inputData.audioPath,
      videoPath: videoResult.videoPath,
      audioResult: inputData.audioResult,
      videoResult: videoResult
    };
  })
  
  // Step 4: Stitch directly
  .map(async ({ inputData }) => {
    console.log(`🎬 CALLING STITCH TOOL DIRECTLY...`);
    console.log(`📁 USING PATHS: audio=${inputData.audioPath}, video=${inputData.videoPath}`);
    
    const stitchResult = await stitchTool.execute({
      context: {
        audioPath: inputData.audioPath,
        videoPath: inputData.videoPath,
        outputFile: `final_reel_${Date.now()}.mp4`,
        chunkIndex: 1,
        outputDir: 'final-reels'
      },
      runtimeContext: {}
    });
    
    console.log(`✅ STITCH TOOL RESULT:`, stitchResult);
    
    return {
      stitchedPath: stitchResult.stitchedPath,
      success: stitchResult.success,
      audioPath: stitchResult.audioPath,
      videoPath: stitchResult.videoPath,
      fileSize: stitchResult.fileSize,
      duration: stitchResult.duration
    };
  })
;
