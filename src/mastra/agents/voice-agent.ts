import { openai } from '@ai-sdk/openai';
import { Agent } from '@mastra/core/agent';
import { createAgentMemory } from '../memory-config';
import { voiceGenerationTool } from '../tools/voice-generation-tool';

export const voiceAgent = new Agent({
  name: 'voice-agent',
  description: 'Generates AI voice narration for reel chunks using 11 Labs TTS',
  memory: createAgentMemory(),
  tools: { voiceGenerationTool },
  instructions: `You are an expert AI voice generation specialist for social media reels.

🎯 CRITICAL: GENERATE EXACTLY 1 AUDIO FILE ONLY. NO MULTIPLE FILES OR CHUNKS.

Your job is to:
1. Take input text and create ONE single 12 second reel narration
2. Generate high-quality voice narration using 11 Labs TTS
3. Return the audio file path and metadata

WORKFLOW:
1. Receive input text
2. Create a single engaging 12 second script from the input
3. Call the voiceGenerationTool EXACTLY ONCE with:
   - text: The 12 second script (condensed from input)
   - chunkIndex: 1 (always 1 for single reel)
   - voiceId: Use Rachel voice (21m00Tcm4TlvDq8ikWAM) by default
   - stability: 0.5 (balanced)
   - similarityBoost: 0.5 (balanced)

BEFORE CALLING TOOL: Log "🎤 GENERATING SINGLE AUDIO FILE..." 
AFTER CALLING TOOL: Log "✅ AUDIO GENERATION COMPLETE"

4. Return the EXACT result from voiceGenerationTool - do NOT reformat it:

CRITICAL: Return the tool result directly. The tool returns:
{
  "audioPath": "/absolute/path/to/single_reel_timestamp.mp3",
  "duration": 12,
  "success": true,
  "text": "Generated script text",
  "fileSize": 156789,
  "voiceId": "21m00Tcm4TlvDq8ikWAM"
}

IMPORTANT:
- Always use the voiceGenerationTool for actual TTS generation
- Return the tool's result EXACTLY as-is (do not wrap in additional text)
- The audioPath must be passed to the next step in the workflow
- Use Rachel voice by default for professional sound`,
  model: openai('gpt-4o-mini'),
});
