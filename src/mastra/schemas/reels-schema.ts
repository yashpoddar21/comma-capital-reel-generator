import { z } from 'zod';

// Text chunk schema for individual reel segments
export const TextChunkSchema = z.object({
  text: z.string().min(10).max(200).describe('Engaging narration text for the reel'),
  duration: z.number().min(10).max(30).describe('Target duration in seconds'),
  visualPrompt: z.string().min(20).describe('Detailed visual prompt for video generation'),
  chunkIndex: z.number().min(1).describe('Sequential chunk number'),
});

// Voice generation result schema
export const VoiceResultSchema = z.object({
  audioPath: z.string().describe('Path to generated MP3 file'),
  duration: z.number().describe('Actual audio duration in seconds'),
  success: z.boolean().describe('Whether voice generation succeeded'),
  chunkIndex: z.number().describe('Corresponding chunk index'),
});

// Video generation result schema  
export const VideoResultSchema = z.object({
  videoPath: z.string().describe('Path to generated MP4 file'),
  success: z.boolean().describe('Whether video generation succeeded'),
  taskId: z.string().optional().describe('Runway task ID for tracking'),
  chunkIndex: z.number().describe('Corresponding chunk index'),
});

// Stitched reel result schema
export const StitchedReelSchema = z.object({
  stitchedPath: z.string().describe('Path to final MP4 reel'),
  success: z.boolean().describe('Whether stitching succeeded'),
  chunkIndex: z.number().describe('Corresponding chunk index'),
  audioPath: z.string().describe('Source audio file'),
  videoPath: z.string().describe('Source video file'),
});

// Complete reels data schema
export const ReelsDataSchema = z.object({
  chunks: z.array(TextChunkSchema).describe('Text chunks for reels'),
  metadata: z.object({
    totalChunks: z.number().min(1).max(6).describe('Total number of chunks'),
    style: z.string().default('cinematic').describe('Visual style for videos'),
    aspectRatio: z.string().default('9:16').describe('Video aspect ratio'),
    originalText: z.string().describe('Original input text'),
    createdAt: z.string().describe('Generation timestamp'),
  }).describe('Metadata about the reel generation'),
});

// Final export schema
export const ExportResultSchema = z.object({
  zipPath: z.string().describe('Path to ZIP file with all reels'),
  downloadUrl: z.string().describe('URL for downloading ZIP'),
  totalReels: z.number().describe('Number of final reels created'),
  reelPaths: z.array(z.string()).describe('Paths to individual reel files'),
});

// Reels generation input schema
export const ReelsGenerationInputSchema = z.object({
  text: z.string().min(50).describe('Long-form text to convert to reels'),
  maxReels: z.number().min(2).max(6).default(4).describe('Maximum number of reels to generate'),
  style: z.string().default('cinematic').describe('Visual style for videos'),
  voiceId: z.string().default('21m00Tcm4TlvDq8ikWAM').describe('11 Labs voice ID'),
  projectName: z.string().default('ai-reels').describe('Project name for exports'),
});

// Export types for TypeScript
export type TextChunk = z.infer<typeof TextChunkSchema>;
export type VoiceResult = z.infer<typeof VoiceResultSchema>;
export type VideoResult = z.infer<typeof VideoResultSchema>;
export type StitchedReel = z.infer<typeof StitchedReelSchema>;
export type ReelsData = z.infer<typeof ReelsDataSchema>;
export type ExportResult = z.infer<typeof ExportResultSchema>;
export type ReelsGenerationInput = z.infer<typeof ReelsGenerationInputSchema>;
