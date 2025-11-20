import { GoogleGenAI } from "@google/genai";
import { PlacedBrick, InventoryItem } from "../types";
import { AVAILABLE_BRICKS } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateConstructionAdvice = async (bricks: PlacedBrick[]): Promise<string> => {
  if (bricks.length === 0) {
    return "Sua área de construção está vazia. Coloque algumas peças para que eu possa sugerir algo!";
  }

  // Summarize inventory for the AI
  const inventoryMap = new Map<string, number>();
  bricks.forEach(b => {
    const brickDef = AVAILABLE_BRICKS.find(ab => ab.id === b.typeId);
    const key = `${brickDef?.name || b.typeId} (${b.color})`;
    inventoryMap.set(key, (inventoryMap.get(key) || 0) + 1);
  });

  let inventoryString = "";
  inventoryMap.forEach((count, name) => {
    inventoryString += `- ${count}x ${name}\n`;
  });

  const prompt = `
    Você é um Mestre Construtor de Lego especializado e criativo.
    
    Aqui está a lista de peças que o usuário colocou na área de construção virtual:
    ${inventoryString}

    Com base nessas peças, forneça:
    1. Um nome criativo para o que isso parece ser ou poderia se tornar.
    2. Uma breve análise estrutural ou estética (elogio ou dica).
    3. Uma sugestão do que adicionar a seguir para tornar a construção mais legal.

    Seja conciso, encorajador e divertido. Responda em Português do Brasil. Use emojis.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Não consegui analisar sua construção no momento.";
  } catch (error) {
    console.error("Error calling Gemini:", error);
    return "Ops, tive um problema ao consultar o manual de instruções do universo (Erro de API).";
  }
};