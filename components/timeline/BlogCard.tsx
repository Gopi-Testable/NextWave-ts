"use client";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  Share2,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type BlogDoc = {
  _id: Id<"blogs">;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  coverImageId?: Id<"_storage">;
  contentImageIds: Id<"_storage">[];
  status: "draft" | "published" | "scheduled";
  tags: string[];
  readingTimeMinutes: number;
  scheduledAt?: number;
  publishedAt?: number;
  createdAt: number;
  updatedAt: number;
  coverImageUrl: string | null;
};

interface BlogCardProps {
  blog: BlogDoc;
  index: number;
  isDeleting: boolean;
  onDeleteStart: () => void;
  onDeleteEnd: () => void;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatScheduledDate(ts: number): string {
  const d = new Date(ts);
  const diffMs = ts - Date.now();
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffMs < 0) return "Overdue";
  if (diffHours < 1) return `${Math.floor(diffMs / 60000)}m from now`;
  if (diffHours < 24) return `${Math.floor(diffHours)}h from now`;
  if (diffDays < 7) return `${Math.floor(diffDays)}d from now`;

  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function wordCount(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

const STATUS_CONFIG = {
  published: {
    dot: "bg-emerald-400",
    label: "Published",
    labelClass: "text-emerald-400/80",
    border: "border-emerald-400/10",
    pulse: true,
  },
  scheduled: {
    dot: "bg-white/50",
    label: "Scheduled",
    labelClass: "text-white/55",
    border: "border-white/10",
    pulse: false,
  },
  draft: {
    dot: "bg-white/20",
    label: "Draft",
    labelClass: "text-white/30",
    border: "border-white/[0.06]",
    pulse: false,
  },
} as const;

export default function BlogCard({
  blog,
  index,
  isDeleting,
  onDeleteStart,
  onDeleteEnd,
}: BlogCardProps) {
  const remove = useMutation(api.blogs.remove);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);

  const viewCount = useQuery(api.views.getBlogViews, { blogId: blog._id });

  const cfg = STATUS_CONFIG[blog.status];
  const wc = wordCount(blog.content);

  const handleDelete = async () => {
    setDeleteLoading(true);
    onDeleteStart();
    try {
      await remove({ id: blog._id });
    } finally {
      setDeleteLoading(false);
      onDeleteEnd();
      setConfirmDelete(false);
    }
  };

  return (
    <div
      className={`group relative border-b border-white/6 py-7 transition-all duration-200 ${
        isDeleting ? "opacity-40 pointer-events-none" : ""
      }`}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="absolute left-0 top-7 bottom-7 w-px bg-white/0 group-hover:bg-white/15 transition-colors duration-300" />

      <div className="flex items-start gap-6 pl-4">
        <div className="flex flex-col gap-3 flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-1.5 border px-2.5 py-1 ${cfg.border}`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${cfg.pulse ? "animate-pulse" : ""}`}
              />
              <span
                className={`font-mono text-[8px] tracking-[0.35em] uppercase font-bold ${cfg.labelClass}`}
              >
                {cfg.label}
              </span>
            </div>

            {blog.status === "scheduled" && blog.scheduledAt && (
              <div className="flex items-center gap-1.5 text-white/30">
                <Clock size={10} />
                <span className="font-mono text-[9px] tracking-[0.2em] uppercase">
                  {formatScheduledDate(blog.scheduledAt)}
                </span>
              </div>
            )}

            {blog.status === "published" && blog.publishedAt && (
              <div className="flex items-center gap-1.5 text-white/20">
                <CheckCircle2 size={10} />
                <span className="font-mono text-[9px] tracking-[0.2em] uppercase">
                  {formatDate(blog.publishedAt)}
                </span>
              </div>
            )}

            {blog.status === "draft" && (
              <div className="flex items-center gap-1.5 text-white/18">
                <Calendar size={10} />
                <span className="font-mono text-[9px] tracking-[0.2em] uppercase">
                  Edited {formatDate(blog.updatedAt)}
                </span>
              </div>
            )}

            <span className="font-mono text-[8px] tracking-[0.25em] uppercase text-white/12 ml-auto mr-0">
              #{(index + 1).toString().padStart(2, "0")}
            </span>
          </div>

          <h2 className="font-mono font-black text-lg tracking-tight uppercase leading-tight text-white/85 group-hover:text-white transition-colors duration-200 truncate pr-4">
            {blog.title || (
              <span className="text-white/25 italic normal-case font-normal">
                Untitled Dispatch
              </span>
            )}
          </h2>

          {(blog.excerpt || blog.content) && (
            <p className="font-mono text-[11px] tracking-[0.08em] text-white/30 leading-relaxed line-clamp-2 max-w-xl">
              {blog.excerpt ||
                blog.content
                  .slice(0, 160)
                  .replace(/[#*`>\-]/g, "")
                  .trim()}
            </p>
          )}

          {blog.tags.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {blog.tags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="font-mono text-[8px] tracking-[0.25em] uppercase text-white/25 border border-white/[0.07] px-2 py-0.5"
                >
                  {tag}
                </span>
              ))}
              {blog.tags.length > 4 && (
                <span className="font-mono text-[8px] tracking-[0.2em] text-white/15">
                  +{blog.tags.length - 4}
                </span>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-4 mt-1">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-white/18">
                <FileText size={9} />
                <span className="font-mono text-[8px] tracking-[0.3em] uppercase">
                  {wc.toLocaleString()} words
                </span>
              </div>
              <span className="font-mono text-[8px] tracking-[0.3em] uppercase text-white/15">
                {blog.readingTimeMinutes} min read
              </span>
              <span className="font-mono text-[8px] tracking-[0.25em] uppercase text-white/12">
                /{blog.slug}
              </span>
              <div className="flex items-center gap-1.5 text-white/18 pl-2 border-l border-white/10">
                <Eye size={9} />
                <span className="font-mono text-[8px] tracking-[0.3em] uppercase">
                  {viewCount ?? 0} views
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 opacity-40 group-hover:opacity-100 transition-opacity duration-200">
              {blog.status === "published" && (
                <>
                  <Link
                    href={`/explore/${blog.slug}`}
                    target="_blank"
                    title="View published"
                    className="flex items-center justify-center w-8 h-8 border border-white/10 text-white/35 hover:border-white/30 hover:text-white/80 hover:bg-white/4 transition-all duration-150"
                  >
                    <ExternalLink size={12} strokeWidth={1.75} />
                  </Link>
                  <button
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        const url = `${window.location.origin}/explore/${blog.slug}`;
                        navigator.clipboard.writeText(url);
                        setHasCopied(true);
                        setTimeout(() => setHasCopied(false), 2000);
                      }
                    }}
                    title="Copy link"
                    className="flex items-center justify-center w-8 h-8 border border-white/10 text-white/35 hover:border-white/30 hover:text-white/80 hover:bg-white/4 transition-all duration-150"
                  >
                    {hasCopied ? (
                      <Check size={12} strokeWidth={1.75} />
                    ) : (
                      <Share2 size={12} strokeWidth={1.75} />
                    )}
                  </button>
                </>
              )}

              <Link
                href={`/dashboard/compose/${blog._id}`}
                className="group/edit relative flex items-center gap-2 px-4 h-8 bg-white text-black font-mono font-bold text-[9px] tracking-[0.2em] uppercase transition-all duration-150 hover:bg-zinc-100"
              >
                <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 bg-emerald-400 opacity-0 group-hover/edit:opacity-100 transition-opacity" />
                <Edit3 size={11} strokeWidth={2} />
                Edit
              </Link>

              {!confirmDelete ? (
                <button
                  onClick={() => setConfirmDelete(true)}
                  title="Delete dispatch"
                  className="flex items-center justify-center w-8 h-8 border border-white/10 text-white/35 hover:border-red-500/30 hover:text-red-400/80 hover:bg-red-950/20 transition-all duration-150"
                >
                  <Trash2 size={12} strokeWidth={1.75} />
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleDelete}
                    disabled={deleteLoading}
                    className="flex items-center gap-1.5 px-3 h-8 bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 font-mono font-bold text-[9px] tracking-[0.2em] uppercase transition-all duration-150 disabled:opacity-50"
                  >
                    {deleteLoading ? (
                      <Loader2
                        size={10}
                        className="animate-spin"
                        strokeWidth={2}
                      />
                    ) : (
                      <Trash2 size={10} strokeWidth={2} />
                    )}
                    Confirm
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="flex items-center justify-center w-8 h-8 border border-white/10 text-white/35 hover:border-white/25 hover:text-white/70 font-mono text-xs transition-all duration-150"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {blog.coverImageUrl && (
          <div className="shrink-0 w-28 h-20 border border-white/10 overflow-hidden opacity-60 group-hover:opacity-90 transition-opacity duration-300">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={blog.coverImageUrl}
              alt={blog.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {blog.status === "scheduled" && blog.scheduledAt && (
        <ScheduledProgressBar
          scheduledAt={blog.scheduledAt}
          createdAt={blog.updatedAt}
        />
      )}
    </div>
  );
}

function ScheduledProgressBar({
  scheduledAt,
  createdAt,
}: {
  scheduledAt: number;
  createdAt: number;
}) {
  const [now] = useState(() => Date.now());
  const total = scheduledAt - createdAt;
  const elapsed = now - createdAt;
  const pct = Math.min(100, Math.max(0, (elapsed / total) * 100));

  return (
    <div className="mt-4 pl-4">
      <div className="h-px bg-white/6 relative overflow-hidden">
        <div
          className="absolute left-0 top-0 h-full bg-white/25 transition-all duration-1000"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-center justify-between mt-1.5">
        <span className="font-mono text-[7px] tracking-[0.3em] uppercase text-white/12">
          Created {formatDate(createdAt)}
        </span>
        <span className="font-mono text-[7px] tracking-[0.3em] uppercase text-white/20">
          Publishes {formatDate(scheduledAt)}
        </span>
      </div>
    </div>
  );
}
