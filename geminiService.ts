
import { GoogleGenAI } from "@google/genai";
import { AbilityScores } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateCharacterName(race: string, className: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a traditional AD&D fantasy name for a ${race} ${className}. Return ONLY the name.`,
    });
    return response.text?.trim() || "Adventurer";
  } catch (e) {
    console.error(e);
    return "Eldritch Storm";
  }
}

export async function getDMAdvice(scores: AbilityScores): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a Dungeon Master from the 1970s. Given these AD&D 1st Ed attributes: STR:${scores.STR}, INT:${scores.INT}, WIS:${scores.WIS}, DEX:${scores.DEX}, CON:${scores.CON}, CHA:${scores.CHA}. Briefly advise on the best race and class. Keep it short and flavor-focused.`,
    });
    return response.text || "Your attributes suggest you should seek glory as a Fighter!";
  } catch (e) {
    return "A balanced set of traits. The path of the Fighter is always open.";
  }
}

export async function generatePortrait(race: string, className: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `High quality character portrait of an AD&D ${race} ${className} in Dungeons & Dragons 5th Edition art style, epic lighting, fantasy atmosphere, centered.`,
          },
        ],
      },
    });
    
    for (const part of response.candidates?.[0]?.content.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return "https://picsum.photos/400/600";
  } catch (e) {
    console.error(e);
    return "https://picsum.photos/400/600";
  }
}
