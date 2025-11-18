
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY for Gemini is not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateProductDescription = async (
  productName: string,
  keywords: string
): Promise<string> => {
  if (!API_KEY) {
    return "Serviço de IA indisponível. Por favor, configure a chave da API.";
  }

  try {
    const prompt = `Gere uma descrição de produto de marketing, atraente e concisa para: '${productName}'. Use as seguintes palavras-chave: '${keywords}'. A descrição deve ter no máximo 3 frases e focar nos benefícios para o cliente. Não use markdown.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    
    return response.text.trim();

  } catch (error) {
    console.error("Error generating product description:", error);
    return "Ocorreu um erro ao gerar a descrição. Tente novamente.";
  }
};
