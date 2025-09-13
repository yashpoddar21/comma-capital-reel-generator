/**
 * Style definitions for AI image generation
 * Each style has a prefix and suffix that wraps around the base prompt
 */

export interface StyleDefinition {
  prefix: string;
  suffix: string;
  description: string;
  keywords?: string[]; // Keywords that might trigger this style
}

export const styleDefinitions: Record<string, StyleDefinition> = {
  'Cinematic': {
    prefix: 'Cinematic film still, photorealistic,',
    suffix: ', 4k resolution, hyper-detailed, professional color grading, sharp focus, dramatic lighting, anamorphic lens flare',
    description: 'Professional film-like quality with dramatic lighting and composition',
    keywords: ['movie', 'film', 'dramatic', 'professional']
  },
  
  'Anime': {
    prefix: 'Vibrant anime style illustration, key visual,',
    suffix: ', cel-shaded, detailed anime characters, trending on Pixiv, studio quality, by Makoto Shinkai',
    description: 'Japanese animation style with vibrant colors and expressive characters',
    keywords: ['anime', 'manga', 'japanese', 'animated']
  },
  
  'Cyberpunk': {
    prefix: 'Cyberpunk cityscape, futuristic,',
    suffix: ', neon-drenched atmosphere, high-tech low-life aesthetic, Blade Runner inspired, moody lighting, rain-slicked streets, holographic displays',
    description: 'Futuristic dystopian style with neon lights and tech elements',
    keywords: ['future', 'tech', 'neon', 'cyber', 'digital', 'ai']
  },
  
  'Fantasy': {
    prefix: 'Epic fantasy art, magical atmosphere,',
    suffix: ', detailed fantasy landscape, dramatic lighting, mystical elements, concept art quality, trending on ArtStation',
    description: 'Magical and mythical style perfect for fantasy narratives',
    keywords: ['magic', 'fantasy', 'wizard', 'dragon', 'mystical', 'enchanted']
  },
  
  'Photorealistic': {
    prefix: 'Ultra photorealistic photograph,',
    suffix: ', shot on Canon EOS R5, 85mm lens, natural lighting, high resolution, lifelike quality, professional photography',
    description: 'Highly realistic photographic style',
    keywords: ['realistic', 'photo', 'real', 'authentic', 'documentary']
  },
  
  'Watercolor': {
    prefix: 'Beautiful watercolor painting,',
    suffix: ', soft edges, flowing colors, artistic brushstrokes, on textured paper, delicate washes, traditional art style',
    description: 'Soft, artistic watercolor painting style',
    keywords: ['artistic', 'painting', 'soft', 'gentle', 'watercolor']
  },
  
  'Comic Book': {
    prefix: 'Dynamic comic book art style,',
    suffix: ', bold outlines, vibrant colors, halftone dots, action-packed composition, Marvel/DC inspired, speech bubbles potential',
    description: 'American comic book style with bold lines and vibrant colors',
    keywords: ['comic', 'superhero', 'action', 'pow', 'hero']
  },
  
  'Noir': {
    prefix: 'Film noir style, black and white,',
    suffix: ', high contrast shadows, 1940s detective aesthetic, moody atmosphere, venetian blind shadows, cigarette smoke',
    description: 'Classic black and white detective movie style',
    keywords: ['detective', 'mystery', 'dark', 'noir', 'shadow']
  },
  
  'Minimalist': {
    prefix: 'Minimalist design, clean composition,',
    suffix: ', simple geometric shapes, limited color palette, negative space, modern aesthetic, Scandinavian inspired',
    description: 'Clean and simple with focus on essential elements',
    keywords: ['simple', 'minimal', 'clean', 'modern']
  },
  
  'Retro 80s': {
    prefix: 'Retro 80s style, synthwave aesthetic,',
    suffix: ', neon pink and blue palette, geometric patterns, VHS glitch effects, Miami Vice vibes, nostalgic atmosphere',
    description: 'Nostalgic 1980s style with neon colors',
    keywords: ['80s', 'retro', 'vintage', 'synthwave', 'nostalgic']
  },
  
  'Studio Ghibli': {
    prefix: 'Studio Ghibli inspired artwork,',
    suffix: ', whimsical hand-drawn style, soft pastel colors, detailed backgrounds, peaceful atmosphere, Hayao Miyazaki influence',
    description: 'Whimsical Japanese animation style like Studio Ghibli films',
    keywords: ['ghibli', 'whimsical', 'peaceful', 'nature', 'spirited']
  },
  
  'Abstract': {
    prefix: 'Abstract artistic composition,',
    suffix: ', bold shapes and colors, contemporary art style, emotional expression, non-representational, gallery quality',
    description: 'Non-representational artistic style focusing on shapes and colors',
    keywords: ['abstract', 'artistic', 'creative', 'conceptual']
  },
  
  'Steampunk': {
    prefix: 'Steampunk illustration, Victorian era meets technology,',
    suffix: ', brass gears and cogs, steam-powered machinery, goggles and top hats, sepia tones, intricate mechanical details',
    description: 'Victorian-era inspired with mechanical and steam elements',
    keywords: ['steam', 'victorian', 'gears', 'mechanical', 'brass']
  },
  
  'Documentary': {
    prefix: 'Documentary style footage,',
    suffix: ', handheld camera feel, natural lighting, authentic moments, journalistic approach, real-world setting',
    description: 'Realistic documentary-style visuals',
    keywords: ['documentary', 'real', 'authentic', 'journalism', 'truth']
  },
  
  'Pixar': {
    prefix: 'Pixar animation style, 3D rendered,',
    suffix: ', colorful and expressive characters, family-friendly aesthetic, high quality CGI, emotional storytelling visual',
    description: '3D animation style similar to Pixar movies',
    keywords: ['pixar', '3d', 'animated', 'cgi', 'family']
  }
};

// Default style if none specified
export const DEFAULT_STYLE = 'Cinematic';

// Get all available style names
export const getAvailableStyles = (): string[] => {
  return Object.keys(styleDefinitions);
};

// Get style definition with fallback
export const getStyleDefinition = (styleName: string): StyleDefinition => {
  return styleDefinitions[styleName] || styleDefinitions[DEFAULT_STYLE];
};
