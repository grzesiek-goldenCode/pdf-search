import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { MemoryVector } from "@/types/types";
import { OpenAIEmbeddings } from "@langchain/openai";
import { get } from "http";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type Vector = {
  id: string;
  data: number[];
  metadata?: Record<string, unknown>;
};

type VectorStore = {
  vectors: MemoryVector[];

  addVectors: (vector: MemoryVector[]) => void;
  getMemoryStore: () => MemoryVectorStore | null;
  clearVectors: () => void;
};

export const useVectorStore = create<VectorStore>()((set, get) => ({
  vectors: [],
  addVectors: (vectors) => set({ vectors }),
  getMemoryStore: () => {
    const { vectors } = get();
    if (!vectors.length) return null;

    const store = new MemoryVectorStore(new OpenAIEmbeddings());
    store.memoryVectors = vectors;
    return store;
  },
  clearVectors: () => set({ vectors: [] }),
}));
