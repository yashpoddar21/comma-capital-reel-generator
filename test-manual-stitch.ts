import 'dotenv/config';
import { stitchTool } from './src/mastra/tools/stitch-tool';
import path from 'path';
import fs from 'fs';

async function testManualStitch() {
  console.log('🧪 Testing manual stitching with known file paths...');
  
  // Use the actual generated files
  const audioPath = '/Users/yashpoddar/comma-capital-reels-generator/generated-audio/single_reel_1757787778229.mp3';
  const videoPath = '/Users/yashpoddar/comma-capital-reels-generator/generated-videos/single_reel_video_1757787844379.mp4';
  
  // Verify files exist
  console.log('🔍 Checking files exist...');
  console.log(`🎤 Audio exists: ${fs.existsSync(audioPath)} - ${audioPath}`);
  console.log(`🎥 Video exists: ${fs.existsSync(videoPath)} - ${videoPath}`);
  
  if (!fs.existsSync(audioPath) || !fs.existsSync(videoPath)) {
    console.error('❌ Required files do not exist!');
    return;
  }
  
  try {
    console.log('🎬 Starting manual stitch...');
    const result = await stitchTool.execute({
      context: {
        audioPath: audioPath,
        videoPath: videoPath,
        outputFile: 'final_reel_manual_test.mp4',
        chunkIndex: 1,
        outputDir: 'final-reels'
      }
    });
    
    console.log('✅ Manual stitch result:', result);
    
    // Check if the final file was created
    const finalPath = path.join(process.cwd(), 'final-reels', 'final_reel_manual_test.mp4');
    console.log(`🎯 Final file exists: ${fs.existsSync(finalPath)} - ${finalPath}`);
    
  } catch (error) {
    console.error('❌ Manual stitch failed:', error);
  }
}

testManualStitch();
