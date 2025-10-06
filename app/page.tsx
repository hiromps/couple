import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { TimelineContainer } from "./timeline/timeline-container";

export default async function HomePage() {
  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <TimelineContainer userId={user.id} />
      </div>
    </main>
  );
}