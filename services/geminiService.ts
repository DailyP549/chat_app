import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";

const MODEL_ID = 'gemini-2.5-flash';

export class GeminiService {
  private ai: GoogleGenAI;
  private chatSession: Chat | null = null;

  constructor() {
    // API Key is injected via environment variable as per instructions
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  /**
   * Initializes or resets the chat session.
   */
  public startChat() {
    this.chatSession = this.ai.chats.create({
      model: MODEL_ID,
      config: {
        systemInstruction: "You are a helpful, concise, and friendly AI assistant. You format your responses using Markdown for clarity.",
      },
    });
  }

  /**
   * Sends a message to the model and yields chunks of the response.
   */
  public async *sendMessageStream(message: string): AsyncGenerator<string, void, unknown> {
    if (!this.chatSession) {
      this.startChat();
    }

    try {
      const result = await this.chatSession!.sendMessageStream({ message });
      
      for await (const chunk of result) {
        const responseChunk = chunk as GenerateContentResponse;
        if (responseChunk.text) {
          yield responseChunk.text;
        }
      }
    } catch (error) {
      console.error("Error in Gemini stream:", error);
      throw error;
    }
  }

  public clearChat() {
    this.chatSession = null;
    this.startChat();
  }
}

// Export a singleton instance for simplicity in this specific app structure
export const geminiService = new GeminiService();
