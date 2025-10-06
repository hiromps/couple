import { AlbumContainer } from "./album-container";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function AlbumPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="container mx-auto px-4 py-8 pb-24">
      <AlbumContainer userId={userId} />
    </div>
  );
}