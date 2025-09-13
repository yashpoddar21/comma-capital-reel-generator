# AI Reel Generator 🎬

Generate stunning AI-powered video reels with custom visual styles from simple text prompts.

## Features ✨

- **15+ Visual Styles**: Cyberpunk, Studio Ghibli, Cinematic, Anime, Fantasy, and more
- **Auto Style Detection**: AI automatically suggests the best style for your content
- **Complete Pipeline**: Text → Voice → Image → Video → Final Reel
- **High Quality Output**: 
  - Professional AI voice narration (11 Labs)
  - Stunning AI-generated visuals (Runway ML)
  - Smooth video animation
  - 9:16 vertical format perfect for social media

## Quick Start 🚀

### Installation

```bash
npm install
```

### Setup

Create a `.env` file with your API keys:

```env
OPENAI_API_KEY=your_openai_key
RUNWAY_API_KEY=your_runway_key
ELEVENLABS_API_KEY=your_elevenlabs_key
```

### Generate a Reel

```bash
# Auto-detect style
npm run generate "Your amazing story or message here"

# Specify a style
npm run generate "A mystical forest awakens at dawn" "Studio Ghibli"

# Cyberpunk example
npm run generate "The future of AI is here" "Cyberpunk"
```

## Available Styles 🎨

- **Cinematic** - Hollywood movie quality
- **Anime** - Japanese animation style
- **Cyberpunk** - Futuristic neon aesthetics
- **Fantasy** - Magical and mythical
- **Photorealistic** - Ultra-realistic
- **Watercolor** - Soft artistic paintings
- **Comic Book** - Bold graphic novel style
- **Noir** - Dark dramatic atmosphere
- **Minimalist** - Clean and simple
- **Retro 80s** - Nostalgic synthwave
- **Studio Ghibli** - Whimsical hand-drawn
- **Abstract** - Artistic and conceptual
- **Steampunk** - Victorian sci-fi
- **Documentary** - Realistic journalism
- **Pixar** - 3D animated charm

## Output Structure 📁

```
generated-audio/     # AI voice narration files
generated-images/    # Styled background images
generated-videos/    # Animated video files
final-reels/        # Complete reels ready to share
```

## Example Commands 🎯

```bash
# Business/Professional
npm run generate "Introducing our revolutionary AI platform" "Cinematic"

# Creative/Artistic
npm run generate "Where dreams and reality merge" "Abstract"

# Gaming/Tech
npm run generate "Level up your gaming experience" "Cyberpunk"

# Nature/Documentary
npm run generate "The secret life of urban wildlife" "Documentary"

# Children's Content
npm run generate "Once upon a time in a magical kingdom" "Pixar"
```

## Testing Tools 🧪

```bash
# Test style detection
npm run styles

# Test generation without video (faster, cheaper)
npm run generate:test
```

## How It Works 🔧

1. **Text Analysis**: AI analyzes your text to understand mood and content
2. **Style Selection**: Either uses your specified style or auto-detects the best match
3. **Voice Generation**: Creates professional narration (9-12 seconds)
4. **Image Creation**: Generates a styled background image with enhanced prompts
5. **Video Animation**: Brings the image to life with subtle motion
6. **Final Assembly**: Combines audio and video into a polished reel

## Tips 💡

- Keep text under 150 characters for optimal 12-second reels
- Let the AI auto-detect styles for best results
- Cyberpunk works great for tech/future content
- Studio Ghibli perfect for peaceful/nature content
- Use Cinematic for professional/business content

## Troubleshooting 🔧

If you encounter streaming errors with the workflow system, use the direct generation script:
```bash
npx tsx generate-reel.ts "Your text" "Style"
```

## License

MIT
