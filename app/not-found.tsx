import { Badge } from "@/components/ui/Badge";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SectionDivider } from "@/components/ui/SectionDivider";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[#080808] text-white overflow-hidden selection:bg-white selection:text-black">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vmin] h-[60vmin] rounded-full bg-white/3 blur-3xl" />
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

      <div className="absolute top-8 left-8 w-16 h-16 border-l border-t border-white/15 hidden lg:block" />
      <div className="absolute top-8 right-8 w-16 h-16 border-r border-t border-white/15 hidden lg:block" />
      <div className="absolute bottom-8 left-8 w-16 h-16 border-l border-b border-white/15 hidden lg:block" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r border-b border-white/15 hidden lg:block" />

      <div className="relative z-10 flex flex-col items-center gap-16 px-6 text-center max-w-4xl mx-auto">
        <div className="flex flex-col items-center gap-6">
          <Badge label="Signal Lost" />

          <h1 className="font-mono font-black tracking-tight leading-none text-[clamp(4rem,15vw,9rem)]">
            404
          </h1>

          <div className="flex flex-col items-center gap-4">
            <h2 className="font-mono font-bold text-sm tracking-[0.2em] uppercase text-red-500/80">
              Sector Invalid // Coordinates Unknown
            </h2>
            <p className="font-mono text-xs tracking-[0.25em] uppercase text-white/40 max-w-lg">
              The requested data stream could not be located in this runtime.
              Return to base coordinates immediately.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-8 w-full max-w-md">
          <div className="w-full flex justify-center">
            <SectionDivider label="Recovery Protocol" />
          </div>

          <Link href="/" className="w-full sm:w-auto">
            <PrimaryButton
              label="Return to Base"
              className="w-full sm:w-[240px] whitespace-nowrap"
            />
          </Link>

          <p className="font-mono text-[9px] tracking-[0.3em] text-white/30 text-center w-full">
            ERROR_CODE: 0x404 // SYSTEM_HALT
          </p>
        </div>
      </div>

      <footer className="absolute bottom-8 left-0 right-0 flex justify-center">
        <p className="font-mono text-[9px] tracking-[0.5em] uppercase text-white/20">
          NEXTWAVE — Elevated Blogging // 2026
        </p>
      </footer>
    </main>
  );
}
