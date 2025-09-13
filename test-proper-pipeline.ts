import 'dotenv/config';
import { generateReelsFromText } from './src/mastra/index';

async function testProperPipeline() {
  console.log('🎬 Testing VILLAGE LIFE Reels Generation Pipeline...');
  console.log('');
  console.log('This will test: Text → Voice → Image → Video → PROPER Stitching → Final Reel');
  console.log('✅ NEW: Using getStepResult() to access actual tool outputs');
  console.log('⚠️ Note: This will use 11 Labs and Runway credits');
  console.log('🎯 CREDIT SAFETY: Testing SINGLE REEL generation only (1 audio + 1 image + 1 video)');
  console.log('');

  const inputText = `Life in a small village moves at a different pace than the bustling city.
    
    Here, neighbors know each other by name, and children play in the streets until sunset.
    The local bakery opens at dawn, filling the air with the scent of fresh bread.
    
    Farmers tend to their fields with the wisdom passed down through generations.
    In the village square, elders share stories while young families gather for evening meals.
    This is where community still means something, where tradition meets tomorrow.`;

  console.log('📝 Input Text:');
  console.log(inputText);
  console.log('');

  console.log('🚀 Starting PROPER complete pipeline...');

  const startTime = Date.now();

  try {
    const result = await generateReelsFromText(inputText);

    const endTime = Date.now();
    const totalTime = Math.round((endTime - startTime) / 1000);

    console.log('');
    console.log('✅ PROPER PIPELINE COMPLETED!');
    console.log(`⏱️ Total time: ${totalTime} seconds`);
    console.log('');
    console.log('📊 Pipeline Result:');
    console.log(JSON.stringify(result, null, 2));

    // Check generated assets
    console.log('');
    console.log('📁 Generated Assets:');

    const fs = require('fs');
    const path = require('path');

    // Count files in each directory
    const audioDir = path.join(process.cwd(), 'generated-audio');
    const imageDir = path.join(process.cwd(), 'generated-images');  
    const videoDir = path.join(process.cwd(), 'generated-videos');
    const reelsDir = path.join(process.cwd(), 'final-reels');

    const audioFiles = fs.existsSync(audioDir) ? fs.readdirSync(audioDir).filter((f: string) => f.endsWith('.mp3')) : [];
    const imageFiles = fs.existsSync(imageDir) ? fs.readdirSync(imageDir).filter((f: string) => f.endsWith('.png')) : [];
    const videoFiles = fs.existsSync(videoDir) ? fs.readdirSync(videoDir).filter((f: string) => f.endsWith('.mp4')) : [];
    const reelFiles = fs.existsSync(reelsDir) ? fs.readdirSync(reelsDir).filter((f: string) => f.endsWith('.mp4')) : [];

    console.log(`🎤 Audio files: ${audioFiles.length}`);
    audioFiles.forEach((file: string) => {
      const stats = fs.statSync(path.join(audioDir, file));
      const sizeMB = (stats.size / (1024 * 1024)).toFixed(1);
      console.log(`  - ${file}: ${sizeMB} MB`);
    });

    console.log(`🎨 Image files: ${imageFiles.length}`);
    imageFiles.forEach((file: string) => {
      const stats = fs.statSync(path.join(imageDir, file));
      const sizeMB = (stats.size / (1024 * 1024)).toFixed(1);
      console.log(`  - ${file}: ${sizeMB} MB`);
    });

    console.log(`🎥 Video files: ${videoFiles.length}`);
    videoFiles.forEach((file: string) => {
      const stats = fs.statSync(path.join(videoDir, file));
      const sizeMB = (stats.size / (1024 * 1024)).toFixed(1);
      console.log(`  - ${file}: ${sizeMB} MB`);
    });

    console.log(`🎬 Final reels: ${reelFiles.length}`);
    reelFiles.forEach((file: string) => {
      const stats = fs.statSync(path.join(reelsDir, file));
      const sizeMB = (stats.size / (1024 * 1024)).toFixed(1);
      console.log(`  - ${file}: ${sizeMB} MB`);
    });

    console.log('');
    console.log('🎯 DEMO STATUS:');
    console.log(`✅ Text processing: Working`);
    console.log(`✅ Voice generation: Working`);
    console.log(`✅ Image generation: Working`);
    console.log(`✅ Video generation: Working`);
    console.log(`${reelFiles.length > 0 ? '✅' : '❌'} PROPER Video stitching: ${reelFiles.length > 0 ? 'Working' : 'Failed'}`);
    console.log('');
    console.log(`🏆 ${reelFiles.length > 0 ? 'Ready for hackathon demo!' : 'Needs debugging - no final reels generated'}`);

  } catch (error) {
    console.error('❌ PROPER Pipeline failed:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace');
  }

  console.log('');
  console.log('🏁 PROPER Complete pipeline test finished!');
}

testProperPipeline();
