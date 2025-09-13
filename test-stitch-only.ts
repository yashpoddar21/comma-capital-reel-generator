import { stitchTool } from './src/mastra/tools/stitch-tool';
import fs from 'fs';
import path from 'path';

async function testStitchOnly() {
  console.log('🎬 Testing AUDIO + VIDEO STITCHING ONLY...\n');
  console.log('⚠️ Note: This will NOT use any API credits - just FFmpeg locally');
  
  // Find the latest audio and video files
  const audioDir = './generated-audio';
  const videoDir = './generated-videos';
  
  try {
    // Get latest audio file
    const audioFiles = fs.readdirSync(audioDir)
      .filter(file => file.endsWith('.mp3'))
      .map(file => ({
        name: file,
        path: path.join(audioDir, file),
        time: fs.statSync(path.join(audioDir, file)).mtime
      }))
      .sort((a, b) => b.time.getTime() - a.time.getTime());
    
    // Get latest video file  
    const videoFiles = fs.readdirSync(videoDir)
      .filter(file => file.endsWith('.mp4'))
      .map(file => ({
        name: file,
        path: path.join(videoDir, file),
        time: fs.statSync(path.join(videoDir, file)).mtime
      }))
      .sort((a, b) => b.time.getTime() - a.time.getTime());
    
    if (audioFiles.length === 0) {
      throw new Error('No audio files found in generated-audio/');
    }
    
    if (videoFiles.length === 0) {
      throw new Error('No video files found in generated-videos/');
    }
    
    const latestAudio = audioFiles[0];
    const latestVideo = videoFiles[0];
    
    console.log('📁 Files to stitch:');
    console.log(`🎤 Audio: ${latestAudio.name} (${Math.round(fs.statSync(latestAudio.path).size / 1024)} KB)`);
    console.log(`🎥 Video: ${latestVideo.name} (${Math.round(fs.statSync(latestVideo.path).size / 1024)} KB)`);
    
    console.log('\n🔧 Starting stitching process...');
    const startTime = Date.now();
    
    // Call the stitch tool directly
    const result = await stitchTool.execute({
      context: {
        audioPath: latestAudio.path,
        videoPath: latestVideo.path,
        outputFile: `final_reel_${Date.now()}.mp4`,
        chunkIndex: 1,
        outputDir: 'final-reels'
      }
    });
    
    const duration = Math.round((Date.now() - startTime) / 1000);
    
    console.log('\n✅ STITCHING COMPLETED!');
    console.log(`⏱️ Stitching time: ${duration} seconds`);
    console.log('\n📊 Stitching Result:');
    console.log(JSON.stringify(result, null, 2));
    
    // Check if final file exists
    if (result.stitchedPath && fs.existsSync(result.stitchedPath)) {
      const finalStats = fs.statSync(result.stitchedPath);
      console.log(`\n🎬 Final reel created: ${path.basename(result.stitchedPath)}`);
      console.log(`📊 Final file size: ${Math.round(finalStats.size / 1024)} KB`);
      console.log(`📁 Location: ${result.stitchedPath}`);
      
      console.log('\n🎯 SUCCESS: Your complete reel is ready!');
      console.log('🚀 You can now play the final video file.');
    } else {
      console.log('\n❌ Final reel file not found - check stitching process');
    }
    
  } catch (error) {
    console.error('\n❌ STITCHING FAILED:');
    console.error('Error:', error.message);
    
    if (error.message.includes('ffmpeg')) {
      console.log('\n💡 Fix: Install FFmpeg first:');
      console.log('   brew install ffmpeg');
    }
    
    if (error.message.includes('not found')) {
      console.log('\n💡 Fix: Make sure audio and video files exist:');
      console.log('   - Check generated-audio/ directory');
      console.log('   - Check generated-videos/ directory');
    }
  }
}

// Run the test
testStitchOnly();
