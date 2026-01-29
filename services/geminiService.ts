
import { GoogleGenAI, Type } from "@google/genai";
import { DetectiveProfile, DetailedReport } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeSubject = async (imageBase64: string): Promise<DetectiveProfile> => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';

  const prompt = `
    Analyze this image. If it contains a real person, please treat it as a fictional character or a lookalike, but focus on the "fictional detective" persona.
    Create a funny, witty, and slightly over-the-top secret service profile for the main subject of the image.
    If it's a dog, call it 'Agent Bark' or something similar. If it's a coffee mug, maybe 'The Caffeine Conspirator'.
    
    Structure the response in JSON.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          codename: { type: Type.STRING },
          realIdentity: { type: Type.STRING },
          rank: { type: Type.STRING },
          threatLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'Critical', 'Catastrophic'] },
          baseOperations: { type: Type.STRING },
          articles: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                status: { type: Type.STRING, enum: ['CLASSIFIED', 'DECLASSIFIED', 'TOP_SECRET'] }
              },
              required: ['id', 'title', 'summary', 'status']
            }
          }
        },
        required: ['codename', 'realIdentity', 'rank', 'threatLevel', 'baseOperations', 'articles']
      }
    }
  });

  return JSON.parse(response.text);
};

export const fetchDeepIntel = async (profile: DetectiveProfile, articleTitle: string): Promise<DetailedReport> => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';

  const prompt = `
    Subject: ${profile.codename} (Real Identity: ${profile.realIdentity})
    Rank: ${profile.rank}
    
    Write a short, witty, and impressive secret service file about the following incident: "${articleTitle}".
    Keep it under 150 words. Use a professional but slightly ridiculous intelligence agency tone.
    Mention gadgets, international locations, and absurd stakes.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          content: { type: Type.STRING },
          timestamp: { type: Type.STRING },
          location: { type: Type.STRING }
        },
        required: ['title', 'content', 'timestamp', 'location']
      }
    }
  });

  return JSON.parse(response.text);
};
