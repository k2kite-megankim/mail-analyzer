import { createGoogleGenerativeAI } from "@ai-sdk/google";

export function getGeminiModel(modelId = "gemini-2.5-flash") {
  const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? "",
  });
  return google(modelId);
}
