import { GoogleGenAI } from "@google/genai";
import { GroundedBusiness } from "@/types/audit";

const MODEL_NAME = "gemini-2.5-flash";

function buildPrompt(optimizationQuery: string, location?: string) {
  const locationLine = location
    ? `Location: "${location}"`
    : "Location: not specified";

  return `User Intent: "${optimizationQuery}"
${locationLine}
Task: Research the top 50 business entities currently ranking for this intent.
Return ONLY a JSON array of objects with keys: "name" and "website_url".`;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }
  }

  throw new Error("Failed to parse LLM response as JSON");
}

export async function fetchGroundedList(params: {
  apiKey: string;
  optimizationQuery: string;
  location?: string;
}): Promise<GroundedBusiness[]> {
  const ai = new GoogleGenAI({ apiKey: params.apiKey });
  const prompt = buildPrompt(params.optimizationQuery, params.location);

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    }
  });

  const text = response.text ?? "";

  const data = parseJson(text);

  if (!Array.isArray(data)) {
    throw new Error("Grounding response was not a JSON array");
  }

  return data
    .filter((item) => item && typeof item === "object")
    .map((item) => {
      const record = item as Record<string, unknown>;
      return {
        name: typeof record.name === "string" ? record.name : "",
        website_url:
          typeof record.website_url === "string" ? record.website_url : undefined,
      };
    })
    .filter((item) => item.name)
    .slice(0, 50);
}
