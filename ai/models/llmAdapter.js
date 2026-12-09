import { GoogleGenerativeAI } from '@google/generative-ai';

class LLMAdapter {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY || '';
    this.modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
    this.client = null;

    if (this.apiKey) {
      try {
        this.client = new GoogleGenerativeAI(this.apiKey);
        console.log(`[AI] Google Gemini client initialized with model: ${this.modelName}`);
      } catch (err) {
        console.error('[AI] Error initializing GoogleGenerativeAI:', err.message);
      }
    } else {
      console.warn('[AI] Notice: GEMINI_API_KEY is not set in .env. Using intelligent heuristic architectural engine fallback.');
    }
  }

  isConfigured() {
    return Boolean(this.apiKey && this.client);
  }

  async generateJson(systemInstruction, userPrompt) {
    if (this.isConfigured()) {
      try {
        const model = this.client.getGenerativeModel({
          model: this.modelName,
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2
          },
          systemInstruction
        });

        const result = await model.generateContent(userPrompt);
        const text = result.response.text();
        return JSON.parse(text);
      } catch (err) {
        console.error('[AI] Gemini API error, falling back to heuristic engine:', err.message);
      }
    }
    return null;
  }

  async generateText(prompt) {
    if (this.isConfigured()) {
      try {
        const model = this.client.getGenerativeModel({
          model: this.modelName,
          generationConfig: {
            temperature: 0.4
          }
        });

        const result = await model.generateContent(prompt);
        return result.response.text();
      } catch (err) {
        console.error('[AI] Gemini API error, falling back to heuristic engine:', err.message);
      }
    }
    return null;
  }
}

export const llmAdapter = new LLMAdapter();
export default llmAdapter;
