import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";

export type MemoryVector = InstanceType<
  typeof MemoryVectorStore
>["memoryVectors"][number];
