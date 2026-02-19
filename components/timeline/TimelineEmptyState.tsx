"use client";

import { Clock, FileText, Globe, Plus } from "lucide-react";
import Link from "next/link";

type FilterTab = "all" | "published" | "draft" | "scheduled";

const EMPTY_CONFIGS: Record<
  FilterTab,
  { icon: React.ReactNode; heading: string; body: string; cta: string }
> = {
  all: {
    icon: <FileText size={20} className="text-white/20" strokeWidth={1.5} />,
    heading: "No Dispatches Yet",
    body: "Your archive is empty. Start writing your first dispatch and it will appear here.",
    cta: "Write First Dispatch",
  },
  published: {
    icon: <Globe size={20} className="text-white/20" strokeWidth={1.5} />,
    heading: "Nothing Published",
    body: "You haven't published any dispatches yet. Drafts you publish will live here.",
    cta: "Start Writing",
  },
  scheduled: {
    icon: <Clock size={20} className="text-white/20" strokeWidth={1.5} />,
    heading: "Nothing Queued",
    body: "No dispatches are scheduled for future publishing. Open a draft and set a publish time.",
    cta: "Browse Drafts",
  },
  draft: {
    icon: <FileText size={20} className="text-white/20" strokeWidth={1.5} />,
    heading: "No Drafts Saved",
    body: "Start composing a new dispatch and it will autosave here as a draft.",
    cta: "New Dispatch",
  },
};

export default function TimelineEmptyState({ filter }: { filter: FilterTab }) {
  const cfg = EMPTY_CONFIGS[filter];
  const href =
    filter === "scheduled" ? "/dashboard/timeline" : "/dashboard/compose";

  return (
    <div className="flex flex-col items-center justify-center py-24 gap-6">
      <div className="w-16 h-16 border border-white/8 flex items-center justify-center">
        {cfg.icon}
      </div>

      <div className="flex flex-col items-center gap-2 text-center max-w-xs">
        <h3 className="font-mono font-black text-sm tracking-[0.15em] uppercase text-white/40">
          {cfg.heading}
        </h3>
        <p className="font-mono text-[10px] tracking-[0.15em] text-white/20 leading-relaxed">
          {cfg.body}
        </p>
      </div>

      <div className="flex items-center gap-4 w-full max-w-[200px]">
        <div className="flex-1 h-px bg-white/6" />
        <span className="font-mono text-[8px] tracking-[0.4em] uppercase text-white/15">
          or
        </span>
        <div className="flex-1 h-px bg-white/6" />
      </div>

      <Link
        href={href}
        className="group relative flex items-center gap-2 px-6 py-3 border border-white/15 text-white/40 hover:border-white/35 hover:text-white/70 hover:bg-white/3 font-mono font-bold text-[9px] tracking-[0.25em] uppercase transition-all duration-200"
      >
        <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/15 group-hover:bg-white/40 transition-colors" />
        <Plus size={11} />
        {cfg.cta}
      </Link>
    </div>
  );
}
