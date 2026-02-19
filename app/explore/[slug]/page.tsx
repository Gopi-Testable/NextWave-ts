import BlogReaderClient from "@/components/explore/BlogReaderClient";

interface BlogReaderPageProps {
  params: Promise<{ slug: string }>;
}

export default async function BlogReaderPage({ params }: BlogReaderPageProps) {
  const { slug } = await params;
  return <BlogReaderClient slug={slug} />;
}
