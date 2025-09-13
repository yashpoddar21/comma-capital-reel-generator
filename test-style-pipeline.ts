import 'dotenv/config';
import { testGenerateReels } from './src/mastra/index';
import { getAvailableStyles } from './src/mastra/styles';

async function testStylePipeline() {
  console.log('🎨 Testing Enhanced Style Pipeline...');
  console.log('');
  console.log('Available styles:', getAvailableStyles().join(', '));
  console.log('');

  // Test 1: Auto-detect style (Cyberpunk should be detected)
  console.log('=== TEST 1: Auto-detect style ===');
  const cyberpunkText = `In the neon-drenched streets of Neo Tokyo, 
    where technology merges with humanity, a lone hacker discovers 
    a digital conspiracy that could reshape the future of cyberspace.`;

  console.log('📝 Input:', cyberpunkText);
  console.log('🎨 Style: Auto-detect');
  console.log('');

  try {
    const result1 = await testGenerateReels(cyberpunkText);
    console.log('✅ Test 1 completed!');
    console.log('📁 Generated files:', result1);
    console.log('');
  } catch (error) {
    console.error('❌ Test 1 failed:', error);
  }

  // Wait a bit between tests
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 2: Explicit style (Studio Ghibli)
  console.log('=== TEST 2: Explicit Studio Ghibli style ===');
  const ghibliText = `A peaceful morning in the countryside, where ancient 
    spirits dwell among the trees. The wind whispers secrets through the 
    leaves as nature awakens with magical beauty.`;

  console.log('📝 Input:', ghibliText);
  console.log('🎨 Style: Studio Ghibli');
  console.log('');

  try {
    const result2 = await testGenerateReels(ghibliText, 'Studio Ghibli');
    console.log('✅ Test 2 completed!');
    console.log('📁 Generated files:', result2);
    console.log('');
  } catch (error) {
    console.error('❌ Test 2 failed:', error);
  }

  // Wait a bit between tests
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 3: Different style (Comic Book)
  console.log('=== TEST 3: Comic Book style ===');
  const comicText = `With great power comes great responsibility! 
    Our hero leaps into action, ready to save the city from the 
    villainous threat that looms over the skyline.`;

  console.log('📝 Input:', comicText);
  console.log('🎨 Style: Comic Book');
  console.log('');

  try {
    const result3 = await testGenerateReels(comicText, 'Comic Book');
    console.log('✅ Test 3 completed!');
    console.log('📁 Generated files:', result3);
    console.log('');
  } catch (error) {
    console.error('❌ Test 3 failed:', error);
  }

  console.log('🏁 Style pipeline tests completed!');
  console.log('Check the generated-images folder to see the different styles applied.');
}

// Run the test
testStylePipeline().catch(console.error);
