/**
 * Enhances prompts with style, mood, and composition details
 */

import { getStyleDefinition, DEFAULT_STYLE } from './style-definitions';
import { StyleAnalyzer } from './style-analyzer';

export interface EnhancementOptions {
  style?: string;
  mood?: string;
  cameraAngle?: string;
  lighting?: string;
  customElements?: string[];
}

export class PromptEnhancer {
  /**
   * Enhances a base prompt with style and additional elements
   */
  static enhance(basePrompt: string, options: EnhancementOptions = {}): string {
    // Get style definition
    const style = options.style || DEFAULT_STYLE;
    const styleDefinition = getStyleDefinition(style);
    
    // Build enhanced prompt
    let enhancedPrompt = styleDefinition.prefix + ' ' + basePrompt;
    
    // Add mood if specified
    if (options.mood) {
      enhancedPrompt += `, ${options.mood} mood`;
    }
    
    // Add camera angle if specified
    if (options.cameraAngle) {
      enhancedPrompt += `, ${options.cameraAngle}`;
    }
    
    // Add lighting if specified
    if (options.lighting) {
      enhancedPrompt += `, ${options.lighting}`;
    }
    
    // Add custom elements
    if (options.customElements && options.customElements.length > 0) {
      enhancedPrompt += ', ' + options.customElements.join(', ');
    }
    
    // Add style suffix
    enhancedPrompt += styleDefinition.suffix;
    
    // Ensure 9:16 aspect ratio for reels
    if (!enhancedPrompt.includes('9:16') && !enhancedPrompt.includes('vertical')) {
      enhancedPrompt += ', 9:16 vertical aspect ratio';
    }
    
    return enhancedPrompt;
  }
  
  /**
   * Auto-enhance based on text analysis
   */
  static autoEnhance(basePrompt: string, narrationText: string): string {
    // Analyze the narration text for style suggestions
    const suggestions = StyleAnalyzer.analyzeText(narrationText);
    const bestStyle = suggestions[0]?.style || DEFAULT_STYLE;
    
    // Detect mood
    const mood = StyleAnalyzer.detectMood(narrationText);
    
    // Suggest camera angle
    const cameraAngle = StyleAnalyzer.suggestCameraAngle(narrationText);
    
    // Determine lighting based on mood
    const lighting = this.getLightingForMood(mood);
    
    // Apply enhancements
    return this.enhance(basePrompt, {
      style: bestStyle,
      mood: mood !== 'neutral' ? mood : undefined,
      cameraAngle,
      lighting
    });
  }
  
  /**
   * Get appropriate lighting for mood
   */
  private static getLightingForMood(mood: string): string {
    const lightingMap: Record<string, string> = {
      'uplifting': 'bright, warm lighting',
      'melancholic': 'soft, diffused lighting',
      'mysterious': 'dramatic chiaroscuro lighting',
      'energetic': 'dynamic, high-contrast lighting',
      'peaceful': 'golden hour lighting',
      'neutral': 'natural lighting'
    };
    
    return lightingMap[mood] || 'balanced lighting';
  }
  
  /**
   * Create a complete scene prompt with all elements
   */
  static createScenePrompt(
    narrationText: string,
    style?: string,
    autoDetect: boolean = true
  ): string {
    // Extract key visual elements from narration
    const visualElements = this.extractVisualElements(narrationText);
    
    // Build base prompt from visual elements
    let basePrompt = visualElements.join(', ');
    
    // If no visual elements found, create a generic prompt
    if (visualElements.length === 0) {
      basePrompt = `Scene illustrating: "${narrationText.substring(0, 100)}..."`;
    }
    
    // Apply enhancement
    if (autoDetect && !style) {
      return this.autoEnhance(basePrompt, narrationText);
    } else {
      return this.enhance(basePrompt, { style });
    }
  }
  
  /**
   * Extract visual elements from text
   */
  private static extractVisualElements(text: string): string[] {
    const elements: string[] = [];
    const lowerText = text.toLowerCase();
    
    // Location detection
    if (lowerText.includes('city')) elements.push('urban cityscape');
    if (lowerText.includes('forest')) elements.push('lush forest environment');
    if (lowerText.includes('office')) elements.push('modern office space');
    if (lowerText.includes('home')) elements.push('cozy home interior');
    if (lowerText.includes('street')) elements.push('city street view');
    
    // Time of day
    if (lowerText.includes('morning')) elements.push('early morning atmosphere');
    if (lowerText.includes('night')) elements.push('nighttime scene');
    if (lowerText.includes('sunset')) elements.push('sunset lighting');
    
    // Weather/atmosphere
    if (lowerText.includes('rain')) elements.push('rain effects');
    if (lowerText.includes('snow')) elements.push('snowy environment');
    if (lowerText.includes('sunny')) elements.push('bright sunny day');
    
    // Action/movement
    if (lowerText.includes('running')) elements.push('dynamic movement');
    if (lowerText.includes('talking')) elements.push('conversation scene');
    if (lowerText.includes('working')) elements.push('people at work');
    
    return elements;
  }
}
