import { env } from "./env.js";
import type { EmbeddingProviderName } from "@/providers/ai/embedding/factory.js";

export interface AIConfig {
  embeddingProvider: EmbeddingProviderName;
  apiKey?: string;
  ollamaBaseUrl: string;
}

export function loadAIConfig(): AIConfig {
  return {
    embeddingProvider: env.EMBEDDING_PROVIDER as EmbeddingProviderName,
    apiKey: env.GEMINI_API_KEY ?? env.OPENAI_API_KEY,
    ollamaBaseUrl: env.OLLAMA_BASE_URL,
  };
}
