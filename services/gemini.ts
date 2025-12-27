import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Invention, InvestorProfile } from "../types";
import { INVENTOR_PROFILE } from "../constants";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const inventionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Catchy name of the invention" },
    tagline: { type: Type.STRING, description: "Short, punchy slogan" },
    description: { type: Type.STRING, description: "2-3 sentence explanation of what it does" },
    targetAudience: { type: Type.STRING, description: "Who is this for?" },
    usp: { type: Type.STRING, description: "Why is this unique?" },
    category: { type: Type.STRING, description: "The industry category" }
  },
  required: ["title", "tagline", "description", "targetAudience", "usp", "category"]
};

const investorListSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING, description: "Name of the company or firm" },
      focus: { type: Type.STRING, description: "What they accept (e.g., General Inventions, Tech, etc.)" },
      url: { type: Type.STRING, description: "The specific URL for their 'Submit Idea' or 'Contact Us' form" }
    },
    required: ["name", "focus", "url"]
  }
};

export const generateInvention = async (category: string): Promise<Invention> => {
  if (!apiKey) throw new Error("API Key not found");

  const prompt = `Invent a completely new, innovative product in the '${category}' sector. 
  It must be a tangible product suitable for patenting and licensing. 
  Title should be professional.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: inventionSchema,
      temperature: 0.95
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from Gemini");
  
  return JSON.parse(text) as Invention;
};

export const findRealInvestors = async (category: string): Promise<InvestorProfile[]> => {
  if (!apiKey) throw new Error("API Key not found");

  // Updated prompt to specifically look for submission forms
  const prompt = `Find 3 real companies that accept invention submissions or product ideas. 
  Prioritize companies like InventHelp, Davison, Horizon, or specific manufacturers in the '${category}' industry that have 'Submit Your Idea' pages.
  Return their name, what they are looking for, and the EXACT URL of their submission form or contact page.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: investorListSchema,
    }
  });

  const text = response.text;
  if (!text) return [];
  
  try {
    return JSON.parse(text) as InvestorProfile[];
  } catch (e) {
    console.error("Failed to parse investor list", e);
    return [];
  }
};

export const generatePitchMessage = async (invention: Invention, investorName: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key not found");

  const prompt = `Write a formal invention submission message to '${investorName}'.
  
  Inventor Details:
  Name: ${INVENTOR_PROFILE.firstName} ${INVENTOR_PROFILE.lastName}
  Phone: ${INVENTOR_PROFILE.phone}
  Address: ${INVENTOR_PROFILE.city}, ${INVENTOR_PROFILE.state}

  Invention:
  Title: ${invention.title}
  Concept: ${invention.description}
  Benefit: ${invention.usp}

  Write ONLY the message body text for the contact form. Be persuasive but concise. Ask for a review of the idea.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      temperature: 0.7
    }
  });

  return response.text || "Error generating pitch.";
};