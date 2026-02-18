import { Badge } from "@/components/ui/Badge";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { StatsRow } from "@/components/ui/StatsRow";

export default function Home() {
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

      <div className="relative z-10 flex flex-col items-center gap-16 px-6 text-center max-w-4xl mx-auto">
        <div className="flex flex-col items-center gap-6">
          <Badge label="System Online" />

          <h1 className="font-mono font-black tracking-tight leading-none text-[clamp(3rem,8vw,6rem)]">
            NEXTWAVE
          </h1>

          <div className="flex flex-col items-center gap-4">
            <h2 className="font-mono font-bold text-sm tracking-[0.2em] uppercase">
              The Terminal for Modern Publishing
            </h2>
            <p className="font-mono text-xs tracking-[0.25em] uppercase text-white/40 max-w-lg">
              Precision tools for high-performance engineering teams. Zero
              friction. Maximum throughput.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-8 w-full max-w-md">
          <div className="w-full flex justify-center">
            <SectionDivider label="Select Destination" />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">
            <PrimaryButton
              label="Get Started"
              className="w-full sm:w-[240px] whitespace-nowrap"
            />
            <SecondaryButton
              label="View Blogs"
              className="w-full sm:w-[240px] whitespace-nowrap"
            />
          </div>

          <p className="font-mono text-[9px] tracking-[0.3em] text-white/30 text-center w-full">
            OPERATIONAL // SYSTEMS NORMAL
          </p>
        </div>

        <StatsRow
          stats={[
            { value: "0ms", label: "Latency" },
            { value: "100%", label: "Uptime" },
            { value: "∞", label: "Scale" },
          ]}
        />
      </div>

      <footer className="absolute bottom-8 left-0 right-0 flex justify-center">
        <p className="font-mono text-[9px] tracking-[0.5em] uppercase text-white/20">
          NEXTWAVE — Elevated Blogging // 2026
        </p>
      </footer>
    </main>
  );
}
