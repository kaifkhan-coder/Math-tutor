import { GoogleGenAI, Chat, Content, Part } from "@google/genai";
import { ModelName } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";

class GeminiService {
  private ai: GoogleGenAI;
  private chatSession: Chat | null = null;

  constructor() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API_KEY is not defined in process.env");
    }
    this.ai = new GoogleGenAI({ apiKey: apiKey || '' });
  }

  /**
   * Initializes or resets the chat session with the specific configuration
   * for the Socratic Math Tutor (Thinking mode enabled).
   */
  public startChat() {
    this.chatSession = this.ai.chats.create({
      model: ModelName.GEMINI_3_PRO_PREVIEW,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        thinkingConfig: {
          thinkingBudget: 32768, // Max budget for pro model
        },
        // explicitly NOT setting maxOutputTokens as per instructions
      },
    });
  }

  /**
   * Sends a message to the model, optionally with an image.
   * Returns an async generator to stream the response.
   */
  public async *sendMessageStream(text: string, imageBase64?: string) {
    if (!this.chatSession) {
      this.startChat();
    }

    if (!this.chatSession) {
      throw new Error("Failed to initialize chat session.");
    }

    const parts: Part[] = [];

    // Add image if present
    if (imageBase64) {
      // Strip prefix if present (e.g., "data:image/jpeg;base64,")
      const base64Data = imageBase64.split(',')[1] || imageBase64;
      const mimeType = imageBase64.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/)?.[1] || 'image/jpeg';
      
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: base64Data,
        },
      });
    }

    // Add text
    if (text) {
      parts.push({ text });
    }

    // Gemini SDK expects 'message' parameter which can be a string or Part[]
    // However, the typed definition for sendMessageStream usually expects a string or specific input type.
    // The SDK supports passing Part[] indirectly via an object or just the contents.
    // Checking SDK docs via guidelines: chat.sendMessageStream({ message: ... })
    
    try {
      const result = await this.chatSession.sendMessageStream({
        message: parts.length === 1 && parts[0].text ? parts[0].text : parts
      });

      for await (const chunk of result) {
        // The chunk is of type GenerateContentResponse
        // We yield the text accumulator
        if (chunk.text) {
            yield chunk.text;
        }
      }
    } catch (error) {
      console.error("Error in sendMessageStream:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
