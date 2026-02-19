"use client";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { ImageIcon, Loader2, X, XCircle } from "lucide-react";
import { useRef, useState } from "react";
import type { BlogState } from "./ComposeClient";

interface MetaPanelProps {
  state: BlogState;
  onSlugChange: (v: string) => void;
  onExcerptChange: (v: string) => void;
  onTagsChange: (v: string[]) => void;
  onCoverImageChange: (id: Id<"_storage"> | null) => void;
  onClose: () => void;
}

function CoverImagePreview({ storageId }: { storageId: Id<"_storage"> }) {
  const url = useQuery(api.blogs.getImageUrl, { storageId });
  if (!url)
    return <div className="w-full aspect-video bg-white/5 animate-pulse" />;
  return (
    <div className="w-full aspect-video border border-white/10 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="Cover" className="w-full h-full object-cover" />
    </div>
  );
}

export default function MetaPanel({
  state,
  onSlugChange,
  onExcerptChange,
  onTagsChange,
  onCoverImageChange,
  onClose,
}: MetaPanelProps) {
  const generateUploadUrl = useMutation(api.blogs.generateUploadUrl);
  const deleteStorageFile = useMutation(api.blogs.deleteStorageFile);
  const [tagInput, setTagInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const tag = tagInput
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "");
      if (tag && !state.tags.includes(tag)) {
        onTagsChange([...state.tags, tag]);
      }
      setTagInput("");
    }
    if (e.key === "Backspace" && !tagInput && state.tags.length > 0) {
      onTagsChange(state.tags.slice(0, -1));
    }
  };

  const removeTag = (tag: string) => {
    onTagsChange(state.tags.filter((t) => t !== tag));
  };

  const handleCoverUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setUploading(true);
    try {
      if (state.coverImageId) {
        await deleteStorageFile({ storageId: state.coverImageId });
      }
      const uploadUrl = await generateUploadUrl();
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await res.json();
      onCoverImageChange(storageId);
    } finally {
      setUploading(false);
    }
  };

  const handleCoverRemove = async () => {
    if (!state.coverImageId) return;
    await deleteStorageFile({ storageId: state.coverImageId });
    onCoverImageChange(null);
  };

  return (
    <div className="w-72 border-r border-white/10 bg-white/1 flex flex-col shrink-0 overflow-y-auto">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0">
        <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/50">
          Metadata
        </span>
        <button
          onClick={onClose}
          className="text-white/30 hover:text-white/70 transition-colors duration-200"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex flex-col gap-6 p-5">
        <div className="flex flex-col gap-2">
          <label className="font-mono text-[9px] tracking-[0.35em] uppercase text-white/30">
            Cover Image
          </label>
          {state.coverImageId ? (
            <div className="relative group">
              <CoverImagePreview storageId={state.coverImageId} />
              <button
                onClick={handleCoverRemove}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/60 p-1"
              >
                <XCircle size={16} className="text-white/70" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="w-full aspect-video border border-dashed border-white/15 flex flex-col items-center justify-center gap-2 text-white/20 hover:border-white/30 hover:text-white/40 transition-all duration-200"
            >
              {uploading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  <ImageIcon size={18} />
                  <span className="font-mono text-[9px] tracking-[0.25em] uppercase">
                    Upload Cover
                  </span>
                </>
              )}
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleCoverUpload(f);
              e.target.value = "";
            }}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-mono text-[9px] tracking-[0.35em] uppercase text-white/30">
            Slug
          </label>
          <input
            type="text"
            value={state.slug}
            onChange={(e) => onSlugChange(e.target.value)}
            placeholder="url-slug"
            className="w-full bg-transparent border border-white/10 px-3 py-2 font-mono text-[10px] tracking-widest text-white/60 placeholder:text-white/20 focus:outline-none focus:border-white/30 transition-colors duration-200"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-mono text-[9px] tracking-[0.35em] uppercase text-white/30">
            Excerpt
          </label>
          <textarea
            value={state.excerpt}
            onChange={(e) => onExcerptChange(e.target.value)}
            placeholder="Short summary of the dispatch..."
            rows={3}
            className="w-full bg-transparent border border-white/10 px-3 py-2 font-mono text-[10px] tracking-widest text-white/60 placeholder:text-white/20 focus:outline-none focus:border-white/30 resize-none transition-colors duration-200 leading-relaxed"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-mono text-[9px] tracking-[0.35em] uppercase text-white/30">
            Tags
          </label>
          <div className="flex flex-wrap gap-1.5 p-2 border border-white/10 focus-within:border-white/30 transition-colors duration-200 min-h-[40px]">
            {state.tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 font-mono text-[9px] tracking-[0.2em] uppercase text-white/50 bg-white/5 border border-white/10 px-2 py-0.5"
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="text-white/30 hover:text-white/70"
                >
                  <X size={9} />
                </button>
              </span>
            ))}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder={state.tags.length === 0 ? "Add tags..." : ""}
              className="flex-1 min-w-[60px] bg-transparent font-mono text-[9px] tracking-[0.2em] text-white/50 placeholder:text-white/15 focus:outline-none uppercase"
            />
          </div>
          <span className="font-mono text-[8px] tracking-[0.2em] uppercase text-white/15">
            Press Enter or comma to add
          </span>
        </div>
      </div>
    </div>
  );
}
