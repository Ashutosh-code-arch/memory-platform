export type MemoryType = "text" | "image" | "document" | "event";
export type SourceType = "manual" | "api" | "import" | "derived";

export interface Memory {
  id: string;
  userId: string;
  type: MemoryType;
  content: string;
  embeddingModel: string | null;
  sourceType: SourceType;
  sourceUrl: string | null;
  importance: number;
  occurredAt: string; // ISO string over the wire
  createdAt: string;
}

export interface MemoryWithSimilarity extends Memory {
  similarity: number;
  tags: string[];
}

export interface CreateMemoryRequest {
  type: MemoryType;
  content: string;
  sourceType?: SourceType;
  sourceUrl?: string;
  importance?: number;
  occurredAt?: string;
  tags?: string[];
}

export interface RetrievalRequest {
  query: string;
  limit?: number;
  minSimilarity?: number;
  filters?: {
    type?: MemoryType;
    tags?: string[];
    occurredAfter?: string;
    occurredBefore?: string;
    minImportance?: number;
  };
}

export interface RetrievalResponse {
  memories: MemoryWithSimilarity[];
  count: number;
  durationMs: number;
}
