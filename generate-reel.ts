import 'dotenv/config';
import { voiceGenerationTool } from './src/mastra/tools/voice-generation-tool';
import { imageGenerationTool } from './src/mastra/tools/image-generation-tool';
import { videoGenerationTool } from './src/mastra/tools/video-generation-tool';
import { stitchTool } from './src/mastra/tools/stitch-tool';
import { PromptEnhancer, StyleAnalyzer, getAvailableStyles } from './src/mastra/styles';

/**
 * Generate a complete reel from text and style
 * This is the main function users will call
 */
export async function generateReel(text: string, style?: string) {
  console.log('\n🎬 REEL GENERATOR - Starting...');
  console.log(`📝 Input: "${text.substring(0, 100)}..."`);
  
  // If no style provided, auto-detect
  if (!style) {
    const suggestions = StyleAnalyzer.analyzeText(text);
    style = suggestions[0]?.style || 'Cinematic';
    console.log(`🎨 Auto-detected style: ${style}`);
  } else {
    console.log(`🎨 Using style: ${style}`);
  }

  const context = {} as any;

  try {
    // Step 1: Generate Voice
    console.log('\n📢 Step 1/4: Generating voice narration...');
    const voiceResult = await voiceGenerationTool.execute({
      context: {
        text: text.substring(0, 150), // Shorten for 12 second narration
        chunkIndex: 1,
        voiceId: '21m00Tcm4TlvDq8ikWAM', // Rachel voice
        stability: 0.5,
        similarityBoost: 0.5,
        outputDir: 'generated-audio'
      },
      mastra: {} as any,
      runId: 'reel-' + Date.now(),
      runtimeContext: context
    });
    console.log(`✅ Voice generated: ${voiceResult.audioPath}`);

    // Step 2: Generate Image with style
    console.log('\n🖼️ Step 2/4: Generating styled image...');
    const basePrompt = `Create a single engaging 9:16 background image for this narration: "${text}"`;
    const enhancedPrompt = PromptEnhancer.enhance(basePrompt, { style });
    
    const imageResult = await imageGenerationTool.execute({
      context: {
        visualPrompt: enhancedPrompt,
        ratio: '720:1280',
        chunkIndex: 1,
        outputDir: 'generated-images'
      },
      mastra: {} as any,
      runId: 'reel-' + Date.now(),
      runtimeContext: context
    });
    console.log(`✅ Image generated: ${imageResult.imagePath}`);

    // Step 3: Generate Video from Image
    console.log('\n🎥 Step 3/4: Animating image to video...');
    const videoResult = await videoGenerationTool.execute({
      context: {
        imagePath: imageResult.imagePath,
        motionPrompt: `Animate this ${style} style image with subtle, engaging motion`,
        duration: 10, // Match audio duration
        aspectRatio: '9:16',
        chunkIndex: 1,
        outputDir: 'generated-videos'
      },
      mastra: {} as any,
      runId: 'reel-' + Date.now(),
      runtimeContext: context
    });
    console.log(`✅ Video generated: ${videoResult.videoPath}`);

    // Step 4: Stitch Audio and Video
    console.log('\n🎞️ Step 4/4: Creating final reel...');
    const stitchResult = await stitchTool.execute({
      context: {
        audioPath: voiceResult.audioPath,
        videoPath: videoResult.videoPath,
        outputFile: `reel_${style.toLowerCase()}_${Date.now()}.mp4`,
        chunkIndex: 1,
        outputDir: 'final-reels'
      },
      mastra: {} as any,
      runId: 'reel-' + Date.now(),
      runtimeContext: context
    });
    console.log(`✅ Final reel created: ${stitchResult.stitchedPath}`);

    // Success!
    console.log('\n🎉 REEL GENERATION COMPLETE!');
    console.log('📁 Generated files:');
    console.log(`   🎤 Audio: ${voiceResult.audioPath}`);
    console.log(`   🖼️ Image: ${imageResult.imagePath}`);
    console.log(`   🎥 Video: ${videoResult.videoPath}`);
    console.log(`   🎬 Final: ${stitchResult.stitchedPath}`);
    console.log(`\n🎨 Style used: ${style}`);
    console.log(`⏱️ Duration: ${voiceResult.duration} seconds`);

    return {
      success: true,
      style,
      files: {
        audio: voiceResult.audioPath,
        image: imageResult.imagePath,
        video: videoResult.videoPath,
        final: stitchResult.stitchedPath
      },
      duration: voiceResult.duration
    };

  } catch (error) {
    console.error('\n❌ Error generating reel:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Example usage
async function main() {
  // Show available styles
  console.log('🎨 Available styles:', getAvailableStyles().join(', '));
  console.log('\n📌 Usage: npm run generate "your text" "style"');
  console.log('📌 Or leave style empty for auto-detection\n');

  // Get command line arguments
  const args = process.argv.slice(2);
  const text = args[0] || `In a world where AI and creativity merge, stunning visual stories 
    come to life with just a few words. This is the future of content creation.`;
  const style = args[1]; // Optional

  await generateReel(text, style);
}

// Run if called directly
if (require.main === module) {
  main();
}

export { getAvailableStyles };
