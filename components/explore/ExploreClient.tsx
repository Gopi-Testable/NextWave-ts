"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import {
  ArrowRight,
  Compass,
  Hash,
  Home,
  Loader2,
  Search,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import ExploreCard from "./ExploreCard";

export default function ExploreClient() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"newest" | "trending">("newest");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const result = useQuery(api.blogs.listPublished, {
    tag: activeTag ?? undefined,
    search: search || undefined,
    sort: sort,
    limit: 24,
  });
  const tags = useQuery(api.blogs.getAllPublishedTags, {});

  const blogs = result?.blogs;
  const totalCount = result?.totalCount ?? 0;
  const isLoading = blogs === undefined;

  return (
    <main className="relative min-h-screen bg-[#080808] text-white selection:bg-white selection:text-black">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-white/2.5 blur-[120px]" />
        <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="fixed top-8 left-8 w-12 h-12 border-l border-t border-white/8 hidden lg:block z-0 pointer-events-none" />
      <div className="fixed top-8 right-8 w-12 h-12 border-r border-t border-white/8 hidden lg:block z-0 pointer-events-none" />

      <nav className="relative z-10 border-b border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 flex items-center justify-between h-14">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="flex items-center gap-2 text-white/35 hover:text-white/70 transition-colors duration-200"
            >
              <Home size={12} />
              <span className="font-mono text-[10px] tracking-[0.3em] uppercase">
                Home
              </span>
            </Link>
            <div className="w-px h-4 bg-white/10" />
            <div className="flex items-center gap-2">
              <Compass size={11} className="text-white/30" />
              <span className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/50">
                Explore
              </span>
            </div>
          </div>
          <Link
            href="/auth/login"
            className="group relative flex items-center gap-2 px-4 h-8 bg-white text-black font-mono font-bold text-[9px] tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100"
          >
            <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 bg-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Zap size={10} strokeWidth={2.5} />
            Start Writing
          </Link>
        </div>
      </nav>

      <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-8">
        <div className="pt-16 pb-12 border-b border-white/6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 border border-white/10 bg-white/3 px-3 py-1.5 self-start">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45">
                  Public Signal Feed
                </span>
              </div>
              <h1 className="font-mono font-black text-[clamp(2.5rem,6vw,5rem)] tracking-tight leading-none uppercase">
                Explore
              </h1>
              <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-white/25 max-w-sm leading-relaxed">
                Dispatches from writers on the network. Every post, unfiltered.
              </p>
            </div>

            <div className="flex items-end gap-8 pb-1 shrink-0">
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono font-black text-2xl text-white/70">
                  {isLoading ? "—" : totalCount}
                </span>
                <span className="font-mono text-[8px] tracking-[0.4em] uppercase text-white/20">
                  Dispatches
                </span>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono font-black text-2xl text-white/70">
                  {tags === undefined ? "—" : tags.length}
                </span>
                <span className="font-mono text-[8px] tracking-[0.4em] uppercase text-white/20">
                  Topics
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="py-8 border-b border-white/6 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
            <div className="relative w-full md:max-w-md group">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-emerald-400 transition-colors duration-300"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="SEARCH DISPATCHES..."
                className="w-full bg-white/3 border border-white/8 pl-10 pr-4 py-2.5 font-mono text-xs tracking-wider text-white placeholder:text-white/15 focus:outline-none focus:border-emerald-500/50 focus:bg-emerald-900/5 transition-all duration-300"
              />
            </div>

            <div className="flex items-center gap-1 bg-white/3 p-1 border border-white/8">
              <button
                onClick={() => setSort("newest")}
                className={`px-4 py-1.5 font-mono text-[9px] tracking-[0.2em] uppercase transition-all duration-200 ${
                  sort === "newest"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "text-white/30 hover:text-white/60 border border-transparent"
                }`}
              >
                Latest
              </button>
              <button
                onClick={() => setSort("trending")}
                className={`px-4 py-1.5 font-mono text-[9px] tracking-[0.2em] uppercase transition-all duration-200 ${
                  sort === "trending"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "text-white/30 hover:text-white/60 border border-transparent"
                }`}
              >
                Trending
              </button>
            </div>
          </div>

          {tags && tags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-2 mr-2 border-r border-white/10 pr-4">
                <Hash size={10} className="text-white/20" />
                <span className="font-mono text-[8px] tracking-[0.35em] uppercase text-white/20">
                  Topics
                </span>
              </div>
              <button
                onClick={() => setActiveTag(null)}
                className={`font-mono text-[9px] tracking-[0.25em] uppercase px-3 py-1 border transition-all duration-150 ${
                  activeTag === null
                    ? "border-emerald-500/30 text-emerald-400 bg-emerald-950/20"
                    : "border-white/5 text-white/30 hover:border-white/20 hover:text-white/60"
                }`}
              >
                All
              </button>
              {tags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(tag === activeTag ? null : tag)}
                  className={`font-mono text-[9px] tracking-[0.25em] uppercase px-3 py-1 border transition-all duration-150 ${
                    activeTag === tag
                      ? "border-emerald-500/30 text-emerald-400 bg-emerald-950/20"
                      : "border-white/5 text-white/30 hover:border-white/20 hover:text-white/60"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="py-10">
          {isLoading ? (
            <div className="flex items-center justify-center py-32">
              <div className="flex flex-col items-center gap-4">
                <Loader2 size={16} className="animate-spin text-white/20" />
                <span className="font-mono text-[9px] tracking-[0.35em] uppercase text-white/20">
                  Loading dispatches...
                </span>
              </div>
            </div>
          ) : blogs.length === 0 ? (
            <EmptyExplore
              hasFilter={activeTag !== null}
              onClearFilter={() => setActiveTag(null)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5">
              {blogs.map((blog, i) => (
                <ExploreCard key={blog._id} blog={blog} index={i} />
              ))}
            </div>
          )}
        </div>

        <footer className="py-12 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-mono text-[8px] tracking-[0.5em] uppercase text-white/12">
            NEXTWAVE — Elevated Blogging
          </p>
          <Link
            href="/auth/login"
            className="flex items-center gap-2 font-mono text-[9px] tracking-[0.25em] uppercase text-white/25 hover:text-white/50 transition-colors duration-200"
          >
            Write your own dispatch
            <ArrowRight size={11} />
          </Link>
        </footer>
      </div>
    </main>
  );
}

function EmptyExplore({
  hasFilter,
  onClearFilter,
}: {
  hasFilter: boolean;
  onClearFilter: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-32 gap-6">
      <div className="w-16 h-16 border border-white/8 flex items-center justify-center">
        <Compass size={20} className="text-white/20" strokeWidth={1.5} />
      </div>
      <div className="flex flex-col items-center gap-2 text-center max-w-xs">
        <h3 className="font-mono font-black text-sm tracking-[0.15em] uppercase text-white/35">
          {hasFilter ? "No dispatches for this topic" : "Nothing published yet"}
        </h3>
        <p className="font-mono text-[10px] tracking-[0.15em] text-white/20 leading-relaxed">
          {hasFilter
            ? "Try a different tag or browse all dispatches."
            : "Be the first to publish a dispatch on the network."}
        </p>
      </div>
      {hasFilter && (
        <button
          onClick={onClearFilter}
          className="group relative flex items-center gap-2 px-5 py-2.5 border border-white/15 text-white/35 hover:border-white/30 hover:text-white/60 font-mono text-[9px] tracking-[0.25em] uppercase transition-all duration-200"
        >
          <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/15 group-hover:bg-white/40 transition-colors" />
          Clear Filter
        </button>
      )}
    </div>
  );
}
