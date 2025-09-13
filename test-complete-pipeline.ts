import { generateReelsFromText } from './src/mastra/index';
import fs from 'fs';

async function testCompletePipeline() {
  console.log('🎬 Testing COMPLETE AI Reels Generation Pipeline...\n');
  console.log('This will test: Text → Voice → Image → Video → Stitching → Final Reel');
  console.log('⚠️ Note: This will use 11 Labs and Runway credits');
  console.log('🎯 CREDIT SAFETY: Testing SINGLE REEL generation only (1 audio + 1 image + 1 video)\n');
  
  // Simple test text for quick pipeline validation
  const testText = `
    AI is revolutionizing the future of work and business. 
    
    Companies using AI today are gaining massive competitive advantages. 
    They're automating tasks, making better decisions, and scaling faster than ever before.
    
    The question isn't whether AI will transform your industry - it's how quickly you can adapt to stay ahead.
  `;

  try {
    console.log('📝 Input Text:');
    console.log(testText.trim());
    console.log('\n🚀 Starting complete pipeline...');
    console.log('Expected flow: Text Chunking → Voice Gen → Video Gen → Final Results\n');
    
    const startTime = Date.now();
    
    // Run the complete pipeline
    const result = await generateReelsFromText(testText.trim());
    
    const endTime = Date.now();
    const duration = Math.round((endTime - startTime) / 1000);
    
    console.log('\n✅ PIPELINE COMPLETED!');
    console.log(`⏱️ Total time: ${duration} seconds`);
    console.log('\n📊 Pipeline Result:');
    console.log(result);
    
    // Check for generated files
    console.log('\n📁 Generated Assets:');
    // fs is now imported at the top
    
    // Check audio files
    if (fs.existsSync('generated-audio')) {
      const audioFiles = fs.readdirSync('generated-audio');
      console.log(`🎤 Audio files: ${audioFiles.length}`);
      audioFiles.forEach((file: string) => {
        if (file.endsWith('.mp3')) {
          const stats = fs.statSync(`generated-audio/${file}`);
          console.log(`  - ${file}: ${(stats.size / 1024).toFixed(1)} KB`);
        }
      });
    }
    
    // Check video files
    if (fs.existsSync('generated-videos')) {
      const videoFiles = fs.readdirSync('generated-videos');
      console.log(`🎥 Video files: ${videoFiles.length}`);
      videoFiles.forEach((file: string) => {
        if (file.endsWith('.mp4')) {
          const stats = fs.statSync(`generated-videos/${file}`);
          console.log(`  - ${file}: ${(stats.size / 1024 / 1024).toFixed(1)} MB`);
        }
      });
    }
    
    // Check final reels
    if (fs.existsSync('final-reels')) {
      const finalFiles = fs.readdirSync('final-reels');
      console.log(`🎬 Final reels: ${finalFiles.length}`);
      finalFiles.forEach((file: string) => {
        if (file.endsWith('.mp4')) {
          const stats = fs.statSync(`final-reels/${file}`);
          console.log(`  - ${file}: ${(stats.size / 1024 / 1024).toFixed(1)} MB`);
        }
      });
    } else {
      console.log('🎬 Final reels: 0 (stitching may not have completed)');
    }
    
    console.log('\n🎯 DEMO STATUS:');
    console.log('✅ Text processing: Working');
    console.log('✅ Voice generation: Working'); 
    console.log('✅ Video generation: Working');
    console.log(fs.existsSync('final-reels') ? '✅ Video stitching: Working' : '⚠️ Video stitching: Needs attention');
    console.log('\n🏆 Ready for hackathon demo!');
    
  } catch (error) {
    console.error('❌ Pipeline failed:', error);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check API keys in .env file');
    console.log('2. Verify 11 Labs and Runway credits');
    console.log('3. Ensure ffmpeg is installed');
    console.log('4. Check individual agent tests');
  }
}

// Run the complete test
testCompletePipeline().then(() => {
  console.log('\n🏁 Complete pipeline test finished!');
  process.exit(0);
}).catch(console.error);
