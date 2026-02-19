"use client";

import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  PanelRight,
  PanelRightClose,
  Save,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import BlogPreview from "./BlogPreview";
import EditorToolbar from "./EditorToolbar";
import MetaPanel from "./MetaPanel";
import PublishPanel from "./PublishPanel";

interface ComposeClientProps {
  blogId?: string;
}

export interface BlogState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  coverImageId: Id<"_storage"> | null;
  contentImageIds: Id<"_storage">[];
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function wordCount(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

function readingTime(text: string): number {
  return Math.max(1, Math.ceil(wordCount(text) / 200));
}

export default function ComposeClient({ blogId }: ComposeClientProps) {
  const existingBlog = useQuery(
    api.blogs.getById,
    blogId ? { id: blogId as Id<"blogs"> } : "skip",
  );

  if (blogId && existingBlog === undefined) {
    return (
      <div className="h-screen bg-[#080808] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/10 border-t-white/30 rounded-full animate-spin" />
      </div>
    );
  }

  if (blogId && existingBlog === null) {
    return (
      <div className="h-screen bg-[#080808] flex items-center justify-center font-mono text-[10px] tracking-widest text-white/20 uppercase">
        404 / Dispatch not found
      </div>
    );
  }

  return (
    <ComposeEditor
      key={blogId || "new"}
      blogId={blogId}
      existingBlog={existingBlog || undefined}
    />
  );
}

function ComposeEditor({
  blogId,
  existingBlog,
}: {
  blogId?: string;
  existingBlog?: Doc<"blogs"> & { coverImageUrl: string | null };
}) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const createBlog = useMutation(api.blogs.create);
  const updateBlog = useMutation(api.blogs.update);

  const [currentId, setCurrentId] = useState<Id<"blogs"> | null>(
    blogId ? (blogId as Id<"blogs">) : null,
  );
  const [state, setState] = useState<BlogState>(() => ({
    title: existingBlog?.title ?? "",
    slug: existingBlog?.slug ?? "",
    excerpt: existingBlog?.excerpt ?? "",
    content: existingBlog?.content ?? "",
    tags: existingBlog?.tags ?? [],
    coverImageId: existingBlog?.coverImageId ?? null,
    contentImageIds: existingBlog?.contentImageIds ?? [],
  }));

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(!!existingBlog);
  const [showPreview, setShowPreview] = useState(false);
  const [showMeta, setShowMeta] = useState(false);
  const [showPublish, setShowPublish] = useState(false);
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const patch = useCallback((updates: Partial<BlogState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const handleTitleChange = useCallback(
    (value: string) => {
      patch({ title: value });
      if (!slugManuallyEdited) {
        patch({ slug: slugify(value) });
      }
    },
    [slugManuallyEdited, patch],
  );

  const handleSlugChange = useCallback(
    (value: string) => {
      setSlugManuallyEdited(true);
      patch({ slug: value });
    },
    [patch],
  );

  const autoSave = useCallback(async () => {
    if (!state.title.trim()) return;
    setSaveStatus("saving");
    try {
      if (!currentId) {
        const newId = await createBlog({
          title: state.title,
          slug: state.slug || slugify(state.title),
          excerpt: state.excerpt || undefined,
          content: state.content,
          coverImageId: state.coverImageId ?? undefined,
          contentImageIds: state.contentImageIds,
          tags: state.tags,
        });
        setCurrentId(newId);
        window.history.replaceState(null, "", `/dashboard/compose/${newId}`);
      } else {
        await updateBlog({
          id: currentId,
          title: state.title,
          slug: state.slug,
          excerpt: state.excerpt || undefined,
          content: state.content,
          coverImageId: state.coverImageId ?? undefined,
          contentImageIds: state.contentImageIds,
          tags: state.tags,
        });
      }
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  }, [state, currentId, createBlog, updateBlog]);

  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    if (!state.title.trim()) return;
    saveTimerRef.current = setTimeout(() => {
      autoSave();
    }, 2000);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [state, autoSave]);

  const handleManualSave = async () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    await autoSave();
    router.push("/dashboard/timeline");
  };

  const insertAtCursor = useCallback(
    (before: string, after = "") => {
      const ta = textareaRef.current;
      if (!ta) return;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const selected = ta.value.substring(start, end);
      const newText =
        ta.value.substring(0, start) +
        before +
        selected +
        after +
        ta.value.substring(end);
      patch({ content: newText });
      setTimeout(() => {
        ta.focus();
        ta.selectionStart = start + before.length;
        ta.selectionEnd = start + before.length + selected.length;
      }, 0);
    },
    [patch],
  );

  const wc = wordCount(state.content);
  const rt = readingTime(state.content);

  const statusColor =
    saveStatus === "error"
      ? "text-red-400/70"
      : saveStatus === "saving"
        ? "text-white/25"
        : "text-emerald-400/60";

  const statusLabel = {
    idle: "",
    saving: "SAVING...",
    saved: "SAVED",
    error: "SAVE FAILED",
  }[saveStatus];

  return (
    <div className="flex flex-col h-screen bg-[#080808] text-white overflow-hidden selection:bg-white selection:text-black">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <header className="relative z-10 flex items-center justify-between px-6 h-14 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/timeline"
            className="flex items-center gap-2 text-white/35 hover:text-white/80 transition-colors duration-200"
          >
            <ArrowLeft size={13} />
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase">
              Back
            </span>
          </Link>
          <div className="w-px h-4 bg-white/10" />
          <div className="flex items-center gap-2 border border-white/10 bg-white/3 px-3 py-1.5 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/45">
              {existingBlog ? "Editing Dispatch" : "New Dispatch"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {saveStatus !== "idle" && (
            <span
              className={`font-mono text-[9px] tracking-[0.3em] uppercase mr-1 ${statusColor}`}
            >
              {statusLabel}
            </span>
          )}

          <button
            onClick={() => setShowMeta((v) => !v)}
            className={`flex items-center gap-1.5 px-3 h-8 border font-mono text-[9px] tracking-[0.2em] uppercase transition-all duration-200 ${
              showMeta
                ? "border-white/35 bg-white/6 text-white/80"
                : "border-white/12 text-white/35 hover:border-white/25 hover:text-white/60"
            }`}
          >
            {showMeta ? (
              <PanelRightClose size={11} />
            ) : (
              <PanelRight size={11} />
            )}
            Meta
          </button>

          <button
            onClick={() => setShowPreview((v) => !v)}
            className={`flex items-center gap-1.5 px-3 h-8 border font-mono text-[9px] tracking-[0.2em] uppercase transition-all duration-200 ${
              showPreview
                ? "border-white/35 bg-white/6 text-white/80"
                : "border-white/12 text-white/35 hover:border-white/25 hover:text-white/60"
            }`}
          >
            {showPreview ? <EyeOff size={11} /> : <Eye size={11} />}
            Preview
          </button>

          <button
            onClick={handleManualSave}
            className="flex items-center gap-1.5 px-3 h-8 border border-white/12 text-white/35 hover:border-white/25 hover:text-white/60 font-mono text-[9px] tracking-[0.2em] uppercase transition-all duration-200"
          >
            <Save size={11} />
            Save Draft
          </button>

          <button
            onClick={() => setShowPublish((v) => !v)}
            className={`group relative flex items-center justify-center px-5 h-8 font-mono font-bold text-[9px] tracking-[0.2em] uppercase transition-all duration-200 ${
              showPublish
                ? "bg-zinc-200 text-black"
                : "bg-white text-black hover:bg-zinc-100"
            }`}
          >
            <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-emerald-400 transition-opacity opacity-0 group-hover:opacity-100" />
            Publish
          </button>
        </div>
      </header>

      <div className="relative z-10 flex flex-1 overflow-hidden">
        {showMeta && (
          <MetaPanel
            state={state}
            onSlugChange={handleSlugChange}
            onExcerptChange={(v) => patch({ excerpt: v })}
            onTagsChange={(v) => patch({ tags: v })}
            onCoverImageChange={(id) => patch({ coverImageId: id })}
            onClose={() => setShowMeta(false)}
          />
        )}

        <div
          className={`flex flex-col flex-1 overflow-hidden ${showPreview ? "border-r border-white/10" : ""}`}
        >
          <div className="px-10 pt-10 pb-6 shrink-0 border-b border-white/6">
            <input
              type="text"
              value={state.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="DISPATCH TITLE"
              className="w-full bg-transparent font-mono font-black text-[clamp(1.6rem,3.5vw,2.6rem)] tracking-tight leading-[1.05] uppercase text-white placeholder:text-white/20 focus:outline-none pb-1 transition-colors duration-200"
            />

            {/* Divider between title and slug */}
            <div className="mt-4 mb-3 h-px bg-white/6" />

            <div className="flex items-center gap-3">
              <span className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/25 shrink-0">
                SLUG /
              </span>
              <input
                type="text"
                value={state.slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="auto-generated-from-title"
                className="flex-1 bg-transparent font-mono text-[10px] tracking-[0.12em] text-white/45 placeholder:text-white/18 focus:outline-none focus:text-white/70 transition-colors duration-200 min-w-0"
              />
            </div>
          </div>

          <EditorToolbar
            onInsert={insertAtCursor}
            onInlineImageUploaded={(storageId) =>
              patch({ contentImageIds: [...state.contentImageIds, storageId] })
            }
          />

          <div className="flex-1 overflow-auto px-10 py-7">
            <textarea
              ref={textareaRef}
              value={state.content}
              onChange={(e) => patch({ content: e.target.value })}
              placeholder={
                "Start writing your dispatch...\n\nUse # for headings, **bold**, _italic_, `code`\n> Blockquote\n- List item"
              }
              className="w-full h-full min-h-[360px] bg-transparent font-mono text-[13px] text-white/75 placeholder:text-white/18 focus:outline-none resize-none leading-[1.9] tracking-wide"
              spellCheck={false}
            />
          </div>

          <div className="flex items-center justify-between px-10 py-2 border-t border-white/5 shrink-0">
            <div className="flex items-center gap-6">
              <span className="font-mono text-[8px] tracking-[0.35em] uppercase text-white/18">
                {wc.toLocaleString()} {wc === 1 ? "Word" : "Words"}
              </span>
              <span className="font-mono text-[8px] tracking-[0.35em] uppercase text-white/18">
                {rt} min read
              </span>
              {state.tags.length > 0 && (
                <span className="font-mono text-[8px] tracking-[0.35em] uppercase text-white/18">
                  {state.tags.length} {state.tags.length === 1 ? "Tag" : "Tags"}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              {existingBlog && (
                <span
                  className={`font-mono text-[8px] tracking-[0.35em] uppercase ${
                    existingBlog.status === "published"
                      ? "text-emerald-400/50"
                      : existingBlog.status === "scheduled"
                        ? "text-white/35"
                        : "text-white/18"
                  }`}
                >
                  {existingBlog.status}
                </span>
              )}
              <span className="font-mono text-[8px] tracking-[0.35em] uppercase text-white/12">
                Markdown
              </span>
            </div>
          </div>
        </div>

        {showPreview && (
          <div className="flex-1 overflow-auto border-l border-white/6">
            <BlogPreview
              title={state.title}
              content={state.content}
              coverImageId={state.coverImageId}
              tags={state.tags}
              excerpt={state.excerpt}
            />
          </div>
        )}

        {showPublish && currentId && (
          <PublishPanel
            blogId={currentId}
            currentStatus={existingBlog?.status ?? "draft"}
            scheduledAt={existingBlog?.scheduledAt}
            onClose={() => setShowPublish(false)}
            onAction={() => router.push("/dashboard")}
          />
        )}
        {showPublish && !currentId && (
          <div className="w-72 border-l border-white/10 bg-white/1 flex items-center justify-center p-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-8 h-8 border border-white/10 flex items-center justify-center">
                <Save size={14} className="text-white/20" />
              </div>
              <p className="font-mono text-[9px] tracking-[0.25em] uppercase text-white/25 leading-relaxed">
                Save a title first to unlock publishing
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
