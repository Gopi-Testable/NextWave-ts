"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { ArrowBigDown, ArrowBigUp, ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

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
  upvotes?: number;
  downvotes?: number;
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

export default function ExploreCard({ blog }: ExploreCardProps) {
  const toggleVote = useMutation(api.blogs.toggleVote);
  const userVote = useQuery(api.blogs.getBlogVote, {
    blogId: blog._id as Id<"blogs">,
  });

  const [localVote, setLocalVote] = useState<"up" | "down" | null>(null);
  const [prevUserVote, setPrevUserVote] = useState(userVote);

  if (userVote !== undefined && userVote !== prevUserVote) {
    setPrevUserVote(userVote);
    setLocalVote(userVote);
  }

  const handleVote = async (e: React.MouseEvent, type: "up" | "down") => {
    e.preventDefault();
    e.stopPropagation();

    const previousVote = localVote;
    setLocalVote(previousVote === type ? null : type);

    try {
      await toggleVote({ blogId: blog._id as Id<"blogs">, type });
    } catch {
      setLocalVote(previousVote);
    }
  };

  const score = (blog.upvotes || 0) - (blog.downvotes || 0);

  return (
    <div className="group relative bg-[#080808] hover:bg-white/2.5 transition-colors duration-200 flex flex-col h-full">
      <Link href={`/explore/${blog.slug}`} className="absolute inset-0 z-0" />

      <div className="p-6 lg:p-7 flex flex-col gap-4 h-full relative z-10 pointer-events-none">
        {blog.coverImageUrl && (
          <div className="w-full overflow-hidden border border-white/[0.07] aspect-16/7 pointer-events-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={blog.coverImageUrl}
              alt={blog.title}
              className="w-full h-full object-cover opacity-70 group-hover:opacity-90 transition-opacity duration-300 group-hover:scale-1.02"
            />
          </div>
        )}

        <div className="flex flex-col gap-3 flex-1 pointer-events-auto">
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

          <h2 className="font-mono font-black tracking-tight uppercase leading-tight text-white/80 group-hover:text-white transition-colors duration-200 text-lg">
            {blog.title}
          </h2>

          <p className="font-mono text-[11px] tracking-[0.06em] text-white/30 leading-relaxed line-clamp-2 flex-1">
            {blog.excerpt || stripMarkdown(blog.content).slice(0, 140)}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-auto pointer-events-auto">
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => handleVote(e, "up")}
              className={`flex items-center justify-center w-6 h-6 border transition-all duration-200 ${
                localVote === "up"
                  ? "border-emerald-500/50 text-emerald-400 bg-emerald-950/20"
                  : "border-white/10 text-white/20 hover:border-white/25 hover:text-white/60"
              }`}
            >
              <ArrowBigUp
                size={14}
                className={localVote === "up" ? "fill-current" : ""}
              />
            </button>
            <span
              className={`font-mono text-[10px] font-bold ${
                score > 0
                  ? "text-emerald-400"
                  : score < 0
                    ? "text-red-400"
                    : "text-white/30"
              }`}
            >
              {score > 0 ? "+" : ""}
              {score}
            </span>
            <button
              onClick={(e) => handleVote(e, "down")}
              className={`flex items-center justify-center w-6 h-6 border transition-all duration-200 ${
                localVote === "down"
                  ? "border-red-500/50 text-red-400 bg-red-950/20"
                  : "border-white/10 text-white/20 hover:border-white/25 hover:text-white/60"
              }`}
            >
              <ArrowBigDown
                size={14}
                className={localVote === "down" ? "fill-current" : ""}
              />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end gap-0.5">
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/40 text-right">
                {formatPublishedDate(blog.publishedAt || 0)}
              </span>
              <div className="flex items-center gap-1 text-white/18">
                <Clock size={9} />
                <span className="font-mono text-[8px] tracking-[0.2em] uppercase">
                  {blog.readingTimeMinutes}m
                </span>
              </div>
            </div>

            <Link
              href={`/explore/${blog.slug}`}
              className="flex items-center justify-center w-8 h-8 border border-white/8 text-white/20 hover:border-white/25 hover:text-white/60 transition-all duration-200"
            >
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
