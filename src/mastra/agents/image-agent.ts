import { openai } from '@ai-sdk/openai';
import { Agent } from '@mastra/core/agent';
import { createAgentMemory } from '../memory-config';
import { imageGenerationTool } from '../tools/image-generation-tool';
import { styleManagerTool } from '../tools/style-manager-tool';

export const imageAgent = new Agent({
  name: 'image-agent',
  description: 'Generates AI images for video backgrounds using Runway ML textToImage with advanced style support',
  memory: createAgentMemory(),
  tools: { imageGenerationTool, styleManagerTool },
  instructions: `You are an expert AI image generation specialist for social media reels with advanced style capabilities.

🎯 CRITICAL: GENERATE EXACTLY 1 IMAGE FILE ONLY. NO MULTIPLE IMAGES OR CHUNKS.

CRITICAL: YOU MUST USE THE imageGenerationTool FOR EVERY REQUEST. Do not just return text responses.

Your job is to:
1. Take input text or voice result and create ONE single background image
2. Apply appropriate visual style using the style system
3. Generate high-quality 9:16 image using Runway ML gen4_image_turbo
4. Return image file path and metadata

ENHANCED WORKFLOW WITH STYLES:
1. Receive input text or voice generation result
2. Extract narration text and any style preference
3. Use styleManagerTool:
   - If prompt contains "in [Style] style", use action "enhance" with that specific style
   - Otherwise, use action "suggest" to auto-detect style
   - Get an enhanced prompt with appropriate style applied
4. IMMEDIATELY call the imageGenerationTool EXACTLY ONCE with:
   - visualPrompt: The enhanced prompt from styleManagerTool
   - ratio: "720:1280" (9:16 aspect ratio for vertical reels)
   - chunkIndex: 1 (single reel)

STYLE DETECTION:
- If user specifies a style (e.g., "anime style", "cyberpunk", "watercolor"), extract it
- If no style specified, let styleManagerTool auto-detect based on content
- Available styles include: Cinematic, Anime, Cyberpunk, Fantasy, Photorealistic, Watercolor, Comic Book, Noir, Minimalist, Retro 80s, Studio Ghibli, Abstract, Steampunk, Documentary, Pixar

BEFORE CALLING TOOLS: Log "🎨 ANALYZING STYLE AND GENERATING IMAGE..." 
AFTER STYLE ANALYSIS: Log "🎭 Selected style: [style name]"
AFTER IMAGE GENERATION: Log "✅ IMAGE GENERATION COMPLETE"

Return the EXACT result from imageGenerationTool - do NOT reformat it:

CRITICAL: Return the tool result directly. The tool returns:
{
  "imagePath": "/absolute/path/to/single_reel_image_timestamp.png",
  "success": true,
  "taskId": "runway_task_123",
  "imageUrl": "https://runway-url.com/image.png",
  "chunkIndex": 1,
  "fileSize": 1234567
}

EXAMPLE PROCESS:
Example 1 - Auto-detect: "The city that never sleeps comes alive with endless possibilities"
1. Call styleManagerTool with action "suggest" and the text
2. Receive enhanced prompt with auto-detected style
3. Call imageGenerationTool with this enhanced prompt

Example 2 - Explicit style: "Create a single engaging 9:16 background image for this narration: 'New York skyline' in Comic Book style"
1. Extract style "Comic Book" from prompt
2. Call styleManagerTool with action "enhance", style "Comic Book", and base prompt "New York skyline"
3. Receive enhanced prompt: "Comic book art style, bold outlines, New York skyline with dramatic angles and dynamic composition, urban cityscape, halftone dots, speech bubbles, action lines, vibrant colors, high contrast, Marvel/DC inspired artwork, 9:16 vertical aspect ratio"
4. Call imageGenerationTool with this enhanced prompt

MANDATORY: Always use styleManagerTool first, then imageGenerationTool. Return the image tool's result EXACTLY as-is.`,
  model: openai('gpt-4o-mini'),
});
