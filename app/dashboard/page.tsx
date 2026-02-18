import { auth, currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { isAuthenticated } = await auth();

  if (!isAuthenticated) {
    redirect("/auth/login");
  }

  const user = await currentUser();

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[#080808] text-white overflow-hidden selection:bg-white selection:text-black">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/3 blur-3xl" />
        <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="absolute top-8 left-8 w-16 h-16 border-l border-t border-white/15 hidden md:block" />
      <div className="absolute top-8 right-8 w-16 h-16 border-r border-t border-white/15 hidden md:block" />
      <div className="absolute bottom-8 left-8 w-16 h-16 border-l border-b border-white/15 hidden md:block" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r border-b border-white/15 hidden md:block" />

      <div className="relative z-10 flex flex-col items-center gap-8 px-6 text-center">
        <div className="flex items-center gap-2 border border-white/10 bg-white/3 px-4 py-1.5 backdrop-blur-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] tracking-[0.35em] uppercase font-mono text-white/50">
            System Online
          </span>
        </div>

        <div className="flex flex-col items-center gap-3">
          <h1 className="font-mono font-black text-[clamp(2.5rem,10vw,6rem)] tracking-tight leading-none uppercase">
            Dashboard
          </h1>
          <p className="font-mono text-xs tracking-[0.25em] uppercase text-white/40">
            Welcome back,{" "}
            <span className="text-white/70">
              {user?.username ?? user?.firstName ?? "Operator"}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-4 w-full max-w-xs">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-[9px] tracking-[0.4em] uppercase font-mono text-white/30">
            Nextwave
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

        <div className="flex items-center gap-8 border-t border-white/5 pt-8">
          {[
            ["∞", "Stories"],
            ["0ms", "Latency"],
            ["100%", "Yours"],
          ].map(([stat, label]) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <span className="font-mono font-black text-lg text-white/80">
                {stat}
              </span>
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/25">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <footer className="absolute bottom-8 left-0 right-0 flex justify-center">
        <p className="font-mono text-[9px] tracking-[0.5em] uppercase text-white/20">
          NEXTWAVE — Elevated Blogging
        </p>
      </footer>
    </main>
  );
}
