"use client";

import Link from "next/link";

export default function DashboardControls() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-2 border border-white/10 bg-white/3 px-4 py-1.5 backdrop-blur-sm self-start">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] tracking-[0.35em] uppercase font-mono text-white/50">
            System Online
          </span>
        </div>

        <h1 className="font-mono font-black text-[clamp(2.5rem,6vw,4.5rem)] tracking-tight leading-[0.9] uppercase">
          Control
          <br />
          Center
        </h1>

        <p className="font-mono text-xs tracking-[0.25em] uppercase text-white/30 leading-relaxed max-w-sm">
          Your publishing terminal. Write, broadcast, and own your signal.
        </p>
      </div>

      <div className="flex items-center gap-4 max-w-xs">
        <div className="flex-1 h-px bg-white/10" />
        <span className="text-[9px] tracking-[0.4em] uppercase font-mono text-white/20">
          Actions
        </span>
        <div className="flex-1 h-px bg-white/10" />
      </div>

      <div className="flex flex-row gap-3">
        <Link
          href="/dashboard/compose"
          className="group relative flex items-center justify-center w-44 py-3.5 bg-white text-black font-mono font-bold text-xs tracking-[0.2em] uppercase whitespace-nowrap transition-all duration-200 hover:bg-zinc-100 active:bg-zinc-200"
        >
          <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-emerald-400 transition-opacity opacity-0 group-hover:opacity-100" />
          New Dispatch
        </Link>
        <Link
          href="/dashboard/timeline"
          className="group relative flex items-center justify-center w-44 py-3.5 border border-white/20 text-white font-mono font-bold text-xs tracking-[0.2em] uppercase whitespace-nowrap transition-all duration-200 hover:border-white/60 hover:bg-white/5 active:bg-white/10"
        >
          <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/20 transition-colors group-hover:bg-white/60" />
          The Feed
        </Link>
      </div>

      <div className="flex items-center gap-10">
        {[
          ["∞", "Stories"],
          ["0ms", "Latency"],
          ["100%", "Yours"],
        ].map(([stat, label]) => (
          <div key={label} className="flex flex-col items-start gap-1">
            <span className="font-mono font-black text-xl text-white/80">
              {stat}
            </span>
            <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/25">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
