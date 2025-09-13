# Hackathon Demo Setup

## 🚀 Quickest Option: Local Demo (Recommended)

Run everything locally on your laptop during the demo:

1. **Start the backend:**
   ```bash
   npm run dev
   ```

2. **Open the frontend:**
   ```bash
   open frontend/index.html
   ```

3. **Demo Flow:**
   - Show the simple, clean UI
   - Type a prompt (keep it short for faster generation)
   - Select a style
   - Click generate and wait ~60-90 seconds
   - Show the generated video playing in the browser

## 💡 Pro Tips for Demo:

1. **Pre-generate a few reels** before the demo:
   ```bash
   npm run generate
   ```
   Save them in `final-reels/` to show instant results if needed

2. **Use shorter prompts** (50-100 chars) for faster generation during live demo

3. **Have backup plan**: If live generation fails, show pre-generated reels

## 🌐 Alternative: Deploy to Railway/Render

If you want a live URL to share:

### Railway (Easiest)
1. Install Railway CLI: `npm install -g @railway/cli`
2. Login: `railway login`
3. Deploy: `railway up`
4. Get URL: `railway open`

### Render
1. Push to GitHub
2. Connect repo on render.com
3. Set build command: `npm install`
4. Set start command: `npm run dev`
5. Deploy (takes ~5 mins)

## 📱 For Hackathon Judges:

Show them:
1. **The Problem**: Creating engaging video content is time-consuming
2. **Your Solution**: AI-powered reel generator with style options
3. **Live Demo**: Generate a reel in real-time
4. **Technical Stack**: Mastra.ai, Runway ML, 11Labs, OpenAI
5. **Future Vision**: Mobile app, more styles, character consistency

## 🎯 Demo Script:

"Hi! I built an AI Reel Generator that turns any text into a styled video in seconds.

Watch this - I'll type 'A futuristic city at sunset' and select 'Cyberpunk' style.

[Click Generate]

While it's processing, here's what's happening:
- AI analyzes the text and enhances it with the chosen style
- Generates a matching voiceover with 11Labs
- Creates a stunning image with Runway ML
- Animates it into a video
- Stitches everything together

[Show result]

And there you have it - a professional reel ready for social media!"
