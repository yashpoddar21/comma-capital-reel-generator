import { createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';

// Create the CLEAN reels workflow using agent steps
export const cleanReelsWorkflow = createWorkflow({
  id: 'clean-reels-workflow',
  description: 'AI reels generation pipeline with direct tool usage (simplified)',
  inputSchema: z.object({
    text: z.string(),
  }),
  outputSchema: z.object({
    result: z.string(),
  }),
})
  // For now, this workflow is a placeholder
  // The proper-reels-workflow is the recommended approach
  .map(async ({ inputData }) => {
    console.log(`🔍 CLEAN WORKFLOW: This workflow is currently a placeholder`);
    console.log(`📝 Input text: "${inputData.text.substring(0, 100)}..."`);
    console.log(`💡 Please use proper-reels-workflow for production use`);
    
    return {
      result: JSON.stringify({
        message: 'Clean workflow placeholder - use proper-reels-workflow instead',
        input: inputData.text
      })
    };
  })
  .commit();