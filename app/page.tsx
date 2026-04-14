import ChatWindow from "@/components/ChatWindow";
import FileUpload from "@/components/FileUpload";
import Image from "next/image";

export default function Home() {
  return (
    <main className="flex items-center justify-center h-screen">
      <FileUpload />
    </main>
  );
}
