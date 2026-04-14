import { NextRequest, NextResponse } from "next/server";
import { getPath, getData } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import { OpenAIEmbeddings } from "@langchain/openai";
import { GlobalWorkerOptions } from "pdfjs-dist";
import { cleanText } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file)
      return NextResponse.json({ error: "Brak pliku" }, { status: 400 });

    // #1 get text
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    PDFParse.setWorker(getData());

    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    await parser.destroy();

    const text = result.text;

    // #2 split text
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 200,
      chunkOverlap: 50,
    });

    const cleanedText = cleanText(text);

    const chunks = await splitter.splitText(cleanedText);

    const embeddings = new OpenAIEmbeddings({
      model: "text-embedding-3-large",
    });

    // #3 change to vectors and save to db
    // const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
    // const index = pc.Index(process.env.PINECONE_INDEX_NAME!);

    // await PineconeStore.fromTexts(chunks, {}, new OpenAIEmbeddings(), {
    //   pineconeIndex: index,
    // });

    // #3 change to vectors and save in memory
    // const vectorStore = new MemoryVectorStore(
    //   new OpenAIEmbeddings({
    //     model: "text-embedding-3-small",
    //   }),
    // );

    const store = await MemoryVectorStore.fromTexts(chunks, {}, embeddings);

    const vectors = store.memoryVectors;

    return NextResponse.json({ vectors });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Błąd serwera" }, { status: 500 });
  }
}
