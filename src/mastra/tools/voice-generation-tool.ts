import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import axios from 'axios';
import fs from 'fs';
import path from 'path';

export const voiceGenerationTool = createTool({
  id: 'eleven-labs-voice-generation',
  description: 'Generate high-quality AI voice narration using 11 Labs TTS API',
  inputSchema: z.object({
    text: z.string().min(10).max(500).describe('Text to convert to speech'),
    voiceId: z.string().default('21m00Tcm4TlvDq8ikWAM').describe('11 Labs voice ID (Rachel by default)'),
    stability: z.number().min(0).max(1).default(0.5).describe('Voice stability (0-1)'),
    similarityBoost: z.number().min(0).max(1).default(0.5).describe('Voice similarity boost (0-1)'),
    chunkIndex: z.number().describe('Chunk index for file naming'),
    outputDir: z.string().default('generated-audio').describe('Output directory for audio files'),
  }),
  outputSchema: z.object({
    audioPath: z.string().describe('Path to generated MP3 file'),
    duration: z.number().describe('Audio duration in seconds (estimated)'),
    success: z.boolean().describe('Whether generation succeeded'),
    text: z.string().describe('The actual narration text that was converted to speech'),
    chunkIndex: z.number().describe('Corresponding chunk index'),
    fileSize: z.number().describe('File size in bytes'),
  }),
  execute: async ({ context }) => {
    const { 
      text, 
      voiceId, 
      stability, 
      similarityBoost, 
      chunkIndex, 
      outputDir 
    } = context;

    // Validate API key
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      throw new Error('ELEVENLABS_API_KEY environment variable is required');
    }

    try {
      // Create output directory if it doesn't exist
      const fullOutputDir = path.join(process.cwd(), outputDir);
      if (!fs.existsSync(fullOutputDir)) {
        fs.mkdirSync(fullOutputDir, { recursive: true });
      }

      // Generate filename for single reel
      const filename = `single_reel_${Date.now()}.mp3`;
      const audioPath = path.join(fullOutputDir, filename);

      console.log(`🎤 Generating voice for single reel...`);
      console.log(`📝 Text: "${text.substring(0, 50)}..."`);

      // Call 11 Labs API
      const response = await axios({
        method: 'POST',
        url: `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
        },
        data: {
          text: text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: stability,
            similarity_boost: similarityBoost,
          },
        },
        responseType: 'arraybuffer',
        timeout: 30000, // 30 second timeout
      });

      // Save audio file
      fs.writeFileSync(audioPath, response.data);

      // Get file stats
      const stats = fs.statSync(audioPath);
      const fileSize = stats.size;

      // Estimate duration (rough calculation: ~1 second per 3-4 words)
      const wordCount = text.split(' ').length;
      const estimatedDuration = Math.round(wordCount / 3.5);

      console.log(`✅ Voice generated: ${filename} (${fileSize} bytes)`);

      return {
        audioPath: audioPath,
        duration: estimatedDuration,
        success: true,
        text: text, // Include the actual narration text
        chunkIndex: chunkIndex,
        fileSize: fileSize,
      };

    } catch (error: any) {
      console.error(`❌ Voice generation failed for chunk ${chunkIndex}:`, error.message);
      
      // Handle specific 11 Labs errors
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;
        
        if (status === 401) {
          throw new Error('Invalid 11 Labs API key. Check ELEVENLABS_API_KEY environment variable.');
        } else if (status === 429) {
          throw new Error('11 Labs API rate limit exceeded. Please wait and try again.');
        } else if (status === 422) {
          throw new Error(`11 Labs API validation error: ${JSON.stringify(data)}`);
        }
      }

      throw new Error(`Voice generation failed: ${error.message}`);
    }
  },
});
