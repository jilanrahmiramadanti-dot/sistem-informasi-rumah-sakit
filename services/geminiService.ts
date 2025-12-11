import { GoogleGenAI, Type } from "@google/genai";
import { AgentType, RoutingResult } from '../types';
import { AGENT_SYSTEM_INSTRUCTIONS } from '../constants';

const apiKey = process.env.API_KEY;

if (!apiKey) {
  console.error("API_KEY is missing in process.env");
}

const ai = new GoogleGenAI({ apiKey: apiKey || 'DUMMY_KEY' });

/**
 * Routes the user message to the appropriate agent.
 */
export const routeMessage = async (userMessage: string): Promise<RoutingResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userMessage,
      config: {
        systemInstruction: AGENT_SYSTEM_INSTRUCTIONS[AgentType.COORDINATOR],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            targetAgent: {
              type: Type.STRING,
              enum: [
                AgentType.PATIENT_MANAGER,
                AgentType.MEDICAL_ASSISTANT,
                AgentType.DOCUMENT_CREATOR,
                AgentType.ADMIN_HANDLER
              ]
            },
            reason: {
              type: Type.STRING
            }
          },
          required: ["targetAgent", "reason"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Coordinator");

    const result = JSON.parse(text) as RoutingResult;
    return result;
  } catch (error) {
    console.error("Routing Error:", error);
    // Fallback to Patient Manager if routing fails
    return {
      targetAgent: AgentType.PATIENT_MANAGER,
      reason: "Sistem mengalami gangguan perutean, dialihkan ke manajer pasien."
    };
  }
};

/**
 * Generates a response from a specific agent.
 */
export const generateAgentResponse = async (
  agentType: AgentType,
  userMessage: string,
  history: { role: string; parts: { text: string }[] }[]
): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: AGENT_SYSTEM_INSTRUCTIONS[agentType],
        temperature: 0.7,
      },
      history: history
    });

    const result = await chat.sendMessage({ message: userMessage });
    return result.text || "Maaf, agen tidak dapat merespons saat ini.";
  } catch (error) {
    console.error(`Agent ${agentType} Error:`, error);
    return "Maaf, terjadi kesalahan pada sistem agen.";
  }
};
