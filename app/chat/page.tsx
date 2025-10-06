import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ChatContainer } from "./chat-container";

export default async function ChatPage() {
  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">チャット</h1>
        <ChatContainer userId={user.id} />
      </div>
    </main>
  );
} 