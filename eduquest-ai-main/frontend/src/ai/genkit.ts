import { genkit } from 'genkit';
import { chroma } from 'genkitx-chromadb';
import { googleAI } from '@genkit-ai/googleai';

const AI_SERVER_URL = 'http://localhost:8000/generate';

/**
 * EduQuest AI Genkit Configuration
 */
export const ai = genkit({
  plugins: [
    googleAI({ 
      apiKey: process.env.GOOGLE_GENAI_API_KEY,
      apiVersion: 'v1'
    }),
  ],
});

// Defining the model formally with a strict return type
export const localModel = (ai as any).defineModel(
  {
    name: 'eduquest-finetuned',
    label: 'EduQuest Fine-tuned Model',
  },
  async (input: any) => {
    const prompt = input.messages?.[input.messages.length - 1]?.content?.[0]?.text || "";
    
    try {
      const response = await fetch(AI_SERVER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt,
          max_tokens: 1024,
          temperature: 0.7,
        }),
      });

      const data = await response.json();
      console.log("📝 [Local AI Output]:", data.response?.substring(0, 200) + "...");
      
      return {
        message: {
          role: 'model' as const,
          content: [{ text: data.response || "" }],
        }
      };
    } catch (error) {
      return {
        message: {
          role: 'model' as const,
          content: [{ text: "EduQuest AI Server connection failed. Please ensure py -3.12 ai_server.py is running." }],
        }
      };
    }
  }
);
