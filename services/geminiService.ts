import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedWord, Language } from "../types";
import { FALLBACK_WORDS } from "../constants";

let ai: GoogleGenAI | null = null;

try {
  if (process.env.API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  } else {
    console.warn("Gemini API Key missing. Using fallback mode.");
  }
} catch (error) {
  console.error("Failed to initialize Gemini client:", error);
}

export const fetchWordsForTheme = async (themePrompt: string): Promise<GeneratedWord[]> => {
  if (!ai) {
    await new Promise(resolve => setTimeout(resolve, 800));
    return mapFallbackWords();
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a list of 60 distinct words related to the topic: "${themePrompt}". 
      30 words should be in English, and 30 words should be in Spanish. 
      CRITICAL: Keep words SHORT (max 8 characters) so they fit in game grids.
      Ensure they are single words. Avoid duplicates.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            words: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  lang: { type: Type.STRING, enum: ["EN", "ES"] },
                },
                required: ["text", "lang"],
              },
            },
          },
          required: ["words"],
        },
      },
    });

    const result = JSON.parse(response.text || '{}');
    if (result.words && Array.isArray(result.words)) {
      return result.words.map((w: any) => ({
        text: w.text,
        lang: w.lang === 'EN' ? Language.EN : Language.ES
      }));
    }
    return mapFallbackWords();
  } catch (error) {
    console.error("Gemini API Error (Words):", error);
    return mapFallbackWords();
  }
};

// Returns Base64 strings, not HTMLImageElements
export const generateGameSpritesRaw = async (): Promise<{ player: string | null, boss: string | null }> => {
  if (!ai) return { player: null, boss: null };

  const rawAssets = { player: null as string | null, boss: null as string | null };

  try {
    // Generate Player Ship
    const playerPromise = ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: 'pixel art spaceship, top down view, blue neon, arcade style, futuristic, symmetry, black background' }],
      },
    });

    // Generate Boss Ship
    const bossPromise = ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: 'pixel art monster book, evil dictionary with teeth and eyes, boss video game sprite, dark fantasy, black background' }],
      },
    });

    const [playerRes, bossRes] = await Promise.all([playerPromise, bossPromise]);

    for (const part of playerRes.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        rawAssets.player = `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    for (const part of bossRes.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        rawAssets.boss = `data:image/png;base64,${part.inlineData.data}`;
      }
    }

  } catch (error) {
    console.error("Gemini API Error (Sprites):", error);
  }

  return rawAssets;
};

const mapFallbackWords = (): GeneratedWord[] => {
  return FALLBACK_WORDS.map(w => ({
    text: w.text,
    lang: w.lang === 'EN' ? Language.EN : Language.ES
  }));
};