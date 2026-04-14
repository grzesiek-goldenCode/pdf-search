import { streamText, UIMessage, convertToModelMessages } from "ai";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { createOpenAI } from "@ai-sdk/openai";
import { MemoryVector } from "@/types/types";
import { OpenAIEmbeddings } from "@langchain/openai";

export async function POST(req: Request) {
  const {
    messages,
    vectors,
  }: { messages: UIMessage[]; vectors: MemoryVector[] } = await req.json();

  const store = new MemoryVectorStore(
    new OpenAIEmbeddings({ modelName: "text-embedding-3-large" }),
  );
  store.memoryVectors = vectors;

  // Similaity search based on last message
  const lastMessage = messages[messages.length - 1].parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");

  const relevantDocs = await store.similaritySearch(lastMessage, 3);
  const context = relevantDocs.map((doc) => doc.pageContent).join("\n\n");

  const openai = createOpenAI({ apiKey: process.env.AI_GATEWAY_API_KEY });
  const messagesList = await convertToModelMessages(messages);

  const result = streamText({
    model: openai("gpt-5-nano"),

    messages: [
      {
        role: "system",
        content: `Jesteś pomocnym asystentem. Odpowiadaj WYŁĄCZNIE na podstawie dostarczonego poniżej kontekstu. 
        Jeśli w kontekście nie ma odpowiedzi, powiedz, że nie posiadasz takich informacji w swojej bazie wiedzy.
        
        KONTEKST:
        ${context}`,
      },
      ...messagesList,
    ],
  });

  return result.toUIMessageStreamResponse();
}
