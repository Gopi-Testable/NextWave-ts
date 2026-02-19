"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { ArrowLeft, Check, FileText, Plus, Share2, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import BlogCard from "./BlogCard";
import TimelineEmptyState from "./TimelineEmptyState";

type FilterTab = "all" | "published" | "draft" | "scheduled";

const TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "published", label: "Published" },
  { id: "scheduled", label: "Scheduled" },
  { id: "draft", label: "Drafts" },
];

export default function TimelineClient() {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [hasCopiedProfile, setHasCopiedProfile] = useState(false);

  const blogs = useQuery(api.blogs.listByAuthor, {
    status: activeTab === "all" ? undefined : activeTab,
  });

  const allBlogs = useQuery(api.blogs.listByAuthor, {});
  const user = useQuery(api.users.current);
  const totalViews = useQuery(
    api.views.getTotalViews,
    user ? { userId: user._id } : "skip",
  );

  const counts = {
    all: allBlogs?.length ?? 0,
    published: allBlogs?.filter((b) => b.status === "published").length ?? 0,
    scheduled: allBlogs?.filter((b) => b.status === "scheduled").length ?? 0,
    draft: allBlogs?.filter((b) => b.status === "draft").length ?? 0,
  };

  const avgReadTime =
    allBlogs && allBlogs.length > 0
      ? Math.round(
          allBlogs.reduce((acc, b) => acc + (b.readingTimeMinutes || 0), 0) /
            allBlogs.length,
        )
      : 0;

  const isLoading = blogs === undefined;

  return (
    <main className="relative min-h-screen bg-[#080808] text-white selection:bg-white selection:text-black overflow-x-hidden">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-white/2.5 blur-[100px]" />
        <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-white/8 to-transparent" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="fixed top-8 left-8 w-12 h-12 border-l border-t border-white/8 hidden lg:block z-0" />
      <div className="fixed top-8 right-8 w-12 h-12 border-r border-t border-white/8 hidden lg:block z-0" />
      <div className="fixed bottom-8 left-8 w-12 h-12 border-l border-b border-white/8 hidden lg:block z-0" />
      <div className="fixed bottom-8 right-8 w-12 h-12 border-r border-b border-white/8 hidden lg:block z-0" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 border-b border-white/[0.07]">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 text-white/35 hover:text-white/70 transition-colors duration-200"
            >
              <ArrowLeft size={13} />
              <span className="font-mono text-[10px] tracking-[0.3em] uppercase">
                Dashboard
              </span>
            </Link>
            <div className="w-px h-4 bg-white/10" />
            {user?.username && (
              <>
                <Link
                  href={`/u/${user.username}`}
                  className="flex items-center gap-2 text-white/35 hover:text-white/70 transition-colors duration-200"
                >
                  <User size={13} />
                  <span className="font-mono text-[10px] tracking-[0.3em] uppercase">
                    Profile
                  </span>
                </Link>
                <div className="w-px h-4 bg-white/10" />
              </>
            )}
            <div className="flex items-center gap-2">
              <FileText size={11} className="text-white/25" />
              <span className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/40">
                The Feed
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                if (typeof window !== "undefined" && user?.username) {
                  const url = `${window.location.origin}/u/${user.username}`;
                  navigator.clipboard.writeText(url);
                  setHasCopiedProfile(true);
                  setTimeout(() => setHasCopiedProfile(false), 2000);
                }
              }}
              className="group relative flex items-center gap-2 px-4 h-8 border border-white/10 text-white/40 font-mono font-bold text-[9px] tracking-[0.2em] uppercase transition-all duration-200 hover:bg-white/5 hover:text-white/70"
            >
              <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              {hasCopiedProfile ? <Check size={11} /> : <Share2 size={11} />}
              {hasCopiedProfile ? "Copied" : "Share Profile"}
            </button>
            <Link
              href="/dashboard/compose"
              className="group relative flex items-center gap-2 px-4 h-8 bg-white text-black font-mono font-bold text-[9px] tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100"
            >
              <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 bg-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              <Plus size={11} />
              New Dispatch
            </Link>
          </div>
        </div>

        <div className="pt-12 pb-10">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 border border-white/10 bg-white/3 px-3 py-1.5 backdrop-blur-sm self-start">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45">
                  Signal Archive
                </span>
              </div>
              <h1 className="font-mono font-black text-[clamp(2rem,5vw,3.5rem)] tracking-tight leading-none uppercase">
                The Feed
              </h1>
              <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-white/25 leading-relaxed max-w-xs">
                Every dispatch you&apos;ve ever written, in one place.
              </p>
            </div>

            <div className="flex items-end gap-8 pb-1 shrink-0">
              {[
                {
                  stat: (totalViews?.blogs ?? 0).toLocaleString(),
                  label: "Content Views",
                },
                {
                  stat: (totalViews?.profile ?? 0).toLocaleString(),
                  label: "Profile Views",
                },
                { stat: `${avgReadTime}m`, label: "Avg Read Time" },
              ].map(({ stat, label }) => (
                <div key={label} className="flex flex-col items-end gap-1">
                  <span className="font-mono font-black text-xl text-white/70">
                    {stat}
                  </span>
                  <span className="font-mono text-[8px] tracking-[0.35em] uppercase text-white/20">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-0 border-b border-white/[0.07] mb-8">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 px-5 py-3 font-mono text-[9px] tracking-[0.3em] uppercase transition-all duration-200 ${
                activeTab === tab.id
                  ? "text-white"
                  : "text-white/30 hover:text-white/55"
              }`}
            >
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-px bg-white" />
              )}
              {tab.label}
              {counts[tab.id] > 0 && (
                <span
                  className={`font-mono text-[8px] tracking-widest px-1.5 py-0.5 ${
                    activeTab === tab.id
                      ? "bg-white/10 text-white/70"
                      : "bg-white/4 text-white/20"
                  }`}
                >
                  {counts[tab.id]}
                </span>
              )}
            </button>
          ))}
        </div>

        {isLoading ? (
          <LoadingSkeleton />
        ) : blogs.length === 0 ? (
          <TimelineEmptyState filter={activeTab} />
        ) : (
          <div className="flex flex-col gap-0">
            {blogs.map((blog, index) => (
              <BlogCard
                key={blog._id}
                blog={blog}
                index={index}
                isDeleting={deletingId === blog._id}
                onDeleteStart={() => setDeletingId(blog._id)}
                onDeleteEnd={() => setDeletingId(null)}
              />
            ))}
          </div>
        )}

        <footer className="py-16 flex justify-center">
          <p className="font-mono text-[8px] tracking-[0.5em] uppercase text-white/12">
            NEXTWAVE — Elevated Blogging
          </p>
        </footer>
      </div>
    </main>
  );
}

function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-0">
      {[1, 2, 3].map((i) => (
        <div key={i} className="border-b border-white/6 py-7 animate-pulse">
          <div className="flex items-start justify-between gap-6">
            <div className="flex flex-col gap-3 flex-1">
              <div className="flex items-center gap-3">
                <div className="h-2.5 w-14 bg-white/5" />
                <div className="h-2.5 w-20 bg-white/4" />
              </div>
              <div className="h-5 w-2/3 bg-white/6" />
              <div className="h-3 w-full bg-white/4" />
              <div className="h-3 w-4/5 bg-white/3" />
              <div className="flex gap-3 mt-1">
                <div className="h-2 w-16 bg-white/4" />
                <div className="h-2 w-12 bg-white/4" />
              </div>
            </div>
            <div className="w-24 h-16 bg-white/4 shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}
