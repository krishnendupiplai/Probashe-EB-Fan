// NOTE: `Modality` import removed as it's no longer used.
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ChatMessage, GroundingChunk, FixtureAnalysis } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Helper to extract JSON from the model's text response, which might include markdown
const extractJson = (text: string) => {
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```|({[\s\S]*?})/);
    if (jsonMatch && (jsonMatch[1] || jsonMatch[2])) {
        try {
            return JSON.parse(jsonMatch[1] || jsonMatch[2]);
        } catch (e) {
            console.error("Failed to parse extracted JSON string:", jsonMatch[1] || jsonMatch[2]);
            throw new Error("Response was not valid JSON, despite matching the pattern.");
        }
    }
    throw new Error("Could not find a valid JSON object in the model's response.");
};


export const geminiService = {
  chat: async (history: ChatMessage[], message: string, modelName: 'gemini-2.5-flash' | 'gemini-2.5-flash-lite'): Promise<string> => {
    try {
      const model = modelName;
      const chatHistory = history.map(msg => ({
        role: msg.role,
        parts: msg.parts,
      }));

      const response = await ai.models.generateContent({
        model: model,
        contents: [...chatHistory, { role: 'user', parts: [{ text: message }] }],
      });
      
      return response.text;
    } catch (error) {
      console.error("Error in Gemini Chat API:", error);
      return "Sorry, I encountered an error. Please try again.";
    }
  },

  getLatestNews: async (): Promise<{ text: string, sources: GroundingChunk[] }> => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: 'Provide the latest news, updates, and transfer rumors about the East Bengal FC football club. Summarize the key points.',
        config: {
          tools: [{ googleSearch: {} }],
        },
      });
      
      const text = response.text;
      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

      return { text, sources: sources as GroundingChunk[] };
    } catch (error) {
      console.error("Error fetching news:", error);
      return { text: "Could not fetch the latest news. Please try again later.", sources: [] };
    }
  },

  getFanSentiment: async (): Promise<{ summary: string; score: number }> => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: "Analyze the overall fan sentiment from recent social media posts (like Twitter/X, Facebook, etc.) that contain the exact hashtag '#ProbasheEastBengal'. Based on the posts, provide a concise summary of what fans are talking about (e.g., recent match performance, transfer news, management decisions). Also, provide a sentiment score from 0 to 100, where 0 is 'Enraged', 50 is 'Neutral', and 100 is 'Ecstatic'. Respond ONLY with a valid JSON object containing 'summary' (string) and 'score' (number) keys.",
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const responseText = response.text.trim();
      const sentimentData = extractJson(responseText);
      
      if (typeof sentimentData.summary === 'string' && typeof sentimentData.score === 'number') {
        return sentimentData;
      } else {
        throw new Error("Invalid data structure received from API.");
      }
    } catch (error) {
      console.error("Error fetching fan sentiment:", error);
      throw new Error("Could not analyze fan sentiment. The AI might be having trouble finding recent posts or parsing the data.");
    }
  },

  getFixtureAnalysis: async (): Promise<FixtureAnalysis> => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `
          Find the very next upcoming official match for the East Bengal FC football club.
          Using Google Search, find the official, unaltered, high-quality club logos/crests for both East Bengal FC and their opponent. It is CRITICAL to find the correct logo. Many football clubs worldwide share similar names. To disambiguate, you MUST determine the city and country of both clubs and use that information in your search for the official logo. For example, if the opponent is 'United FC', you must find out if it's 'Manchester United FC' from England or 'D.C. United' from the USA before searching for the logo. The URLs must be direct, publicly accessible image URLs (e.g., ending in .png or .svg), not links to web pages.
          Provide a detailed analysis for the fixture.
          Respond ONLY with a valid JSON object with the following keys:
          - "opponent": string (Opponent's team name)
          - "competition": string (The name of the competition, e.g., "ISL", "Durand Cup")
          - "date": string (Full date of the match, e.g., "Saturday, 26th October 2024")
          - "time": string (Kickoff time with timezone, e.g., "7:30 PM IST")
          - "venue": string (Name of the stadium/venue)
          - "analysis": string (A 2-3 paragraph tactical preview of the match, discussing team form, potential strategies, and what to expect.)
          - "keyPlayers": array of strings (List 2-3 key players for East Bengal to watch in this match)
          - "prediction": string (A final score prediction, e.g., "East Bengal 2 - 1 Opponent")
          - "eastBengalLogoUrl": string (A direct URL to the East Bengal FC logo)
          - "opponentLogoUrl": string (A direct URL to the opponent's logo)
        `,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const responseText = response.text.trim();
      const fixtureData = extractJson(responseText);

      // Basic validation to ensure the structure is correct
      if (fixtureData.opponent && fixtureData.analysis && fixtureData.keyPlayers) {
        return fixtureData as FixtureAnalysis;
      } else {
        throw new Error("Invalid or incomplete fixture data structure received from API.");
      }
    } catch (error) {
      console.error("Error fetching fixture analysis:", error);
      throw new Error("Could not retrieve and analyze the upcoming fixture. The AI might be having trouble finding the data.");
    }
  },

  // NOTE: The `editImage` function has been removed as the feature is no longer used.

  generateFixturePoster: async (fixtureDetails: FixtureAnalysis): Promise<string | null> => {
    try {
      if (!fixtureDetails.opponent) {
        throw new Error("Fixture details are incomplete.");
      }

      const posterPrompt = `Create a dynamic, visually stunning hype poster for East Bengal FC's upcoming match against ${fixtureDetails.opponent}. The match is on ${fixtureDetails.date} at ${fixtureDetails.time}, at ${fixtureDetails.venue}. The poster must have a red and gold theme. Include all the match details clearly and prominently. The style should be modern, energetic, and suitable for social media.`;
      
      const imageResponse = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: posterPrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '9:16',
        },
      });

      const base64ImageBytes: string | undefined = imageResponse.generatedImages[0]?.image?.imageBytes;
      if (base64ImageBytes) {
        return `data:image/jpeg;base64,${base64ImageBytes}`;
      }
      return null;
    } catch (error) {
      console.error("Error generating fixture poster:", error);
      throw new Error("Could not generate the poster. The AI might be having an issue with the request.");
    }
  },
};