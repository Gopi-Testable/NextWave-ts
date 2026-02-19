"use client";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useConvex, useMutation } from "convex/react";
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Quote,
} from "lucide-react";
import { useRef, useState } from "react";

interface EditorToolbarProps {
  onInsert: (before: string, after?: string) => void;
  onInlineImageUploaded: (storageId: Id<"_storage">) => void;
}

const textTools = [
  { icon: Heading1, label: "H1", before: "# ", after: "" },
  { icon: Heading2, label: "H2", before: "## ", after: "" },
  { icon: Heading3, label: "H3", before: "### ", after: "" },
  null,
  { icon: Bold, label: "Bold", before: "**", after: "**" },
  { icon: Italic, label: "Italic", before: "_", after: "_" },
  { icon: Code, label: "Inline Code", before: "`", after: "`" },
  null,
  { icon: Quote, label: "Blockquote", before: "> ", after: "" },
  { icon: List, label: "Bullet List", before: "- ", after: "" },
  { icon: ListOrdered, label: "Numbered List", before: "1. ", after: "" },
  { icon: Minus, label: "Divider", before: "\n\n---\n\n", after: "" },
  null,
  { icon: Link2, label: "Link", before: "[", after: "](url)" },
] as const;

export default function EditorToolbar({
  onInsert,
  onInlineImageUploaded,
}: EditorToolbarProps) {
  const convex = useConvex();
  const generateUploadUrl = useMutation(api.blogs.generateUploadUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleInlineImageUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setUploadingImage(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      const imageUrl = await convex.query(api.blogs.getImageUrl, { storageId });
      onInlineImageUploaded(storageId);
      onInsert(`\n\n![image](${imageUrl ?? ""})`, "\n\n");
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div className="flex items-center gap-0.5 px-10 py-2 bg-white/1.5 border-b border-white/6 shrink-0 overflow-x-auto">
      {textTools.map((tool, i) => {
        if (!tool) {
          return (
            <div
              key={`sep-${i}`}
              className="w-px h-3.5 bg-white/8 mx-2 shrink-0"
            />
          );
        }
        const Icon = tool.icon;
        return (
          <button
            key={tool.label}
            onClick={() => onInsert(tool.before, tool.after)}
            title={tool.label}
            type="button"
            className="flex items-center justify-center w-7 h-7 text-white/25 hover:text-white/70 hover:bg-white/5 transition-all duration-150 shrink-0"
          >
            <Icon size={13} strokeWidth={1.75} />
          </button>
        );
      })}

      <div className="w-px h-3.5 bg-white/8 mx-2 shrink-0" />

      <button
        onClick={() => !uploadingImage && fileInputRef.current?.click()}
        title="Insert image from file"
        type="button"
        className="flex items-center gap-1.5 px-2.5 h-7 text-white/25 hover:text-white/70 hover:bg-white/5 transition-all duration-150 shrink-0"
      >
        {uploadingImage ? (
          <Loader2
            size={12}
            className="animate-spin text-emerald-400/70"
            strokeWidth={2}
          />
        ) : (
          <ImagePlus size={13} strokeWidth={1.75} />
        )}
        <span className="font-mono text-[8px] tracking-[0.25em] uppercase">
          {uploadingImage ? "Uploading..." : "Image"}
        </span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleInlineImageUpload(f);
          e.target.value = "";
        }}
      />

      <div className="ml-auto flex items-center">
        <span className="font-mono text-[8px] tracking-[0.3em] uppercase text-white/12 pr-1">
          MD
        </span>
      </div>
    </div>
  );
}
