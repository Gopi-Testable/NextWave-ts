import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ComposeClient from "@/components/compose/ComposeClient";

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditBlogPage({ params }: EditPageProps) {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) redirect("/auth/login");
  const { id } = await params;
  return <ComposeClient blogId={id} />;
}
