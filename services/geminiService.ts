import { GoogleGenAI, Type } from "@google/genai";
import { ChartResponse } from "../types";


const apiKey = process.env.GEMINI_API_KEY;
// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey });

const MODEL_NAME = "gemini-2.5-flash";

/**
 * Streaming Chat Generation
 */
export const streamChatResponse = async (
  history: { role: string; parts: { text: string }[] }[],
  newMessage: string,
  onChunk: (text: string) => void
) => {
  try {
    const chat = ai.chats.create({
      model: MODEL_NAME,
      history: history,
    });

    const result = await chat.sendMessageStream({ message: newMessage });

    for await (const chunk of result) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (error) {
    console.error("Chat streaming error:", error);
    throw error;
  }
};

/**
 * Vision Analysis
 */
export const analyzeImage = async (base64Image: string, prompt: string): Promise<string> => {
  try {
    // Strip the data URL prefix if present (e.g., "data:image/jpeg;base64,")
    const cleanBase64 = base64Image.split(',')[1] || base64Image;
    const mimeType = base64Image.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/)?.[1] || 'image/jpeg';

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64
            }
          },
          { text: prompt }
        ]
      }
    });

    return response.text || "No analysis could be generated.";
  } catch (error) {
    console.error("Vision error:", error);
    throw new Error("Failed to analyze image. Please try again.");
  }
};

/**
 * Structured Data Generation for Charts
 */
export const generateChartData = async (prompt: string): Promise<ChartResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // Flash is good for structured data
      contents: prompt,
      config: {
        systemInstruction: "You are a data visualization expert. Generate a dataset based on the user's request suitable for a chart. Always return JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Title of the chart" },
            description: { type: Type.STRING, description: "Short description of data insights" },
            chartType: { type: Type.STRING, enum: ["bar", "line", "area", "pie"] },
            data: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Label for the X axis or category" },
                  value: { type: Type.NUMBER, description: "Numerical value" },
                  category: { type: Type.STRING, description: "Optional grouping category", nullable: true }
                },
                required: ["name", "value"]
              }
            }
          },
          required: ["title", "data", "chartType", "description"]
        }
      }
    });

    if (!response.text) throw new Error("Empty response from AI");
    
    return JSON.parse(response.text) as ChartResponse;
  } catch (error) {
    console.error("Chart generation error:", error);
    throw new Error("Failed to generate data.");
  }
};