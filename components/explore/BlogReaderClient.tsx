"use client";

import { api } from "@/convex/_generated/api";
import { useViewTracking } from "@/lib/hooks/useViewTracking";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowBigDown,
  ArrowBigUp,
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Compass,
  Eye,
  Hash,
  Share2,
  User,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface BlogReaderClientProps {
  slug: string;
}

function renderMarkdown(
  md: string,
  imageUrls: Record<string, string> = {},
): string {
  let html = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  html = html.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre class="bg-white/4 border border-white/8 px-5 py-4 overflow-x-auto my-6 relative"><div class="font-mono text-[8px] tracking-[0.3em] uppercase text-white/20 absolute top-2 right-3">${lang || "code"}</div><code class="font-mono text-xs text-white/75 leading-relaxed">${code.trim()}</code></pre>`;
  });

  html = html.replace(
    /`([^`]+)`/g,
    '<code class="bg-white/6 border border-white/8 px-1.5 py-0.5 font-mono text-xs text-emerald-400/90">$1</code>',
  );

  html = html.replace(
    /^# (.+)$/gm,
    '<h1 class="font-mono font-black text-[clamp(1.5rem,4vw,2.5rem)] tracking-tight uppercase mt-12 mb-5 text-white leading-tight">$1</h1>',
  );
  html = html.replace(
    /^## (.+)$/gm,
    '<h2 class="font-mono font-black text-xl tracking-tight uppercase mt-10 mb-4 text-white">$1</h2>',
  );
  html = html.replace(
    /^### (.+)$/gm,
    '<h3 class="font-mono font-bold text-base tracking-[0.08em] uppercase mt-7 mb-3 text-white/85">$1</h3>',
  );

  html = html.replace(
    /\*\*([^*]+)\*\*/g,
    '<strong class="font-bold text-white/90">$1</strong>',
  );
  html = html.replace(/_([^_]+)_/g, '<em class="italic text-white/70">$1</em>');
  html = html.replace(
    /\*([^*]+)\*/g,
    '<em class="italic text-white/70">$1</em>',
  );

  html = html.replace(
    /^&gt; (.+)$/gm,
    '<blockquote class="border-l-2 border-white/15 pl-5 my-5 text-white/45 font-mono text-sm italic leading-relaxed">$1</blockquote>',
  );

  html = html.replace(
    /^---$/gm,
    '<hr class="border-0 border-t border-white/8 my-10" />',
  );

  for (const [id, url] of Object.entries(imageUrls)) {
    html = html.replace(
      new RegExp(`!\\[([^\\]]*)\\]\\(convex:${id}\\)`, "g"),
      `<figure class="my-8"><img src="${url}" alt="$1" class="w-full border border-white/8" /><figcaption class="font-mono text-[9px] tracking-[0.25em] uppercase text-white/20 text-center mt-2">$1</figcaption></figure>`,
    );
  }
  html = html.replace(
    /!\[([^\]]*)\]\(([^)]+)\)/g,
    '<figure class="my-8"><img src="$2" alt="$1" class="w-full border border-white/8" /></figure>',
  );

  html = html.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" class="text-white/75 underline decoration-white/20 hover:decoration-white/50 underline-offset-3 transition-all" target="_blank" rel="noopener">$1</a>',
  );

  const lines = html.split("\n");
  const out: string[] = [];
  let ulBuf: string[] = [];
  let olBuf: string[] = [];

  const flushUl = () => {
    if (ulBuf.length) {
      out.push(`<ul class="my-4 space-y-1.5 pl-4">${ulBuf.join("")}</ul>`);
      ulBuf = [];
    }
  };
  const flushOl = () => {
    if (olBuf.length) {
      out.push(
        `<ol class="my-4 space-y-1.5 pl-4 list-decimal list-inside">${olBuf.join("")}</ol>`,
      );
      olBuf = [];
    }
  };

  for (const line of lines) {
    const ulM = line.match(/^- (.+)$/);
    const olM = line.match(/^\d+\. (.+)$/);
    if (ulM) {
      flushOl();
      ulBuf.push(
        `<li class="font-mono text-sm text-white/60 leading-relaxed list-disc list-inside">${ulM[1]}</li>`,
      );
    } else if (olM) {
      flushUl();
      olBuf.push(
        `<li class="font-mono text-sm text-white/60 leading-relaxed">${line.replace(/^\d+\. /, "")}</li>`,
      );
    } else {
      flushUl();
      flushOl();
      out.push(line);
    }
  }
  flushUl();
  flushOl();

  html = out
    .join("\n")
    .split("\n\n")
    .map((para) => {
      const t = para.trim();
      if (!t) return "";
      if (/^<(h[1-6]|ul|ol|pre|blockquote|hr|figure)/.test(t)) return t;
      return `<p class="font-mono text-[13.5px] text-white/58 leading-[1.95] tracking-[0.02em] my-4">${t.replace(/\n/g, "<br />")}</p>`;
    })
    .join("\n");

  return html;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function BlogReaderClient({ slug }: BlogReaderClientProps) {
  const blog = useQuery(api.blogs.getPublishedBySlug, { slug });
  const [hasCopied, setHasCopied] = useState(false);

  useViewTracking(blog?._id, "blog");
  const viewCount = useQuery(
    api.views.getBlogViews,
    blog ? { blogId: blog._id } : "skip",
  );

  const toggleVote = useMutation(api.blogs.toggleVote);
  const userVote = useQuery(
    api.blogs.getBlogVote,
    blog ? { blogId: blog._id } : "skip",
  );
  const [localVote, setLocalVote] = useState<"up" | "down" | null>(null);
  const [prevUserVote, setPrevUserVote] = useState(userVote);

  if (userVote !== undefined && userVote !== prevUserVote) {
    setPrevUserVote(userVote);
    setLocalVote(userVote);
  }

  const handleVote = async (type: "up" | "down") => {
    if (!blog) return;
    const previousVote = localVote;
    setLocalVote(previousVote === type ? null : type);
    try {
      await toggleVote({ blogId: blog._id, type });
    } catch {
      setLocalVote(previousVote);
    }
  };

  const score = blog ? (blog.upvotes || 0) - (blog.downvotes || 0) : 0;

  const handleShare = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  };

  if (blog === undefined) {
    return <ReaderSkeleton />;
  }

  if (blog === null) {
    return <NotFound />;
  }

  const html = renderMarkdown(blog.content, blog.contentImageUrls);

  return (
    <div className="min-h-screen bg-[#080808] text-white selection:bg-white selection:text-black">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full bg-white/2 blur-[100px]" />
        <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-white/12 to-transparent" />
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <nav className="relative z-10 border-b border-white/[0.07]">
        <div className="max-w-3xl mx-auto px-6 flex items-center justify-between h-14">
          <div className="flex items-center gap-4">
            <Link
              href="/explore"
              className="flex items-center gap-2 text-white/35 hover:text-white/70 transition-colors duration-200"
            >
              <ArrowLeft size={12} />
              <span className="font-mono text-[10px] tracking-[0.3em] uppercase">
                Explore
              </span>
            </Link>
            <div className="w-px h-4 bg-white/10" />
            <div className="flex items-center gap-2">
              <Compass size={11} className="text-white/20" />
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/30 truncate max-w-[180px]">
                {blog.slug}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleShare}
              className="group relative flex items-center gap-2 px-4 h-8 border border-white/10 text-white/40 font-mono font-bold text-[9px] tracking-[0.2em] uppercase transition-all duration-200 hover:bg-white/5 hover:text-white/70"
            >
              <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              {hasCopied ? <Check size={10} /> : <Share2 size={10} />}
              {hasCopied ? "Copied" : "Share"}
            </button>
            <Link
              href="/auth/login"
              className="group relative flex items-center gap-2 px-4 h-8 bg-white text-black font-mono font-bold text-[9px] tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100"
            >
              <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 bg-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              <Zap size={10} strokeWidth={2.5} />
              Write
            </Link>
          </div>
        </div>
      </nav>

      <article className="relative z-10 max-w-3xl mx-auto px-6 pb-24">
        <header className="pt-14 pb-10 border-b border-white/[0.07]">
          {blog.tags.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap mb-6">
              <Hash size={9} className="text-white/20" />
              {blog.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/explore?tag=${tag}`}
                  className="font-mono text-[9px] tracking-[0.25em] uppercase text-white/30 border border-white/8 px-2 py-0.5 hover:border-white/25 hover:text-white/55 transition-all duration-150"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}

          <h1 className="font-mono font-black text-[clamp(1.8rem,5vw,3.2rem)] tracking-tight leading-[1.05] uppercase text-white mb-6">
            {blog.title}
          </h1>

          {blog.excerpt && (
            <p className="font-mono text-sm text-white/40 leading-relaxed tracking-wide mb-8 border-l-2 border-white/10 pl-4">
              {blog.excerpt}
            </p>
          )}

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 border border-white/15 overflow-hidden flex items-center justify-center bg-white/3">
                {blog.authorImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={blog.authorImageUrl}
                    alt={blog.authorName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={14} className="text-white/25" />
                )}
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/60 font-bold">
                  {blog.authorName}
                </span>
                {blog.authorUsername && (
                  <span className="font-mono text-[8px] tracking-[0.2em] text-white/25">
                    @{blog.authorUsername}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-5">
              <div className="flex items-center gap-2 border border-white/10 px-2 py-1 bg-white/3">
                <button
                  onClick={() => handleVote("up")}
                  className={`transition-colors ${
                    localVote === "up"
                      ? "text-emerald-400"
                      : "text-white/20 hover:text-white/60"
                  }`}
                >
                  <ArrowBigUp
                    size={16}
                    className={localVote === "up" ? "fill-current" : ""}
                  />
                </button>
                <span
                  className={`font-mono text-xs font-bold ${
                    score > 0
                      ? "text-emerald-400"
                      : score < 0
                        ? "text-red-400"
                        : "text-white/40"
                  }`}
                >
                  {score > 0 ? "+" : ""}
                  {score}
                </span>
                <button
                  onClick={() => handleVote("down")}
                  className={`transition-colors ${
                    localVote === "down"
                      ? "text-red-400"
                      : "text-white/20 hover:text-white/60"
                  }`}
                >
                  <ArrowBigDown
                    size={16}
                    className={localVote === "down" ? "fill-current" : ""}
                  />
                </button>
              </div>

              {blog.publishedAt && (
                <div className="flex items-center gap-1.5 text-white/25">
                  <Calendar size={10} />
                  <span className="font-mono text-[9px] tracking-[0.15em] text-white/25">
                    {formatDate(blog.publishedAt)}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-1.5 text-white/20">
                <Clock size={10} />
                <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/20">
                  {blog.readingTimeMinutes} min read
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-white/20">
                <Eye size={10} />
                <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/20">
                  {viewCount ?? 0} views
                </span>
              </div>
            </div>
          </div>
        </header>

        {blog.coverImageUrl && (
          <div className="mt-10 w-full aspect-2/1 border border-white/8 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={blog.coverImageUrl}
              alt={blog.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="mt-10" dangerouslySetInnerHTML={{ __html: html }} />

        <div className="mt-16 pt-8 border-t border-white/[0.07]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[8px] tracking-[0.4em] uppercase text-white/20">
                Written by
              </span>
              <span className="font-mono font-bold text-sm tracking-widest uppercase text-white/55">
                {blog.authorName}
              </span>
            </div>

            <Link
              href="/auth/login"
              className="group relative flex items-center gap-2 px-5 py-3 border border-white/15 text-white/35 hover:border-white/35 hover:text-white/70 hover:bg-white/3 font-mono font-bold text-[9px] tracking-[0.25em] uppercase transition-all duration-200"
            >
              <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/15 group-hover:bg-white/40 transition-colors" />
              <Zap size={11} />
              Start your own dispatch
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}

function ReaderSkeleton() {
  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <div className="relative z-10 max-w-3xl mx-auto px-6">
        <div className="h-14 border-b border-white/7" />
        <div className="pt-14 pb-10 flex flex-col gap-4 animate-pulse">
          <div className="h-2 w-24 bg-white/5" />
          <div className="h-10 w-3/4 bg-white/7" />
          <div className="h-10 w-1/2 bg-white/5" />
          <div className="h-3 w-full bg-white/4" />
          <div className="h-3 w-5/6 bg-white/4" />
          <div className="flex items-center gap-3 mt-4">
            <div className="w-8 h-8 bg-white/5" />
            <div className="flex flex-col gap-1">
              <div className="h-2.5 w-24 bg-white/5" />
              <div className="h-2 w-16 bg-white/4" />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 animate-pulse">
          {[100, 90, 85, 95, 70, 100, 80].map((w, i) => (
            <div
              key={i}
              className={`h-3 bg-white/4`}
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col items-center justify-center gap-6">
      <div className="w-16 h-16 border border-white/8 flex items-center justify-center">
        <Compass size={20} className="text-white/15" strokeWidth={1.5} />
      </div>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="font-mono font-black text-sm tracking-[0.2em] uppercase text-white/30">
          Dispatch Not Found
        </h1>
        <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-white/18">
          This signal does not exist or has been unpublished.
        </p>
      </div>
      <Link
        href="/explore"
        className="group relative flex items-center gap-2 px-5 py-3 border border-white/12 text-white/30 hover:border-white/30 hover:text-white/60 font-mono text-[9px] tracking-[0.25em] uppercase transition-all duration-200"
      >
        <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/12 group-hover:bg-white/35 transition-colors" />
        <ArrowLeft size={11} />
        Back to Explore
      </Link>
    </div>
  );
}
