import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ConnectContainer } from "./connect-container";

export default async function ConnectPage() {
  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  // 必要な情報のみを抽出
  const userData = {
    id: user.id,
    fullName: user.fullName,
    username: user.username,
    imageUrl: user.imageUrl,
  };

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <ConnectContainer userData={userData} />
      </div>
    </main>
  );
} 