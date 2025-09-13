import 'dotenv/config';
import { voiceGenerationTool } from './src/mastra/tools/voice-generation-tool';
import { imageGenerationTool } from './src/mastra/tools/image-generation-tool';
import { PromptEnhancer, StyleAnalyzer } from './src/mastra/styles';

async function testDirectGeneration() {
  console.log('🚀 Testing Direct Tool Execution (No Workflow/Streaming)...\n');

  const text = `In the neon-drenched streets of Neo Tokyo, 
    where technology merges with humanity, a lone hacker discovers 
    a digital conspiracy that could reshape the future of cyberspace.`;

  const context = {} as any; // Simple context object

  try {
    // Step 1: Generate Voice
    console.log('🎤 Generating voice narration...');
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
      runId: 'test-run-' + Date.now(),
      registry: {} as any,
      llm: {} as any,
      runtimeContext: context
    });

    console.log('✅ Voice generated:', voiceResult);

    // Step 2: Analyze style and enhance prompt
    console.log('\n🎨 Analyzing style...');
    const styleSuggestions = StyleAnalyzer.analyzeText(text);
    console.log('Style suggestions:', styleSuggestions[0]);

    // Step 3: Generate Image with enhanced prompt
    console.log('\n🖼️ Generating image...');
    const basePrompt = `Create a single engaging 9:16 background image for this narration: "${text}"`;
    const enhancedPrompt = PromptEnhancer.enhance(basePrompt, { 
      style: styleSuggestions[0]?.style || 'Cinematic' 
    });
    
    console.log('Enhanced prompt:', enhancedPrompt.substring(0, 150) + '...');

    const imageResult = await imageGenerationTool.execute({
      context: {
        visualPrompt: enhancedPrompt,
        ratio: '720:1280',
        chunkIndex: 1,
        outputDir: 'generated-images'
      },
      mastra: {} as any,
      runId: 'test-run-' + Date.now(),
      registry: {} as any,
      llm: {} as any,
      runtimeContext: context
    });

    console.log('✅ Image generated:', imageResult);

    console.log('\n🎉 Direct generation test complete!');
    console.log('📁 Check these directories for output:');
    console.log('   - Audio: ./generated-audio/');
    console.log('   - Image: ./generated-images/');

  } catch (error) {
    console.error('❌ Error during direct generation:', error);
  }
}

// Run the test
testDirectGeneration();
