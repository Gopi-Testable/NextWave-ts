import ComposeClient from "@/components/compose/ComposeClient";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function ComposePage() {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) redirect("/auth/login");
  return <ComposeClient />;
}
