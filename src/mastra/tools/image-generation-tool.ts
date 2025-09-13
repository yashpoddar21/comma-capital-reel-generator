import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import RunwayML, { TaskFailedError } from '@runwayml/sdk';
import fs from 'fs';
import path from 'path';
import axios from 'axios';

export const imageGenerationTool = createTool({
  id: 'runway-image-generation',
  description: 'Generate AI images using Runway ML textToImage for video backgrounds',
  inputSchema: z.object({
    visualPrompt: z.string().min(10).max(1000).describe('Visual prompt for generating the image'),
    ratio: z.string().default('720:1280').describe('Image ratio (720:1280 for 9:16 aspect ratio)'),
    chunkIndex: z.number().describe('Chunk index for file naming'),
    outputDir: z.string().default('generated-images').describe('Output directory for image files'),
    seed: z.number().optional().describe('Seed for reproducible generation'),
  }),
  outputSchema: z.object({
    imagePath: z.string().describe('Path to generated image file'),
    success: z.boolean().describe('Whether generation succeeded'),
    taskId: z.string().describe('Runway task ID for tracking'),
    imageUrl: z.string().describe('Runway generated image URL'),
    chunkIndex: z.number().describe('Corresponding chunk index'),
    fileSize: z.number().optional().describe('File size in bytes if downloaded'),
  }),
  execute: async ({ context }) => {
    const { 
      visualPrompt, 
      ratio,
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
      console.log(`🔍 DEBUG: Image tool starting with params:`, {
        visualPrompt: visualPrompt?.substring(0, 100) + '...',
        ratio,
        chunkIndex,
        outputDir,
        seed
      });

      // Create output directory if it doesn't exist
      const fullOutputDir = path.join(process.cwd(), outputDir);
      if (!fs.existsSync(fullOutputDir)) {
        fs.mkdirSync(fullOutputDir, { recursive: true });
      }

      console.log(`🎨 Generating image for single reel...`);
      console.log(`📝 Prompt: "${visualPrompt.substring(0, 60)}..."`);
      console.log(`📐 Ratio: ${ratio}`);

      // Initialize Runway client
      const client = new RunwayML({
        apiKey: apiKey,
        baseURL: 'https://api.dev.runwayml.com',
      });

      console.log(`🔄 Starting image generation with Runway gen4_image...`);

      let task;
      try {
        console.log(`🔍 DEBUG: Calling textToImage.create with:`, {
          model: 'gen4_image',
          promptText: visualPrompt.substring(0, 100) + '...',
          ratio: ratio,
        });
        
        task = await client.textToImage
          .create({
            model: 'gen4_image',
            promptText: visualPrompt,
            ratio: ratio as '720:1280' | '1280:720' | '1360:768',
            ...(seed && { seed })
          })
          .waitForTaskOutput();
        
        console.log(`🔍 DEBUG: Image generation completed:`, task);
      } catch (apiError: any) {
        console.error(`❌ DEBUG: API Error:`, apiError);
        console.error(`❌ DEBUG: Error type:`, typeof apiError);
        console.error(`❌ DEBUG: Error message:`, apiError.message);
        console.error(`❌ DEBUG: Full error object:`, JSON.stringify(apiError, null, 2));
        throw apiError;
      }

      console.log(`✅ Image generation completed!`);
      console.log(`📊 Task ID: ${task.id}`);
      
      // Get the image URL from the task output
      const imageUrl = task.output?.[0];
      if (!imageUrl) {
        throw new Error('No image URL received from Runway');
      }

      // Download the generated image
      const filename = `single_reel_image_${Date.now()}.png`;
      const imagePath = path.join(fullOutputDir, filename);

      console.log(`⬇️ Downloading image: ${filename}`);

      const downloadResponse = await axios({
        method: 'GET',
        url: imageUrl,
        responseType: 'stream',
        timeout: 60000, // 1 minute for download
      });

      // Save image file
      const writer = fs.createWriteStream(imagePath);
      downloadResponse.data.pipe(writer);

      await new Promise<void>((resolve, reject) => {
        writer.on('finish', () => resolve());
        writer.on('error', reject);
      });

      // Get file stats
      const stats = fs.statSync(imagePath);
      const fileSize = stats.size;

      console.log(`✅ Image saved: ${filename} (${fileSize} bytes)`);

      return {
        imagePath: imagePath,
        success: true,
        taskId: task.id,
        imageUrl: imageUrl,
        chunkIndex: chunkIndex,
        fileSize: fileSize,
      };

    } catch (error: any) {
      console.error(`❌ DEBUG: Image generation failed for chunk ${chunkIndex}:`, error.message);
      console.error('❌ DEBUG: Full error object:', error);
      console.error('❌ DEBUG: Error type:', typeof error);
      console.error('❌ DEBUG: Error constructor:', error.constructor.name);
      console.error('❌ DEBUG: Error stack:', error.stack);
      
      // Handle specific Runway SDK errors
      if (error instanceof TaskFailedError) {
        console.error('❌ DEBUG: TaskFailedError details:', JSON.stringify(error.taskDetails, null, 2));
        // Don't throw - return placeholder for debugging
        return {
          imagePath: 'failed_image_path.png',
          success: false,
          taskId: 'task_failed',
          imageUrl: '',
          chunkIndex: chunkIndex,
          fileSize: 0,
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
        imagePath: '',
        success: false,
        taskId: '',
        imageUrl: '',
        chunkIndex: chunkIndex,
        fileSize: 0,
      };
    }
  },
});
