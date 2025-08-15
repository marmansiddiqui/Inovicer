import { GoogleGenAI, Type } from "@google/genai";

// Ensure the API_KEY is available in the environment variables
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("API_KEY for Gemini is not set in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateDescriptionSuggestions = async (itemName: string): Promise<string[]> => {
  if (!navigator.onLine) {
    throw new Error("AI suggestions require an internet connection.");
  }
  
  if (!API_KEY) {
    console.warn("Cannot generate suggestions because Gemini API key is not configured.");
    throw new Error("AI features are not configured.");
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate 3 professional, concise descriptions for an invoice item named "${itemName}". Each description should be a single sentence.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
                description: "A concise, professional description for the invoice item.",
              },
            },
          },
        },
        thinkingConfig: { thinkingBudget: 0 } // Low latency for UI interactions
      },
    });

    const jsonText = response.text.trim();
    if (!jsonText) return [];
    
    const parsed = JSON.parse(jsonText);
    return parsed.suggestions || [];
  } catch (error) {
    console.error("Error generating suggestions from Gemini API:", error);
    // Re-throw a more generic error for the UI
    throw new Error("Could not get suggestions from AI.");
  }
};