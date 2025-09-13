import { createWorkflow, createStep } from '@mastra/core/workflows';
import { z } from 'zod';
import { voiceAgent } from '../agents/voice-agent';
import { imageAgent } from '../agents/image-agent';
import { videoAgent } from '../agents/video-agent';
import { stitchAgent } from '../agents/stitch-agent';
import fs from 'fs';
import path from 'path';

// Step definitions
const voiceGenerationStep = createStep(voiceAgent);
const imageGenerationStep = createStep(imageAgent);
const videoGenerationStep = createStep(videoAgent);
const stitchStep = createStep(stitchAgent);

// Store the original workflow input for access throughout the pipeline
let workflowStyle: string | undefined;

// Create the proper reels workflow that uses getStepResult
export const properReelsWorkflow = createWorkflow({
  id: 'proper-reels-workflow',
  description: 'AI reels generation pipeline with proper step result handling and style support',
  inputSchema: z.object({
    text: z.string(),
    style: z.string().optional().describe('Visual style for the reel (e.g., Cinematic, Anime, Cyberpunk)'),
  }),
  outputSchema: z.object({
    result: z.string(),
  }),
  steps: [voiceGenerationStep, imageGenerationStep, videoGenerationStep, stitchStep],
})
  // Step 1: Generate voice narration
  .map(async ({ inputData }) => {
    console.log(`🔍 PROPER WORKFLOW: Starting with input:`, inputData);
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
    console.log(`🔍 PROPER WORKFLOW: Voice step completed`);
    
    // Get the voice result to extract the actual text
    const voiceResult = getStepResult(voiceGenerationStep);
    let voiceText = inputData.text; // Use original input as fallback
    
    // Use the stored workflow style
    const style = workflowStyle;
    
    // Try to extract the actual narration text with robust JSON parsing
    if (voiceResult && typeof voiceResult === 'object' && 'text' in voiceResult) {
      try {
        // Try direct parsing first
        const parsed = JSON.parse(voiceResult.text as string);
        if (parsed && parsed.text) {
          voiceText = parsed.text;
        }
      } catch (parseError) {
        // Try to extract JSON portion from mixed text with better regex
        try {
          const jsonMatch = (voiceResult.text as string).match(/\{(?:[^{}]|{[^}]*})*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (parsed && parsed.text) {
              voiceText = parsed.text;
            }
          }
        } catch (secondParseError) {
          console.log(`Could not extract narration text, using original input`);
          voiceText = inputData.text;
        }
      }
    }
    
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
  
  // Step 3: Generate video from image
  .map(async ({ inputData, getStepResult }) => {
    console.log(`🔍 PROPER WORKFLOW: Image step completed`);
    
    // Get the image result to extract the actual image path
    const imageResult = getStepResult(imageGenerationStep);
    let imagePath = "";
    
    // Try to extract the actual image path using robust JSON parsing
    if (imageResult && typeof imageResult === 'object' && 'text' in imageResult) {
      try {
        // Try direct parsing first
        const parsed = JSON.parse(imageResult.text as string);
        if (parsed && parsed.imagePath) {
          imagePath = parsed.imagePath;
        }
      } catch (parseError) {
        // Try to extract JSON portion from mixed text
        try {
          const jsonMatch = (imageResult.text as string).match(/\{[^}]*"imagePath"[^}]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (parsed && parsed.imagePath) {
              imagePath = parsed.imagePath;
            }
          }
        } catch (secondParseError) {
          console.log(`Could not parse image result for video step`);
        }
      }
    }
    
    return {
      prompt: `Animate the generated image into a smooth 12-second video with appropriate motion effects. ${imagePath ? `Use the image at: ${imagePath}` : 'Please specify the image path to animate.'}`
    };
  })
  .then(videoGenerationStep)
  
  // Step 4: Stitch using actual step results  
  .map(async ({ inputData, getStepResult }) => {
    console.log(`🔍 PROPER WORKFLOW: Video step completed`);
    
    // Get the actual results from previous steps using step instances
    const voiceResult = getStepResult(voiceGenerationStep);
    const imageResult = getStepResult(imageGenerationStep); 
    const videoResult = getStepResult(videoGenerationStep);
    
    console.log(`🎤 VOICE STEP RESULT:`, voiceResult);
    console.log(`🎨 IMAGE STEP RESULT:`, imageResult);
    console.log(`🎬 VIDEO STEP RESULT:`, videoResult);
    
    // Since these are agent results, they might contain toolResults
    // Let's check if there are toolResults available
    let audioPath = null;
    let imagePath = null;
    let videoPath = null;
    
    // Try to extract file paths from step results
    try {
      // Check if the agent result has toolResults
      if (voiceResult && typeof voiceResult === 'object') {
        if ('toolResults' in voiceResult && Array.isArray(voiceResult.toolResults) && voiceResult.toolResults.length > 0) {
          // Extract from tool results
          const toolResult = voiceResult.toolResults[0];
          if (toolResult && typeof toolResult === 'object' && 'result' in toolResult) {
            const result = toolResult.result as any;
            if (result && typeof result === 'object' && 'audioPath' in result) {
              audioPath = result.audioPath;
            }
          }
        } else if ('text' in voiceResult && typeof voiceResult.text === 'string') {
          // Extract JSON from text field (might have extra text around it)
          try {
            // Try direct parsing first
            const parsed = JSON.parse(voiceResult.text);
            if (parsed && typeof parsed === 'object' && 'audioPath' in parsed) {
              audioPath = parsed.audioPath;
            }
          } catch (parseError) {
            // Try to extract JSON portion from mixed text with better regex
            try {
              // Look for JSON blocks within the text, allowing for nested braces
              const jsonMatch = voiceResult.text.match(/\{(?:[^{}]|{[^}]*})*\}/);
              if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                if (parsed && 'audioPath' in parsed) {
                  audioPath = parsed.audioPath;
                }
              }
            } catch (secondParseError) {
              console.log(`Failed to parse voice result as JSON:`, parseError);
            }
          }
        } else if ('audioPath' in voiceResult) {
          audioPath = (voiceResult as any).audioPath;
        }
      }
      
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
          // Extract JSON from text field (might have extra text around it)
          try {
            // Try direct parsing first
            const parsed = JSON.parse(imageResult.text);
            if (parsed && typeof parsed === 'object' && 'imagePath' in parsed) {
              imagePath = parsed.imagePath;
            }
          } catch (parseError) {
            // Try to extract JSON portion from mixed text
            try {
              const jsonMatch = imageResult.text.match(/\{[^}]*"imagePath"[^}]*\}/);
              if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                if (parsed && 'imagePath' in parsed) {
                  imagePath = parsed.imagePath;
                }
              }
            } catch (secondParseError) {
              console.log(`Failed to parse image result as JSON:`, parseError);
            }
          }
        } else if ('imagePath' in imageResult) {
          imagePath = (imageResult as any).imagePath;
        }
      }
      
      if (videoResult && typeof videoResult === 'object') {
        if ('toolResults' in videoResult && Array.isArray(videoResult.toolResults) && videoResult.toolResults.length > 0) {
          const toolResult = videoResult.toolResults[0];
          if (toolResult && typeof toolResult === 'object' && 'result' in toolResult) {
            const result = toolResult.result as any;
            if (result && typeof result === 'object' && 'videoPath' in result) {
              videoPath = result.videoPath;
            }
          }
        } else if ('text' in videoResult && typeof videoResult.text === 'string') {
          // Extract JSON from text field (might have extra text around it)
          try {
            // Try direct parsing first
            const parsed = JSON.parse(videoResult.text);
            if (parsed && typeof parsed === 'object' && 'videoPath' in parsed) {
              videoPath = parsed.videoPath;
            }
          } catch (parseError) {
            // Try to extract JSON portion from mixed text
            try {
              const jsonMatch = videoResult.text.match(/\{[^}]*"videoPath"[^}]*\}/);
              if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                if (parsed && 'videoPath' in parsed) {
                  videoPath = parsed.videoPath;
                }
              }
            } catch (secondParseError) {
              console.log(`Failed to parse video result as JSON:`, parseError);
            }
          }
        } else if ('videoPath' in videoResult) {
          videoPath = (videoResult as any).videoPath;
        }
      }
      
      console.log(`📁 EXTRACTED PATHS FROM STEP RESULTS:`);
      console.log(`🎤 Audio Path: ${audioPath}`);
      console.log(`🎨 Image Path: ${imagePath}`);
      console.log(`🎬 Video Path: ${videoPath}`);
      
    } catch (error) {
      console.error(`❌ Error parsing step results:`, error);
    }
    
    if (!audioPath || !videoPath) {
      console.log(`❌ Missing file paths, falling back to filesystem scan...`);
      // Fallback to finding latest files if step results don't contain paths
      
      const findLatestFile = (directory: string, pattern: string): string | null => {
        try {
          // Handle both dev (.mastra/output) and production paths
          const possibleDirs = [
            path.join(process.cwd(), directory),
            path.join(process.cwd(), '../../', directory), // For dev environment
          ];
          
          for (const fullDir of possibleDirs) {
            if (!fs.existsSync(fullDir)) continue;
            
            const files = fs.readdirSync(fullDir)
              .filter((file: string) => file.includes(pattern))
              .map((file: string) => ({
                name: file,
                path: path.join(fullDir, file),
                mtime: fs.statSync(path.join(fullDir, file)).mtime
              }))
              .sort((a: any, b: any) => b.mtime.getTime() - a.mtime.getTime());
            
            if (files.length > 0) return files[0].path;
          }
          
          return null;
        } catch (error) {
          console.error(`Error finding latest file in ${directory}:`, error);
          return null;
        }
      };
      
      audioPath = audioPath || findLatestFile('generated-audio', 'single_reel_');
      videoPath = videoPath || findLatestFile('generated-videos', 'single_reel_video_');
      
      console.log(`📁 FALLBACK PATHS:`);
      console.log(`🎤 Audio Path: ${audioPath}`);
      console.log(`🎬 Video Path: ${videoPath}`);
    }
    
    if (!audioPath || !videoPath) {
      throw new Error(`Missing required file paths: audio=${audioPath}, video=${videoPath}`);
    }
    
    // Create the prompt for the stitch agent with actual file paths
    return {
      prompt: `Combine the audio and video files into a final reel using these paths: audio=${audioPath}, video=${videoPath}`
    };
  })
  .then(stitchStep)
  
  // Final result mapping
  .map(async ({ inputData }) => {
    console.log(`🔍 PROPER WORKFLOW: Stitch step completed, final output:`, inputData);
    return {
      result: typeof inputData === 'string' ? inputData : JSON.stringify(inputData)
    };
  })
  .commit();
