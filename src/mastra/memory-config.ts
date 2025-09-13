import { Memory } from '@mastra/memory';
import { LibSQLStore, LibSQLVector } from '@mastra/libsql';
import { openai } from '@ai-sdk/openai';

/**
 * Create memory instance for individual agents
 * Simplified for hackathon - focused on reels generation context
 */
export const createAgentMemory = () => {
  return new Memory({
    storage: new LibSQLStore({
      url: "file:mastra-memory.db",
    }),
    vector: new LibSQLVector({
      connectionUrl: "file:mastra-memory.db",
    }),
    embedder: openai.embedding('text-embedding-3-small'),
    options: {
      lastMessages: 10, // Reduced for hackathon speed
      semanticRecall: {
        topK: 5,
        messageRange: {
          before: 2,
          after: 1,
        },
        scope: 'resource',
      },
      workingMemory: {
        enabled: true,
        scope: 'resource',
        template: `# Reels Generation Context

## Current Project
- **Project Type**: AI Reels Generation
- **Input Text**: 
- **Target Reels**: 3-4 short reels
- **Current Phase**: [Chunking/Voice/Video/Stitch/Export]

## Generation Preferences
- **Style**: Cinematic
- **Duration**: 15-30 seconds per reel
- **Aspect Ratio**: 9:16 (vertical)
- **Voice Style**: Engaging, clear narration

## Pipeline Status
- **Text Chunked**: [Yes/No]
- **Audio Generated**: [Yes/No] 
- **Video Generated**: [Yes/No]
- **Reels Stitched**: [Yes/No]
- **Export Ready**: [Yes/No]`,
      },
      threads: {
        generateTitle: true,
      },
    },
  });
};

/**
 * Create memory for the reels network
 */
export const createReelsNetworkMemory = () => {
  return new Memory({
    storage: new LibSQLStore({
      url: "file:mastra-memory.db",
    }),
    vector: new LibSQLVector({
      connectionUrl: "file:mastra-memory.db",
    }),
    embedder: openai.embedding('text-embedding-3-small'),
    options: {
      lastMessages: 5, // Keep it simple for hackathon
      semanticRecall: {
        topK: 3,
        messageRange: {
          before: 1,
          after: 1,
        },
        scope: 'resource',
      },
      workingMemory: {
        enabled: true,
        template: `# Reels Network Memory

## Current Pipeline
- **Input Text**: 
- **Chunks Generated**: [0/3]
- **Audio Files**: [0/3]  
- **Video Files**: [0/3]
- **Final Reels**: [0/3]

## Agent Status
- **Text Chunking Agent**: [Idle/Working/Complete]
- **Voice Agent**: [Idle/Working/Complete]
- **Video Agent**: [Idle/Working/Complete]
- **Stitch Agent**: [Idle/Working/Complete]

## Quality Check
- **All files generated**: [Yes/No]
- **Sync verified**: [Yes/No]
- **Ready for demo**: [Yes/No]`,
      },
    },
  });
};
