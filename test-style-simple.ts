import 'dotenv/config';
import { StyleAnalyzer, PromptEnhancer, getAvailableStyles } from './src/mastra/styles';

console.log('🎨 Testing Style System Directly...\n');

// Show available styles
console.log('Available styles:', getAvailableStyles().join(', '));
console.log('\n---\n');

// Test 1: Cyberpunk text analysis
const cyberpunkText = `In the neon-drenched streets of Neo Tokyo, 
where technology merges with humanity, a lone hacker discovers 
a digital conspiracy that could reshape the future of cyberspace.`;

console.log('=== TEST 1: Cyberpunk Text ===');
console.log('Input:', cyberpunkText);

const cyberpunkSuggestions = StyleAnalyzer.analyzeText(cyberpunkText);
console.log('\nStyle suggestions:');
cyberpunkSuggestions.forEach(s => {
  console.log(`- ${s.style} (confidence: ${(s.confidence * 100).toFixed(0)}%) - ${s.reason}`);
});

const cyberpunkMood = StyleAnalyzer.detectMood(cyberpunkText);
console.log(`\nDetected mood: ${cyberpunkMood}`);

const cyberpunkCamera = StyleAnalyzer.suggestCameraAngle(cyberpunkText);
console.log(`Suggested camera: ${cyberpunkCamera}`);

// Create enhanced prompt
const basePrompt1 = 'A scene showing the main character';
const enhancedPrompt1 = PromptEnhancer.autoEnhance(basePrompt1, cyberpunkText);
console.log(`\nBase prompt: "${basePrompt1}"`);
console.log(`Enhanced prompt: "${enhancedPrompt1}"`);

console.log('\n---\n');

// Test 2: Studio Ghibli text
const ghibliText = `A peaceful morning in the countryside, where ancient 
spirits dwell among the trees. The wind whispers secrets through the 
leaves as nature awakens with magical beauty.`;

console.log('=== TEST 2: Studio Ghibli Text ===');
console.log('Input:', ghibliText);

const ghibliSuggestions = StyleAnalyzer.analyzeText(ghibliText);
console.log('\nStyle suggestions:');
ghibliSuggestions.forEach(s => {
  console.log(`- ${s.style} (confidence: ${(s.confidence * 100).toFixed(0)}%) - ${s.reason}`);
});

// Force Studio Ghibli style
const basePrompt2 = 'A scene showing the environment';
const enhancedPrompt2 = PromptEnhancer.enhance(basePrompt2, { style: 'Studio Ghibli' });
console.log(`\nBase prompt: "${basePrompt2}"`);
console.log(`Enhanced with Studio Ghibli: "${enhancedPrompt2}"`);

console.log('\n---\n');

// Test 3: Comic Book text
const comicText = `With great power comes great responsibility! 
Our hero leaps into action, ready to save the city from the 
villainous threat that looms over the skyline.`;

console.log('=== TEST 3: Comic Book Text ===');
console.log('Input:', comicText);

const comicSuggestions = StyleAnalyzer.analyzeText(comicText);
console.log('\nStyle suggestions:');
comicSuggestions.forEach(s => {
  console.log(`- ${s.style} (confidence: ${(s.confidence * 100).toFixed(0)}%) - ${s.reason}`);
});

// Create scene prompt
const scenePrompt = PromptEnhancer.createScenePrompt(comicText, 'Comic Book');
console.log(`\nComplete scene prompt with Comic Book style:`);
console.log(`"${scenePrompt}"`);

console.log('\n✅ Style system test complete!');
