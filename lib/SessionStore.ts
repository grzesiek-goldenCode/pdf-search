import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";

const store = new Map<string, MemoryVectorStore>();

export const sessionStore = {
  set: (sessionId: string, vectorStore: MemoryVectorStore) => {
    store.set(sessionId, vectorStore);
    // Auto-usuń po 1 godzinie
    setTimeout(() => store.delete(sessionId), 60 * 60 * 1000);
  },
  get: (sessionId: string) => store.get(sessionId),
  delete: (sessionId: string) => store.delete(sessionId),
};
