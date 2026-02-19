import DashboardControls from "@/components/dashboard/DashboardControls";
import UserProfilePanel from "@/components/dashboard/UserProfilePanel";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) redirect("/auth/login");

  return (
    <main className="relative bg-[#080808] text-white selection:bg-white selection:text-black min-h-screen lg:h-screen lg:overflow-hidden flex flex-col">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full bg-white/2.5 blur-[120px]" />
        <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="fixed top-10 left-10 w-16 h-16 border-l border-t border-white/10 hidden lg:block z-0" />
      <div className="fixed top-10 right-10 w-16 h-16 border-r border-t border-white/10 hidden lg:block z-0" />
      <div className="fixed bottom-10 left-10 w-16 h-16 border-l border-b border-white/10 hidden lg:block z-0" />
      <div className="fixed bottom-10 right-10 w-16 h-16 border-r border-b border-white/10 hidden lg:block z-0" />

      <div className="relative z-10 flex-1 flex flex-col lg:justify-center px-8 py-16 lg:py-0">
        <div className="w-full max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start lg:items-center">
            <DashboardControls />
            <div className="lg:pl-16">
              <UserProfilePanel />
            </div>
          </div>
        </div>
      </div>

      <footer className="relative z-10 text-center py-4 shrink-0">
        <p className="font-mono text-[9px] tracking-[0.5em] uppercase text-white/15">
          NEXTWAVE — Elevated Blogging
        </p>
      </footer>
    </main>
  );
}
