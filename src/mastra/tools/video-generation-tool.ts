import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import RunwayML, { TaskFailedError } from '@runwayml/sdk';
import fs from 'fs';
import path from 'path';
import axios from 'axios';

export const videoGenerationTool = createTool({
  id: 'runway-video-generation',
  description: 'Generate AI videos using Runway ML image-to-video API for reel backgrounds',
  inputSchema: z.object({
    imagePath: z.string().describe('URL or path to the input image for video generation'),
    motionPrompt: z.string().min(5).max(500).describe('Motion prompt describing how the image should animate'),
    duration: z.number().min(5).max(12).default(12).describe('Video duration in seconds (max 12)'),
    aspectRatio: z.string().default('9:16').describe('Video aspect ratio (9:16 for reels)'),
    chunkIndex: z.number().describe('Chunk index for file naming'),
    outputDir: z.string().default('generated-videos').describe('Output directory for video files'),
    seed: z.number().optional().describe('Seed for reproducible generation'),
  }),
  outputSchema: z.object({
    videoPath: z.string().describe('Path to generated MP4 file'),
    success: z.boolean().describe('Whether generation succeeded'),
    taskId: z.string().describe('Runway task ID for tracking'),
    chunkIndex: z.number().describe('Corresponding chunk index'),
    duration: z.number().describe('Actual video duration'),
    fileSize: z.number().optional().describe('File size in bytes if downloaded'),
  }),
  execute: async ({ context }) => {
    const { 
      imagePath,
      motionPrompt, 
      duration, 
      aspectRatio, 
      chunkIndex, 
      outputDir,
      seed 
    } = context;

    // Validate API key
    const apiKey = process.env.RUNWAY_API_KEY;
    if (!apiKey) {
      throw new Error('RUNWAY_API_KEY environment variable is required');
    }

    try {
      console.log(`🔍 DEBUG: Video tool starting with params:`, {
        imagePath,
        motionPrompt: motionPrompt?.substring(0, 100) + '...',
        duration,
        aspectRatio,
        chunkIndex,
        outputDir
      });

      // Validate input image exists (should be local file path)
      if (!fs.existsSync(imagePath)) {
        throw new Error(`Input image not found: ${imagePath}`);
      }

      // Convert local image to base64 data URI for Runway
      console.log(`🔄 Converting image to base64 data URI...`);
      const imageBuffer = fs.readFileSync(imagePath);
      const imageExtension = path.extname(imagePath).toLowerCase();
      const mimeType = imageExtension === '.png' ? 'image/png' : 'image/jpeg';
      const base64Image = imageBuffer.toString('base64');
      const dataUri = `data:${mimeType};base64,${base64Image}`;
      
      console.log(`✅ Image converted to data URI (${Math.round(base64Image.length / 1024)}KB)`);

      // Create output directory if it doesn't exist
      const fullOutputDir = path.join(process.cwd(), outputDir);
      if (!fs.existsSync(fullOutputDir)) {
        fs.mkdirSync(fullOutputDir, { recursive: true });
      }

      console.log(`🎬 Generating video for single reel...`);
      console.log(`🖼️ Input image: ${path.basename(imagePath)} → data URI`);
      console.log(`📝 Motion: "${motionPrompt.substring(0, 60)}..."`);
      console.log(`⏱️ Duration: ${duration}s, Aspect: ${aspectRatio}`);

      // Initialize Runway client with correct base URL
      const client = new RunwayML({
        apiKey: apiKey,
        baseURL: 'https://api.dev.runwayml.com',
      });

      // Convert aspect ratio to Runway format
      let ratio: '720:1280' | '1280:720' = '720:1280'; // Default vertical for reels
      if (aspectRatio === '16:9') {
        ratio = '1280:720';
      }

      // Use requested duration (default 12 seconds for standard reels)
      const validDuration = duration;

      console.log(`🔄 Starting generation with gen4_turbo model (image-to-video)...`);

      console.log(`🎬 Using image-to-video generation...`);
      console.log(`🔍 DEBUG: Available client methods:`, Object.getOwnPropertyNames(client));
      console.log(`🔍 DEBUG: Looking for imageToVideo method:`, typeof client.imageToVideo);

      let task;
      try {
        // Generate video using image-to-video (cost-effective)
        console.log(`🔍 DEBUG: Calling imageToVideo.create with:`, {
          model: 'gen4_turbo',
          promptImage: `data:${mimeType};base64,[${Math.round(base64Image.length / 1024)}KB]`,
          promptText: motionPrompt.substring(0, 100) + '...',
          ratio: ratio,
        });
        
        task = await client.imageToVideo
          .create({
            model: 'gen4_turbo',
            promptImage: dataUri,
            promptText: motionPrompt,
            ratio: ratio,
          })
          .waitForTaskOutput();
          
        console.log(`🔍 DEBUG: Task completed:`, task);
      } catch (apiError: any) {
        console.error(`❌ DEBUG: API Error:`, apiError);
        console.error(`❌ DEBUG: Error type:`, typeof apiError);
        console.error(`❌ DEBUG: Error message:`, apiError.message);
        console.error(`❌ DEBUG: Full error object:`, JSON.stringify(apiError, null, 2));
        throw apiError;
      }

      console.log(`✅ Video generation completed!`);
      console.log(`📊 Task ID: ${task.id}`);

      // Get the video URL from the task output
      const videoUrl = task.output?.[0];
      if (!videoUrl) {
        throw new Error('No video output received from Runway');
      }

      // Download the generated video
      const filename = `single_reel_video_${Date.now()}.mp4`;
      const videoPath = path.join(fullOutputDir, filename);

      console.log(`⬇️ Downloading video: ${filename}`);

      const downloadResponse = await axios({
        method: 'GET',
        url: videoUrl,
        responseType: 'stream',
        timeout: 120000, // 2 minutes for download
      });

      // Save video file
      const writer = fs.createWriteStream(videoPath);
      downloadResponse.data.pipe(writer);

      await new Promise<void>((resolve, reject) => {
        writer.on('finish', () => resolve());
        writer.on('error', reject);
      });

      // Get file stats
      const stats = fs.statSync(videoPath);
      const fileSize = stats.size;

      console.log(`✅ Video saved: ${filename} (${fileSize} bytes)`);

      return {
        videoPath: videoPath,
        success: true,
        taskId: task.id,
        chunkIndex: chunkIndex,
        duration: duration, // Use original duration parameter
        fileSize: fileSize,
      };

    } catch (error: any) {
      console.error(`❌ DEBUG: Video generation failed for chunk ${chunkIndex}:`, error.message);
      console.error('❌ DEBUG: Full error object:', error);
      console.error('❌ DEBUG: Error type:', typeof error);
      console.error('❌ DEBUG: Error constructor:', error.constructor.name);
      console.error('❌ DEBUG: Error stack:', error.stack);
      
      // Handle specific Runway SDK errors
      if (error instanceof TaskFailedError) {
        console.error('❌ DEBUG: TaskFailedError details:', JSON.stringify(error.taskDetails, null, 2));
        // Don't throw - return placeholder for debugging
        return {
          videoPath: 'failed_video_path.mp4',
          success: false,
          duration: duration || 12,
          fileSize: 0,
          taskId: 'task_failed',
          chunkIndex: chunkIndex
        };
      }
      
      // Handle API key or credit issues
      if (error.message?.includes('401') || error.message?.includes('unauthorized')) {
        throw new Error('Invalid Runway API key. Check RUNWAY_API_KEY environment variable.');
      } else if (error.message?.includes('402') || error.message?.includes('credits')) {
        throw new Error('Runway API credits exhausted. Please add more credits to your account.');
      } else if (error.message?.includes('429')) {
        throw new Error('Runway API rate limit exceeded. Please wait and try again.');
      }

      // Return failed result instead of throwing for graceful handling
      return {
        videoPath: '',
        success: false,
        taskId: '',
        chunkIndex: chunkIndex,
        duration: duration || 8, // Default duration
        fileSize: 0,
      };
    }
  },
});
