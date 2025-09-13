# 🎬 AI Reels Generator (4-Hour Hackathon Version)

**SIMPLIFIED FOR HACKATHON SUCCESS** - Focus on working demo over complexity.

## 🎯 REALISTIC 4-Hour Goals
- **Text → Audio → Video → Final Reels** (the core product!)
- **Single Agent Network** using template architecture
- **Runway API** for video generation (you have credits)
- **11 Labs API** for audio generation (you have credits)
- **Working Mastra playground demo** 
- **Export as MP4 reels** 

---

## 🚀 Simplified Features (What We Can Actually Build)

### ✅ PHASE 1: Core Working Demo (2.5 hours)
- **Text Chunking Agent:** Split text into 3-4 key snippets (15-30s each)
- **Voice Agent (11 Labs):** Generate narration MP3 for each snippet  
- **Video Agent (Runway):** Create background videos (9:16, match audio duration)
- **Basic Export:** Individual MP4 files per snippet

### ✅ PHASE 2: Polish & Demo (1.5 hours)  
- **Agent Network:** Chain all agents automatically
- **Mastra Playground:** Working demo interface
- **Stitch Agent:** Combine audio + video with simple overlay (optional)
- **Export formats:** Individual MP4 reels ready to post

---

## 🛠️ Simplified Technical Stack (From Template)
- **Backend:** Mastra (copy template architecture)
- **Agents:** 4 core agents (Chunker, Voice, Video, Export)
- **Voice Generation:** 11 Labs TTS API (you have credits)
- **Video Generation:** Runway API (you have credits)  
- **Export:** MP4 file generation
- **Demo:** Mastra playground (built-in)

---

## 🤖 Simplified AI Agents (Based on Template)

### 1. Text Chunking Agent
- **Input:** Long text (LinkedIn post, article)
- **Output:** 3-4 snippets (50-80 words each) + visual prompts
- **Based on:** Template's script generator agent

### 2. Voice Agent (11 Labs)
- **Input:** Text snippet
- **Output:** MP3 narration file (15-30s duration)
- **API:** 11 Labs TTS (you have credits)

### 3. Video Agent (Runway)  
- **Input:** Visual prompt + duration (from audio length)
- **Output:** MP4 background video (9:16 aspect ratio)
- **API:** Runway Gen-3 (you have credits)

### 4. Export Agent
- **Input:** Audio MP3 + Video MP4 per snippet
- **Output:** Final MP4 reels (audio + video combined)
- **Based on:** Template's export agent (adapted for video)

---

## 📊 Hackathon Success Metrics
✅ Text input → 3-4 video reels (working)
✅ Each reel has AI voice narration + AI video background
✅ Export as downloadable MP4 files
✅ Works in Mastra playground
✅ Demo ready for judges (actual video reels!)

---

## 📁 Simplified Project Structure (Copy Template)

```
src/mastra/
├── agents/
│   ├── text-chunking-agent.ts    # Split text into snippets
│   ├── voice-agent.ts            # 11 Labs TTS generation
│   ├── video-agent.ts            # Runway video generation  
│   └── export-agent.ts           # Combine audio+video to MP4
├── agentnetwork/
│   └── reels-network.ts          # Chain agents (from template)
├── schemas/
│   └── reels-schema.ts           # Simple schemas
├── tools/
│   ├── text-chunking-tool.ts
│   ├── voice-generation-tool.ts  # 11 Labs API
│   ├── video-generation-tool.ts  # Runway API
│   └── export-tool.ts            # ffmpeg or simple combination
└── index.ts                      # Main exports (from template)
```

---

## ⚡ 4-Hour Execution Plan

### Hour 1: Setup & Text Chunking
- Copy template structure to our project
- Create text-chunking-agent.ts 
- Test chunking in playground

### Hour 2: Voice Generation (11 Labs)
- Create voice-agent.ts with 11 Labs API
- Test voice generation in playground
- Ensure proper MP3 output

### Hour 3: Video Generation (Runway)
- Create video-agent.ts with Runway API
- Test video generation (9:16 aspect ratio)
- Ensure duration matches audio

### Hour 4: Export & Demo
- Create export-agent.ts (combine audio+video)
- Chain all agents in network
- Test full pipeline and prepare demo

---

## 🎯 Demo Script (For Judges)
1. **Input:** "Paste LinkedIn post about AI trends"
2. **Show:** Mastra playground processing each agent
3. **Output:** 3-4 complete video reels with AI voice + AI visuals
4. **Export:** Download MP4 files ready to post
5. **Pitch:** "Transform any text into viral reels in minutes - scales to any content!"

---

## ✅ Why This Will Work
- **Template proven:** Architecture already works
- **API credits:** You have 11 Labs + Runway credits ready
- **Simple API calls:** Both APIs are straightforward to integrate
- **Mastra playground:** Built-in demo interface
- **4-hour scope:** Realistic with working APIs
- **Judge-friendly:** Actual video reels are incredibly impressive!

---

## 🚀 Post-Hackathon Roadmap
- Advanced video effects and transitions
- Multiple voice options and styles
- Automated caption generation
- Custom branding and templates
- Social media auto-posting
- REST API for frontend integration
