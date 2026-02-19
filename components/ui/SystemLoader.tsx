"use client";

import { useEffect, useState } from "react";

export function SystemLoader({ isLoading }: { isLoading: boolean }) {
  const [mounted, setMounted] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => setProgress(0), 0);
      return () => clearTimeout(timer);
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 0;
        return Math.min(prev + Math.random() * 15, 100);
      });
    }, 150);

    return () => clearInterval(interval);
  }, [isLoading]);

  if (!mounted || !isLoading) return null;

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center bg-[#080808]/80 backdrop-blur-md transition-all duration-300">
      <div
        className="absolute inset-0 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="absolute top-12 left-12 w-8 h-8 border-l border-t border-white/20 hidden lg:block" />
      <div className="absolute top-12 right-12 w-8 h-8 border-r border-t border-white/20 hidden lg:block" />
      <div className="absolute bottom-12 left-12 w-8 h-8 border-l border-b border-white/20 hidden lg:block" />
      <div className="absolute bottom-12 right-12 w-8 h-8 border-r border-b border-white/20 hidden lg:block" />

      <div className="relative flex flex-col items-center gap-8 w-full max-w-sm px-6">
        <div className="flex items-center gap-3 border border-white/10 bg-[#080808] px-4 py-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/70">
            SYSTEM_HANDSHAKE
          </span>
        </div>

        <div className="w-full flex flex-col gap-2">
          <div className="flex justify-between items-end">
            <span className="font-mono text-[9px] tracking-[0.2em] text-white/40 uppercase">
              Loading Modules...
            </span>
            <span className="font-mono text-[10px] text-emerald-400 font-bold">
              {Math.floor(progress)}%
            </span>
          </div>

          <div className="h-[2px] w-full bg-white/10 relative overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-emerald-400 transition-all duration-200 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 opacity-50">
          <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/30 animate-pulse">
            ESTABLISHING UPLINK...
          </p>
          <div className="h-px w-16 bg-white/10" />
          <p className="font-mono text-[8px] tracking-[0.4em] uppercase text-white/20">
            SECURE_CONNECTION_VERIFIED
          </p>
        </div>
      </div>
    </div>
  );
}

