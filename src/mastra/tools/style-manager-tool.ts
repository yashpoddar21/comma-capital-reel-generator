import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { 
  getAvailableStyles, 
  getStyleDefinition,
  StyleAnalyzer,
  PromptEnhancer,
  DEFAULT_STYLE
} from '../styles';

export const styleManagerTool = createTool({
  id: 'style-manager',
  description: 'Manages visual styles for image generation and provides style suggestions',
  inputSchema: z.object({
    action: z.enum(['list', 'analyze', 'enhance', 'suggest']).describe('Action to perform'),
    text: z.string().optional().describe('Text to analyze for style suggestions'),
    style: z.string().optional().describe('Specific style to apply'),
    basePrompt: z.string().optional().describe('Base prompt to enhance'),
    autoDetect: z.boolean().default(true).describe('Auto-detect best style from text'),
  }),
  outputSchema: z.object({
    availableStyles: z.array(z.string()).optional().describe('List of available styles'),
    suggestions: z.array(z.object({
      style: z.string(),
      confidence: z.number(),
      reason: z.string(),
    })).optional().describe('Style suggestions based on text analysis'),
    enhancedPrompt: z.string().optional().describe('Enhanced prompt with style applied'),
    selectedStyle: z.string().optional().describe('The style that was selected/applied'),
    styleDescription: z.string().optional().describe('Description of the selected style'),
    mood: z.string().optional().describe('Detected mood from text'),
  }),
  execute: async ({ context }) => {
    const { action, text, style, basePrompt, autoDetect } = context;

    switch (action) {
      case 'list': {
        // Return all available styles
        const styles = getAvailableStyles();
        return {
          availableStyles: styles,
          selectedStyle: DEFAULT_STYLE,
          styleDescription: `${styles.length} styles available for image generation`,
        };
      }

      case 'analyze': {
        // Analyze text and suggest appropriate styles
        if (!text) {
          throw new Error('Text is required for analysis');
        }

        const suggestions = StyleAnalyzer.analyzeText(text);
        const mood = StyleAnalyzer.detectMood(text);
        const topStyle = suggestions[0]?.style || DEFAULT_STYLE;

        return {
          suggestions: suggestions.slice(0, 3), // Top 3 suggestions
          selectedStyle: topStyle,
          styleDescription: getStyleDefinition(topStyle).description,
          mood,
        };
      }

      case 'enhance': {
        // Enhance a prompt with style
        if (!basePrompt) {
          throw new Error('Base prompt is required for enhancement');
        }

        let enhancedPrompt: string;
        let selectedStyle: string;

        if (autoDetect && text) {
          // Auto-detect style from text
          enhancedPrompt = PromptEnhancer.autoEnhance(basePrompt, text);
          const suggestions = StyleAnalyzer.analyzeText(text);
          selectedStyle = suggestions[0]?.style || DEFAULT_STYLE;
        } else {
          // Use specified style or default
          selectedStyle = style || DEFAULT_STYLE;
          enhancedPrompt = PromptEnhancer.enhance(basePrompt, { style: selectedStyle });
        }

        return {
          enhancedPrompt,
          selectedStyle,
          styleDescription: getStyleDefinition(selectedStyle).description,
        };
      }

      case 'suggest': {
        // Create a complete scene prompt from narration text
        if (!text) {
          throw new Error('Text is required for prompt generation');
        }

        const scenePrompt = PromptEnhancer.createScenePrompt(text, style, autoDetect);
        const suggestions = StyleAnalyzer.analyzeText(text);
        const selectedStyle = style || suggestions[0]?.style || DEFAULT_STYLE;

        return {
          enhancedPrompt: scenePrompt,
          selectedStyle,
          styleDescription: getStyleDefinition(selectedStyle).description,
          suggestions: suggestions.slice(0, 3),
        };
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }
  },
});
