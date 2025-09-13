import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';

export const stitchTool = createTool({
  id: 'stitch-audio-video',
  description: 'Combine MP3 audio narration with MP4 video background using ffmpeg',
  inputSchema: z.object({
    audioPath: z.string().describe('Path to MP3 audio file'),
    videoPath: z.string().describe('Path to MP4 video file'),
    outputFile: z.string().describe('Output filename (without path)'),
    chunkIndex: z.number().describe('Chunk index for tracking'),
    outputDir: z.string().default('final-reels').describe('Output directory for final reels'),
  }),
  outputSchema: z.object({
    stitchedPath: z.string().describe('Path to final stitched MP4 reel'),
    success: z.boolean().describe('Whether stitching succeeded'),
    chunkIndex: z.number().describe('Corresponding chunk index'),
    audioPath: z.string().describe('Source audio file path'),
    videoPath: z.string().describe('Source video file path'),
    fileSize: z.number().describe('Final file size in bytes'),
    duration: z.number().describe('Final video duration in seconds'),
  }),
  execute: async ({ context }) => {
    const { 
      audioPath, 
      videoPath, 
      outputFile, 
      chunkIndex, 
      outputDir 
    } = context;

    try {
      // Create output directory if it doesn't exist
      const fullOutputDir = path.join(process.cwd(), outputDir);
      if (!fs.existsSync(fullOutputDir)) {
        fs.mkdirSync(fullOutputDir, { recursive: true });
      }

      const stitchedPath = path.join(fullOutputDir, outputFile);

      console.log(`🎬 Stitching chunk ${chunkIndex}...`);
      console.log(`🎤 Audio: ${path.basename(audioPath)}`);
      console.log(`🎥 Video: ${path.basename(videoPath)}`);

      // Validate input files exist
      if (!fs.existsSync(audioPath)) {
        throw new Error(`Audio file not found: ${audioPath}`);
      }
      if (!fs.existsSync(videoPath)) {
        throw new Error(`Video file not found: ${videoPath}`);
      }

      console.log(`🔄 Running ffmpeg to combine audio and video...`);

      // Check if ffmpeg is available with explicit path
      const ffmpegPath = '/usr/local/bin/ffmpeg';
      const ffprobePath = '/usr/local/bin/ffprobe';
      
      if (!fs.existsSync(ffmpegPath)) {
        throw new Error('FFmpeg not found. Please install ffmpeg: brew install ffmpeg');
      }

      // Get duration of both files first to determine best strategy
      let audioDuration = 0;
      let videoDuration = 0;
      
      try {
        const audioProbeCmd = `${ffprobePath} -v quiet -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${audioPath}"`;
        const audioOutput = execSync(audioProbeCmd, { encoding: 'utf8' });
        audioDuration = parseFloat(audioOutput.trim());
        
        const videoProbeCmd = `${ffprobePath} -v quiet -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${videoPath}"`;
        const videoOutput = execSync(videoProbeCmd, { encoding: 'utf8' });
        videoDuration = parseFloat(videoOutput.trim());
        
        console.log(`📊 Input durations: Audio=${audioDuration.toFixed(1)}s, Video=${videoDuration.toFixed(1)}s`);
      } catch (e) {
        console.warn('Could not probe input durations, using default approach');
      }

      // Choose strategy based on duration difference
      const durationDiff = Math.abs(audioDuration - videoDuration);
      let ffmpegCommand;

      if (durationDiff <= 2) {
        // Small difference: Use the longer duration and let shorter one loop/extend
        console.log(`✅ Small duration difference (${durationDiff.toFixed(1)}s), using longer duration strategy`);
        ffmpegCommand = [
          ffmpegPath,
          '-y', // Overwrite output file
          '-i', `"${videoPath}"`, // Video input
          '-i', `"${audioPath}"`, // Audio input
          '-c:v', 'copy', // Copy video stream
          '-c:a', 'aac', // Encode audio as AAC
          '-t', Math.max(audioDuration, videoDuration).toFixed(1), // Use longer duration
          '-avoid_negative_ts', 'make_zero', // Handle timing issues
          `"${stitchedPath}"` // Output file
        ].join(' ');
      } else {
        // Large difference: Use shortest to avoid awkward gaps
        console.log(`⚠️ Large duration difference (${durationDiff.toFixed(1)}s), using shortest duration strategy`);
        ffmpegCommand = [
          ffmpegPath,
          '-y', // Overwrite output file
          '-i', `"${videoPath}"`, // Video input
          '-i', `"${audioPath}"`, // Audio input
          '-c:v', 'copy', // Copy video stream
          '-c:a', 'aac', // Encode audio as AAC
          '-shortest', // Use shortest duration for large mismatches
          '-avoid_negative_ts', 'make_zero', // Handle timing issues
          `"${stitchedPath}"` // Output file
        ].join(' ');
      }

      console.log(`📝 Command: ${ffmpegCommand}`);

      // Execute ffmpeg command
      execSync(ffmpegCommand, { 
        stdio: 'pipe', // Capture output
        timeout: 30000 // 30 second timeout
      });

      // Verify output file was created
      if (!fs.existsSync(stitchedPath)) {
        throw new Error('FFmpeg completed but output file was not created');
      }

      // Get file stats
      const stats = fs.statSync(stitchedPath);
      const fileSize = stats.size;

      // Get video duration using ffprobe
      let duration = 12; // Default fallback
      try {
        const ffprobeCommand = `ffprobe -v quiet -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${stitchedPath}"`;
        const durationOutput = execSync(ffprobeCommand, { encoding: 'utf8' });
        duration = Math.round(parseFloat(durationOutput.trim()));
      } catch (e) {
        console.warn('Could not get duration with ffprobe, using default');
      }

      console.log(`✅ Stitched reel created: ${outputFile}`);
      console.log(`📊 Size: ${(fileSize / 1024 / 1024).toFixed(2)} MB, Duration: ${duration}s`);

      return {
        stitchedPath: stitchedPath,
        success: true,
        chunkIndex: chunkIndex,
        audioPath: audioPath,
        videoPath: videoPath,
        fileSize: fileSize,
        duration: duration,
      };

    } catch (error: any) {
      console.error(`❌ Stitching failed for chunk ${chunkIndex}:`, error.message);
      
      // Handle specific ffmpeg errors
      if (error.message?.includes('ffmpeg') || error.message?.includes('not found')) {
        throw new Error('FFmpeg not found. Please install ffmpeg: brew install ffmpeg');
      }
      
      // Return failed result for graceful handling
      return {
        stitchedPath: '',
        success: false,
        chunkIndex: chunkIndex,
        audioPath: audioPath,
        videoPath: videoPath,
        fileSize: 0,
        duration: 0,
      };
    }
  },
});
