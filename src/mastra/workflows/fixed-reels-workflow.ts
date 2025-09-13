import { createWorkflow, createStep } from '@mastra/core/workflows';
import { z } from 'zod';
import { voiceAgent } from '../agents/voice-agent';
import { imageAgent } from '../agents/image-agent';
import { videoAgent } from '../agents/video-agent';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

// Step 1: Voice Generation
const voiceGenerationStep = createStep(voiceAgent);

// Step 2: Image Generation 
const imageGenerationStep = createStep(imageAgent);

// Step 3: Video Generation (from image)
const videoGenerationStep = createStep(videoAgent);

// Helper function to find the latest generated file
function findLatestFile(directory: string, pattern: string): string | null {
  try {
    const fullDir = path.join(process.cwd(), directory);
    if (!fs.existsSync(fullDir)) return null;
    
    const files = fs.readdirSync(fullDir)
      .filter(file => file.includes(pattern))
      .map(file => ({
        name: file,
        path: path.join(fullDir, file),
        mtime: fs.statSync(path.join(fullDir, file)).mtime
      }))
      .sort((a, b) => b.mtime.getTime() - a.mtime.getTime());
    
    return files.length > 0 ? files[0].path : null;
  } catch (error) {
    console.error(`Error finding latest file in ${directory}:`, error);
    return null;
  }
}

// Create the main reels workflow
export const fixedReelsWorkflow = createWorkflow({
  id: 'fixed-reels-workflow',
  description: 'AI reels generation pipeline with fixed file path handling',
  inputSchema: z.object({
    text: z.string(),
  }),
  outputSchema: z.object({
    result: z.string(),
  }),
})
  // Convert input text to agent prompt format
  .map(async ({ inputData }) => {
    console.log(`🔍 FIXED WORKFLOW: Starting with input:`, inputData);
    return {
      prompt: `Create a single 10-15 second reel from this text: ${inputData.text}`
    };
  })
  // Step 1: Generate voice narration
  .then(voiceGenerationStep)
  .map(async ({ inputData }) => {
    console.log(`🔍 FIXED WORKFLOW: Voice step completed`);
    
    // Find the latest audio file
    const audioPath = findLatestFile('generated-audio', 'single_reel_');
    console.log(`🎤 FOUND AUDIO FILE: ${audioPath}`);
    
    return {
      prompt: `Create a single engaging 9:16 background image for this voice narration`,
      audioPath: audioPath
    };
  })
  // Step 2: Generate background image
  .then(imageGenerationStep)
  .map(async ({ inputData }) => {
    console.log(`🔍 FIXED WORKFLOW: Image step completed`);
    
    // Find the latest image and latest audio (since inputData doesn't carry it forward)
    const imagePath = findLatestFile('generated-images', 'single_reel_image_');
    const audioPath = findLatestFile('generated-audio', 'single_reel_');
    console.log(`🎨 FOUND IMAGE FILE: ${imagePath}`);
    console.log(`🎤 FOUND AUDIO FILE: ${audioPath}`);
    
    return {
      prompt: `Animate the generated image into a smooth video`,
      imagePath: imagePath,
      audioPath: audioPath
    };
  })
  // Step 3: Generate video from image
  .then(videoGenerationStep)
  .map(async ({ inputData }) => {
    console.log(`🔍 FIXED WORKFLOW: Video step completed`);
    
    // Find the latest video and latest audio
    const videoPath = findLatestFile('generated-videos', 'single_reel_video_');
    const audioPath = findLatestFile('generated-audio', 'single_reel_');
    console.log(`🎬 FOUND VIDEO FILE: ${videoPath}`);
    console.log(`🎤 FOUND AUDIO FILE: ${audioPath}`);
    
    if (!audioPath || !videoPath) {
      throw new Error(`Missing required files: audio=${audioPath}, video=${videoPath}`);
    }
    
    // Now stitch directly using ffmpeg
    console.log(`🎬 STITCHING DIRECTLY WITH FFMPEG...`);
    
    const outputFile = `final_reel_${Date.now()}.mp4`;
    const outputDir = 'final-reels';
    const fullOutputDir = path.join(process.cwd(), outputDir);
    
    // Create output directory if it doesn't exist
    if (!fs.existsSync(fullOutputDir)) {
      fs.mkdirSync(fullOutputDir, { recursive: true });
    }
    
    const stitchedPath = path.join(fullOutputDir, outputFile);
    
    console.log(`🎬 Stitching files...`);
    console.log(`🎤 Audio: ${path.basename(audioPath)}`);
    console.log(`🎥 Video: ${path.basename(videoPath)}`);
    console.log(`🎯 Output: ${outputFile}`);
    
    // Use ffmpeg to combine audio and video
    const ffmpegCommand = [
      'ffmpeg',
      '-y', // Overwrite output file
      '-i', `"${videoPath}"`, // Video input
      '-i', `"${audioPath}"`, // Audio input
      '-c:v', 'copy', // Copy video stream
      '-c:a', 'aac', // Encode audio as AAC
      '-shortest', // Use shortest duration
      '-avoid_negative_ts', 'make_zero', // Handle timing issues
      `"${stitchedPath}"` // Output file
    ].join(' ');

    console.log(`📝 Command: ${ffmpegCommand}`);

    let stitchResult;
    
    try {
      execSync(ffmpegCommand, { 
        stdio: 'pipe', // Capture output
        timeout: 30000 // 30 second timeout
      });
      
      // Verify output file was created
      if (!fs.existsSync(stitchedPath)) {
        throw new Error('FFmpeg completed but output file was not created');
      }

      const stats = fs.statSync(stitchedPath);
      const fileSize = stats.size;
      const fileSizeMB = (fileSize / (1024 * 1024)).toFixed(2);

      console.log(`✅ Stitched reel created: ${outputFile}`);
      console.log(`📊 Size: ${fileSizeMB} MB`);

      stitchResult = {
        stitchedPath: stitchedPath,
        success: true,
        chunkIndex: 1,
        audioPath: audioPath,
        videoPath: videoPath,
        fileSize: fileSize,
        duration: 10 // Estimated
      };
      
      console.log(`✅ STITCH COMPLETED:`, stitchResult);
    } catch (error: any) {
      console.error(`❌ FFmpeg failed:`, error.message);
      stitchResult = {
        stitchedPath: '',
        success: false,
        chunkIndex: 1,
        audioPath: audioPath,
        videoPath: videoPath,
        fileSize: 0,
        duration: 0,
        error: error.message
      };
    }
    
    return {
      result: JSON.stringify(stitchResult)
    };
  })
;
