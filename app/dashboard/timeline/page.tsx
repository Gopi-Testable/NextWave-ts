import TimelineClient from "@/components/timeline/TimelineClient";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function TimelinePage() {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) redirect("/auth/login");
  return <TimelineClient />;
}
