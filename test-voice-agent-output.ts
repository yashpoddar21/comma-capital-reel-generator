import 'dotenv/config';
import { voiceAgent } from './src/mastra/agents/voice-agent';

async function testVoiceAgentOutput() {
  console.log('🧪 Testing what voice agent actually returns...');
  
  try {
    const result = await voiceAgent.execute({
      messages: [{
        role: 'user',
        content: 'Create a single 10-15 second reel from this text: AI is transforming business. Companies are scaling faster than ever.'
      }]
    });
    
    console.log('🔍 Raw agent result type:', typeof result);
    console.log('🔍 Raw agent result keys:', Object.keys(result));
    console.log('🔍 Raw agent result content:', JSON.stringify(result, null, 2));
    
    // Check if there's a toolResults property
    if ('toolResults' in result) {
      console.log('🔧 Tool results found:', result.toolResults);
    }
    
  } catch (error) {
    console.error('❌ Voice agent test failed:', error);
  }
}

testVoiceAgentOutput();
