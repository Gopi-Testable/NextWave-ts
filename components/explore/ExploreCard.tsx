"use client";

import { ArrowRight, Clock } from "lucide-react";
import Link from "next/link";

type ExploreBlog = {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  tags: string[];
  readingTimeMinutes: number;
  publishedAt?: number;
  coverImageUrl: string | null;
  authorName: string;
  authorUsername: string | null;
};

function formatPublishedDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`]+`/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^>\s+/gm, "")
    .replace(/^[-*+]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/^---+$/gm, "")
    .replace(/\n{2,}/g, " ")
    .replace(/\n/g, " ")
    .trim();
}

interface ExploreCardProps {
  blog: ExploreBlog;
  index: number;
}

export default function ExploreCard({ blog, index }: ExploreCardProps) {
  const preview = blog.excerpt || stripMarkdown(blog.content).slice(0, 140);
  const isFeatured = index === 0;

  return (
    <Link
      href={`/explore/${blog.slug}`}
      className="group relative bg-[#080808] hover:bg-white/2.5 transition-colors duration-200 block"
    >
      <div className="p-6 lg:p-7 flex flex-col gap-4 h-full">
        {blog.coverImageUrl && (
          <div
            className={`w-full overflow-hidden border border-white/[0.07] ${isFeatured ? "aspect-2/1" : "aspect-16/7"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={blog.coverImageUrl}
              alt={blog.title}
              className="w-full h-full object-cover opacity-70 group-hover:opacity-90 transition-opacity duration-300 group-hover:scale-1.02"
            />
          </div>
        )}

        <div className="flex flex-col gap-3 flex-1">
          {blog.tags.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {blog.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="font-mono text-[8px] tracking-[0.25em] uppercase text-white/30 border border-white/8 px-2 py-0.5"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <h2
            className={`font-mono font-black tracking-tight uppercase leading-tight text-white/80 group-hover:text-white transition-colors duration-200 ${
              isFeatured ? "text-xl" : "text-base"
            }`}
          >
            {blog.title}
          </h2>

          {preview && (
            <p className="font-mono text-[11px] tracking-[0.06em] text-white/30 leading-relaxed line-clamp-2 flex-1">
              {preview}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-auto">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/40">
              {blog.authorName}
            </span>
            {blog.publishedAt && (
              <span className="font-mono text-[8px] tracking-[0.2em] text-white/18">
                {formatPublishedDate(blog.publishedAt)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-white/18">
              <Clock size={9} />
              <span className="font-mono text-[8px] tracking-[0.2em] uppercase">
                {blog.readingTimeMinutes}m
              </span>
            </div>
            <span className="flex items-center justify-center w-6 h-6 border border-white/8 text-white/20 group-hover:border-white/25 group-hover:text-white/60 transition-all duration-200">
              <ArrowRight size={10} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
