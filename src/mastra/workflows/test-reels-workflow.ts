import { createWorkflow, createStep } from '@mastra/core/workflows';
import { z } from 'zod';
import { voiceAgent } from '../agents/voice-agent';
import { imageAgent } from '../agents/image-agent';
import fs from 'fs';
import path from 'path';

// Step definitions
const voiceGenerationStep = createStep(voiceAgent);
const imageGenerationStep = createStep(imageAgent);

// Store the original workflow input for access throughout the pipeline
let workflowStyle: string | undefined;

// Create a test workflow that only generates voice and image (no video/stitch)
export const testReelsWorkflow = createWorkflow({
  id: 'test-reels-workflow',
  description: 'Test workflow for voice and image generation only (no expensive video generation)',
  inputSchema: z.object({
    text: z.string(),
    style: z.string().optional().describe('Visual style for the reel (e.g., Cinematic, Anime, Cyberpunk)'),
  }),
  outputSchema: z.object({
    audioPath: z.string(),
    imagePath: z.string(),
    style: z.string().optional(),
    narrationText: z.string(),
    metadataPath: z.string(),
  }),
  steps: [voiceGenerationStep, imageGenerationStep],
})
  // Step 1: Generate voice narration
  .map(async ({ inputData }) => {
    console.log(`🧪 TEST WORKFLOW: Starting with input:`, inputData);
    if (inputData.style) {
      console.log(`🎨 Style requested: ${inputData.style}`);
      workflowStyle = inputData.style; // Store style for later use
    }
    return {
      prompt: `Create a single 10-15 second reel from this text: ${inputData.text}`
    };
  })
  .then(voiceGenerationStep)
  
  // Step 2: Generate background image
  .map(async ({ inputData, getStepResult }) => {
    console.log(`🧪 TEST WORKFLOW: Voice step completed`);
    
    // Get the voice result to extract the actual text
    const voiceResult = getStepResult(voiceGenerationStep);
    let voiceText = inputData.text; // Use original input as fallback
    let audioPath = '';
    
    // Use the stored workflow style
    const style = workflowStyle;
    
    // Try to extract the actual narration text and audio path
    if (voiceResult && typeof voiceResult === 'object') {
      // Try to extract from toolResults first
      if ('toolResults' in voiceResult && Array.isArray(voiceResult.toolResults) && voiceResult.toolResults.length > 0) {
        const toolResult = voiceResult.toolResults[0];
        if (toolResult && typeof toolResult === 'object' && 'result' in toolResult) {
          const result = toolResult.result as any;
          if (result && typeof result === 'object') {
            audioPath = result.audioPath || '';
            voiceText = result.text || voiceText;
          }
        }
      } else if ('text' in voiceResult && typeof voiceResult.text === 'string') {
        // Try to parse from text field
        try {
          const parsed = JSON.parse(voiceResult.text);
          if (parsed && typeof parsed === 'object') {
            audioPath = parsed.audioPath || '';
            voiceText = parsed.text || voiceText;
          }
        } catch (e) {
          // Try to extract JSON from mixed text
          try {
            const jsonMatch = voiceResult.text.match(/\{(?:[^{}]|{[^}]*})*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              audioPath = parsed.audioPath || '';
              voiceText = parsed.text || voiceText;
            }
          } catch (e2) {
            console.log(`Could not parse voice result`);
          }
        }
      }
    }
    
    // Store audio path and text for final result
    (globalThis as any).__testWorkflowAudioPath = audioPath;
    (globalThis as any).__testWorkflowNarrationText = voiceText;
    
    // Build prompt with style information if provided
    let prompt = `Create a single engaging 9:16 background image for this narration: "${voiceText}"`;
    if (style) {
      prompt += ` in ${style} style`;
    }
    
    return {
      prompt: prompt
    };
  })
  .then(imageGenerationStep)
  
  // Final result mapping - extract paths from both steps
  .map(async ({ inputData, getStepResult }) => {
    console.log(`🧪 TEST WORKFLOW: Image step completed`);
    
    // Get stored audio path and narration text
    const audioPath = (globalThis as any).__testWorkflowAudioPath || '';
    const narrationText = (globalThis as any).__testWorkflowNarrationText || '';
    
    // Get image result
    const imageResult = getStepResult(imageGenerationStep);
    let imagePath = '';
    
    // Extract image path
    if (imageResult && typeof imageResult === 'object') {
      if ('toolResults' in imageResult && Array.isArray(imageResult.toolResults) && imageResult.toolResults.length > 0) {
        const toolResult = imageResult.toolResults[0];
        if (toolResult && typeof toolResult === 'object' && 'result' in toolResult) {
          const result = toolResult.result as any;
          if (result && typeof result === 'object' && 'imagePath' in result) {
            imagePath = result.imagePath;
          }
        }
      } else if ('text' in imageResult && typeof imageResult.text === 'string') {
        try {
          const parsed = JSON.parse(imageResult.text);
          if (parsed && typeof parsed === 'object' && 'imagePath' in parsed) {
            imagePath = parsed.imagePath;
          }
        } catch (e) {
          try {
            const jsonMatch = imageResult.text.match(/\{[^}]*"imagePath"[^}]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              if (parsed && 'imagePath' in parsed) {
                imagePath = parsed.imagePath;
              }
            }
          } catch (e2) {
            console.log(`Could not parse image result`);
          }
        }
      }
    }
    
    // Clean up global variables
    delete (globalThis as any).__testWorkflowAudioPath;
    delete (globalThis as any).__testWorkflowNarrationText;
    
    console.log(`✅ TEST WORKFLOW COMPLETE:`);
    console.log(`🎤 Audio: ${audioPath}`);
    console.log(`🎨 Image: ${imagePath}`);
    console.log(`📝 Style: ${workflowStyle || 'auto-detected'}`);
    console.log(`💰 COST SAVINGS: Skipped video generation and stitching`);
    
    // Create metadata JSON file
    const metadata = {
      timestamp: new Date().toISOString(),
      inputText: narrationText.substring(0, 200) + (narrationText.length > 200 ? '...' : ''),
      narrationText: narrationText,
      style: workflowStyle || 'auto-detected',
      files: {
        audio: {
          path: audioPath,
          filename: path.basename(audioPath),
          type: 'mp3'
        },
        image: {
          path: imagePath,
          filename: path.basename(imagePath),
          type: 'png'
        }
      },
      workflow: 'test-reels-workflow',
      skipped: ['video-generation', 'stitching']
    };
    
    // Save metadata to JSON file
    const metadataDir = path.join(process.cwd(), 'test-metadata');
    if (!fs.existsSync(metadataDir)) {
      fs.mkdirSync(metadataDir, { recursive: true });
    }
    
    const metadataFilename = `test_metadata_${Date.now()}.json`;
    const metadataPath = path.join(metadataDir, metadataFilename);
    
    fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
    console.log(`📋 Metadata saved: ${metadataPath}`);
    
    // Also update a master index file
    const indexPath = path.join(metadataDir, 'index.json');
    let index = [];
    
    if (fs.existsSync(indexPath)) {
      try {
        index = JSON.parse(fs.readFileSync(indexPath, 'utf-8'));
      } catch (e) {
        console.log('Creating new index file');
      }
    }
    
    index.push({
      id: metadataFilename.replace('.json', ''),
      timestamp: metadata.timestamp,
      style: metadata.style,
      audioFile: metadata.files.audio.filename,
      imageFile: metadata.files.image.filename,
      metadataFile: metadataFilename
    });
    
    fs.writeFileSync(indexPath, JSON.stringify(index, null, 2));
    console.log(`📇 Index updated: ${indexPath}`);
    
    return {
      audioPath,
      imagePath,
      style: workflowStyle,
      narrationText,
      metadataPath
    };
  })
  .commit();
