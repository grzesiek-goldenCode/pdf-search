"use client";

import { useState } from "react";
import { useVectorStore } from "@/store/vectorStore";

import { useRouter } from "next/navigation";

export default function FileUpload() {
  const [uploading, setUploading] = useState<boolean>(false);
  const vectors = useVectorStore((state) => state.vectors);
  const addVecotrs = useVectorStore((state) => state.addVectors);
  const router = useRouter();

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.[0]) return;

    const formData = new FormData();
    formData.append("file", e.target.files[0]);

    const response = await fetch("/api/ingest/", {
      method: "POST",
      body: formData,
    });

    setUploading(false);
    const newVectors = await response.json();

    if (newVectors.vectors.length) {
      addVecotrs(newVectors);
      router.push("/chat");
    } else {
      alert("Błąd dodawania pliku");
    }
  }

  return (
    <div className="flex justify-center items-center">
      <label className="cursor-pointer border-2 border-cyan-300 rounded-2xl p-10 hover:scale-110 hover:shadow-2xl transition-all duration-300">
        {uploading ? "Przetwarzanie" : "Dodaj plik do bazy!"}
        <input
          type="file"
          accept=".pdf, .txt"
          onChange={handleUpload}
          hidden
          className=""
        />
      </label>
    </div>
  );
}
