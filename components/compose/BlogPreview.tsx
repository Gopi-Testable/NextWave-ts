"use client";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useQuery } from "convex/react";

interface BlogPreviewProps {
  title: string;
  content: string;
  coverImageId: Id<"_storage"> | null;
  tags: string[];
  excerpt: string;
}

function renderMarkdown(md: string): string {
  let html = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  html = html.replace(/```([\s\S]*?)```/g, (_, code) => {
    return `<pre class="bg-white/4 border border-white/10 p-4 overflow-x-auto my-4"><code class="font-mono text-xs text-white/80">${code.trim()}</code></pre>`;
  });

  html = html.replace(
    /`([^`]+)`/g,
    '<code class="bg-white/6 px-1.5 py-0.5 font-mono text-xs text-emerald-400">$1</code>',
  );

  html = html.replace(
    /^# (.+)$/gm,
    '<h1 class="font-mono font-black text-2xl tracking-tight uppercase mt-8 mb-4 text-white">$1</h1>',
  );
  html = html.replace(
    /^## (.+)$/gm,
    '<h2 class="font-mono font-black text-xl tracking-tight uppercase mt-6 mb-3 text-white">$1</h2>',
  );
  html = html.replace(
    /^### (.+)$/gm,
    '<h3 class="font-mono font-bold text-base tracking-widest uppercase mt-5 mb-2 text-white/90">$1</h3>',
  );

  html = html.replace(
    /\*\*([^*]+)\*\*/g,
    '<strong class="font-bold text-white">$1</strong>',
  );
  html = html.replace(/_([^_]+)_/g, '<em class="italic text-white/80">$1</em>');
  html = html.replace(
    /\*([^*]+)\*/g,
    '<em class="italic text-white/80">$1</em>',
  );

  html = html.replace(
    /^&gt; (.+)$/gm,
    '<blockquote class="border-l-2 border-white/20 pl-4 my-3 text-white/50 font-mono text-sm italic">$1</blockquote>',
  );

  html = html.replace(/^---$/gm, '<hr class="border-white/10 my-6" />');

  html = html.replace(
    /!\[([^\]]*)\]\(([^)]+)\)/g,
    '<img src="$2" alt="$1" class="w-full my-4 border border-white/10" />',
  );
  html = html.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" class="text-white/80 underline decoration-white/30 hover:decoration-white/60 transition-all" target="_blank" rel="noopener">$1</a>',
  );

  const lines = html.split("\n");
  const processed: string[] = [];
  let inUl = false;
  let inOl = false;
  let listBuffer: string[] = [];

  for (const line of lines) {
    const ulMatch = line.match(/^- (.+)$/);
    const olMatch = line.match(/^\d+\. (.+)$/);

    if (ulMatch) {
      if (inOl) {
        processed.push(
          `<ol class="list-decimal list-inside my-3 space-y-1 font-mono text-sm text-white/70 pl-4">${listBuffer.join("")}</ol>`,
        );
        listBuffer = [];
        inOl = false;
      }
      inUl = true;
      listBuffer.push(`<li class="leading-relaxed">${ulMatch[1]}</li>`);
    } else if (olMatch) {
      if (inUl) {
        processed.push(
          `<ul class="list-disc list-inside my-3 space-y-1 font-mono text-sm text-white/70 pl-4">${listBuffer.join("")}</ul>`,
        );
        listBuffer = [];
        inUl = false;
      }
      inOl = true;
      listBuffer.push(
        `<li class="leading-relaxed">${olMatch[0].replace(/^\d+\. /, "")}</li>`,
      );
    } else {
      if (inUl) {
        processed.push(
          `<ul class="list-disc list-inside my-3 space-y-1 font-mono text-sm text-white/70 pl-4">${listBuffer.join("")}</ul>`,
        );
        listBuffer = [];
        inUl = false;
      }
      if (inOl) {
        processed.push(
          `<ol class="list-decimal list-inside my-3 space-y-1 font-mono text-sm text-white/70 pl-4">${listBuffer.join("")}</ol>`,
        );
        listBuffer = [];
        inOl = false;
      }
      processed.push(line);
    }
  }
  if (inUl)
    processed.push(
      `<ul class="list-disc list-inside my-3 space-y-1 font-mono text-sm text-white/70 pl-4">${listBuffer.join("")}</ul>`,
    );
  if (inOl)
    processed.push(
      `<ol class="list-decimal list-inside my-3 space-y-1 font-mono text-sm text-white/70 pl-4">${listBuffer.join("")}</ol>`,
    );

  html = processed.join("\n");

  html = html
    .split("\n\n")
    .map((para) => {
      const trimmed = para.trim();
      if (!trimmed) return "";
      if (/^<(h[1-6]|ul|ol|pre|blockquote|hr|img)/.test(trimmed))
        return trimmed;
      return `<p class="font-mono text-sm text-white/60 leading-relaxed tracking-wide my-3">${trimmed.replace(/\n/g, "<br />")}</p>`;
    })
    .join("\n");

  return html;
}

function CoverImage({ storageId }: { storageId: Id<"_storage"> }) {
  const url = useQuery(api.blogs.getImageUrl, { storageId });
  if (!url) return null;
  return (
    <div className="w-full aspect-2/1 border border-white/10 overflow-hidden mb-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="Cover" className="w-full h-full object-cover" />
    </div>
  );
}

export default function BlogPreview({
  title,
  content,
  coverImageId,
  tags,
  excerpt,
}: BlogPreviewProps) {
  const html = renderMarkdown(content);

  return (
    <div className="h-full overflow-auto px-10 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <div className="flex-1 h-px bg-white/10" />
          <span className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/20">
            Preview
          </span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {coverImageId && <CoverImage storageId={coverImageId} />}

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {tags.map((tag) => (
              <span
                key={tag}
                className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/40 border border-white/10 px-2 py-0.5"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {title ? (
          <h1 className="font-mono font-black text-[clamp(1.5rem,3vw,2.5rem)] tracking-tight leading-none uppercase text-white mb-4">
            {title}
          </h1>
        ) : (
          <div className="h-10 w-48 bg-white/5 mb-4" />
        )}

        {excerpt && (
          <p className="font-mono text-sm text-white/40 tracking-wide leading-relaxed mb-8 border-l-2 border-white/10 pl-4">
            {excerpt}
          </p>
        )}

        <div className="border-t border-white/5 pt-8">
          {content ? (
            <div dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <div className="space-y-3">
              {[80, 60, 90, 40].map((w, i) => (
                <div key={i} className={`h-3 bg-white/3 w-[${w}%]`} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
