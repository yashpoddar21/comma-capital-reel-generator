import { createWorkflow, createStep } from '@mastra/core/workflows';
import { z } from 'zod';
import { voiceAgent } from '../agents/voice-agent';
import { imageAgent } from '../agents/image-agent';
import { videoAgent } from '../agents/video-agent';
import { stitchAgent } from '../agents/stitch-agent';

// Step 1: Voice Generation
const voiceGenerationStep = createStep(voiceAgent);

// Step 2: Image Generation 
const imageGenerationStep = createStep(imageAgent);

// Step 3: Video Generation (from image)
const videoGenerationStep = createStep(videoAgent);

// Step 4: Stitch Audio and Video
const stitchStep = createStep(stitchAgent);

// Create the main reels workflow
export const reelsWorkflow = createWorkflow({
  id: 'reels-workflow',
  description: 'AI reels generation pipeline: Text → Voice → Image → Video → Final Reel',
  inputSchema: z.object({
    text: z.string(),
  }),
  outputSchema: z.object({
    result: z.string(),
  }),
})
  // Convert input text to agent prompt format
  .map(async ({ inputData }) => {
    console.log(`🔍 WORKFLOW DEBUG: Starting with input:`, inputData);
    console.log(`🎯 SINGLE REEL MODE: Ensuring only 1 voice, 1 image, 1 video generation`);
    return {
      prompt: `Create a single 10-15 second reel from this text: ${inputData.text}`
    };
  })
  // Step 1: Generate voice narration
  .then(voiceGenerationStep)
  .map(async ({ inputData }) => {
    console.log(`🔍 WORKFLOW DEBUG: Voice step completed, output:`, typeof inputData === 'object' ? Object.keys(inputData) : typeof inputData);
    console.log(`🎤 VOICE RESULT PREVIEW:`, typeof inputData === 'object' && 'audioPath' in inputData ? `Audio file: ${inputData.audioPath}` : 'No audioPath found');
    
    // Store audioPath for later use in stitching
    const audioPath = typeof inputData === 'object' && 'audioPath' in inputData ? inputData.audioPath : null;
    console.log(`📁 STORING AUDIO PATH: ${audioPath}`);
    
    return {
      prompt: `Create a single engaging 9:16 background image for this voice narration: ${typeof inputData === 'object' && 'text' in inputData ? inputData.text : JSON.stringify(inputData)}`,
      audioPath: audioPath // Pass audioPath forward
    };
  })
  // Step 2: Generate background image
  .then(imageGenerationStep)
  .map(async ({ inputData }) => {
    console.log(`🔍 WORKFLOW DEBUG: Image step completed, output:`, typeof inputData === 'object' ? Object.keys(inputData) : typeof inputData);
    console.log(`🎨 IMAGE RESULT PREVIEW:`, typeof inputData === 'object' && 'imagePath' in inputData ? `Image file: ${inputData.imagePath}` : 'No imagePath found');
    
    // Extract imagePath and carry forward audioPath
    const imagePath = typeof inputData === 'object' && 'imagePath' in inputData ? inputData.imagePath : null;
    const audioPath = typeof inputData === 'object' && 'audioPath' in inputData ? inputData.audioPath : null;
    console.log(`📁 STORING IMAGE PATH: ${imagePath}`);
    console.log(`📁 CARRYING AUDIO PATH: ${audioPath}`);
    
    return {
      prompt: `Animate the generated image into a smooth video: ${typeof inputData === 'object' ? JSON.stringify(inputData) : inputData}`,
      imagePath: imagePath,
      audioPath: audioPath // Carry forward audioPath
    };
  })
  // Step 3: Generate video from image
  .then(videoGenerationStep)
  .map(async ({ inputData }) => {
    console.log(`🔍 WORKFLOW DEBUG: Video step completed, output:`, typeof inputData === 'object' ? Object.keys(inputData) : typeof inputData);
    console.log(`🎬 VIDEO RESULT PREVIEW:`, typeof inputData === 'object' && 'videoPath' in inputData ? `Video file: ${inputData.videoPath}` : 'No videoPath found');
    
    // Extract videoPath and carry forward audioPath
    const videoPath = typeof inputData === 'object' && 'videoPath' in inputData ? inputData.videoPath : null;
    const audioPath = typeof inputData === 'object' && 'audioPath' in inputData ? inputData.audioPath : null;
    console.log(`📁 FINAL VIDEO PATH: ${videoPath}`);
    console.log(`📁 FINAL AUDIO PATH: ${audioPath}`);
    
    return {
      prompt: `Combine the audio and video files into a final reel using these paths: audio=${audioPath}, video=${videoPath}`,
      audioPath: audioPath,
      videoPath: videoPath
    };
  })
  // Step 4: Stitch audio and video together
  .then(stitchStep)
  .map(async ({ inputData }) => {
    console.log(`🔍 WORKFLOW DEBUG: Stitch step completed, final output:`, typeof inputData === 'object' ? Object.keys(inputData) : typeof inputData);
    console.log(`🎯 FINAL RESULT:`, inputData);
    return {
      result: typeof inputData === 'string' ? inputData : JSON.stringify(inputData)
    };
  })
  .commit();
