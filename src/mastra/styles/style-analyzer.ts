/**
 * Analyzes text content to suggest appropriate visual styles
 */

import { styleDefinitions } from './style-definitions';

export interface StyleSuggestion {
  style: string;
  confidence: number; // 0-1 score
  reason: string;
}

export class StyleAnalyzer {
  /**
   * Analyzes text and suggests appropriate visual styles
   */
  static analyzeText(text: string): StyleSuggestion[] {
    const suggestions: StyleSuggestion[] = [];
    const lowerText = text.toLowerCase();
    
    // Check each style's keywords
    for (const [styleName, definition] of Object.entries(styleDefinitions)) {
      if (!definition.keywords) continue;
      
      let matchCount = 0;
      const matchedKeywords: string[] = [];
      
      for (const keyword of definition.keywords) {
        if (lowerText.includes(keyword)) {
          matchCount++;
          matchedKeywords.push(keyword);
        }
      }
      
      if (matchCount > 0) {
        const confidence = Math.min(matchCount * 0.3, 1); // Cap at 100%
        suggestions.push({
          style: styleName,
          confidence,
          reason: `Detected keywords: ${matchedKeywords.join(', ')}`
        });
      }
    }
    
    // Add content-based suggestions
    suggestions.push(...this.getContentBasedSuggestions(lowerText));
    
    // Sort by confidence
    suggestions.sort((a, b) => b.confidence - a.confidence);
    
    // If no suggestions, add default
    if (suggestions.length === 0) {
      suggestions.push({
        style: 'Cinematic',
        confidence: 0.5,
        reason: 'Default style for general content'
      });
    }
    
    return suggestions;
  }
  
  /**
   * Get suggestions based on content analysis
   */
  private static getContentBasedSuggestions(text: string): StyleSuggestion[] {
    const suggestions: StyleSuggestion[] = [];
    
    // Check for specific content patterns
    if (text.includes('city') && (text.includes('night') || text.includes('lights'))) {
      suggestions.push({
        style: 'Cyberpunk',
        confidence: 0.7,
        reason: 'Urban nighttime setting detected'
      });
    }
    
    if (text.includes('nature') || text.includes('forest') || text.includes('peaceful')) {
      suggestions.push({
        style: 'Studio Ghibli',
        confidence: 0.6,
        reason: 'Natural, peaceful setting detected'
      });
    }
    
    if (text.includes('business') || text.includes('corporate') || text.includes('professional')) {
      suggestions.push({
        style: 'Photorealistic',
        confidence: 0.7,
        reason: 'Professional/business context detected'
      });
    }
    
    if (text.includes('dream') || text.includes('imagination') || text.includes('surreal')) {
      suggestions.push({
        style: 'Abstract',
        confidence: 0.6,
        reason: 'Abstract/imaginative concepts detected'
      });
    }
    
    if (text.includes('history') || text.includes('past') || text.includes('vintage')) {
      suggestions.push({
        style: 'Retro 80s',
        confidence: 0.5,
        reason: 'Historical/vintage context detected'
      });
    }
    
    if (text.includes('child') || text.includes('family') || text.includes('fun')) {
      suggestions.push({
        style: 'Pixar',
        confidence: 0.7,
        reason: 'Family-friendly content detected'
      });
    }
    
    return suggestions;
  }
  
  /**
   * Get mood from text for additional enhancement
   */
  static detectMood(text: string): string {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('happy') || lowerText.includes('joy') || lowerText.includes('celebrate')) {
      return 'uplifting';
    }
    
    if (lowerText.includes('sad') || lowerText.includes('loss') || lowerText.includes('grief')) {
      return 'melancholic';
    }
    
    if (lowerText.includes('mystery') || lowerText.includes('secret') || lowerText.includes('unknown')) {
      return 'mysterious';
    }
    
    if (lowerText.includes('action') || lowerText.includes('fast') || lowerText.includes('energy')) {
      return 'energetic';
    }
    
    if (lowerText.includes('peace') || lowerText.includes('calm') || lowerText.includes('serene')) {
      return 'peaceful';
    }
    
    return 'neutral';
  }
  
  /**
   * Suggest camera angles based on content
   */
  static suggestCameraAngle(text: string): string {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('hero') || lowerText.includes('power') || lowerText.includes('strong')) {
      return 'low angle shot looking up';
    }
    
    if (lowerText.includes('vast') || lowerText.includes('landscape') || lowerText.includes('city')) {
      return 'wide establishing shot';
    }
    
    if (lowerText.includes('intimate') || lowerText.includes('personal') || lowerText.includes('close')) {
      return 'close-up shot';
    }
    
    if (lowerText.includes('action') || lowerText.includes('dynamic')) {
      return 'dynamic dutch angle';
    }
    
    return 'eye-level medium shot';
  }
}
