"use client";

import { useToast } from "@/components/providers/ToastProvider";
import { useSignUp } from "@clerk/nextjs";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { z } from "zod";

const continueSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(/^[a-zA-Z0-9]+$/, "Username must be alphanumeric only"),
});

type ContinueInput = z.infer<typeof continueSchema>;

export default function SSOContinuePage() {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const { isLoaded, signUp, setActive } = useSignUp();

  useEffect(() => {
    if (isLoaded && !signUp?.id) {
      router.push("/auth/login");
    }
  }, [isLoaded, signUp, router]);

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ContinueInput>({
    resolver: zodResolver(continueSchema),
  });

  const onSubmit = async (data: ContinueInput) => {
    if (!isLoaded || !signUp) return;

    try {
      const result = await signUp.update({ username: data.username });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        success("Account created.");
        router.push("/dashboard");
      } else {
        toastError("Could not complete sign-up. Please try again.");
      }
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        toastError(
          err.errors[0]?.longMessage ??
            err.errors[0]?.message ??
            "Failed to complete sign-up",
        );
      } else {
        toastError("Something went wrong. Please try again.");
      }
    }
  };

  const handleInvalid = (errs: FieldErrors<ContinueInput>) => {
    if (errs.username?.message) toastError(errs.username.message);
  };

  const rawStrategy = signUp?.verifications?.externalAccount?.strategy ?? "";
  const provider = rawStrategy.replace("oauth_", "") || "oauth";
  const displayName = signUp?.firstName ?? signUp?.emailAddress ?? "";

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

      <div className="absolute top-8 left-8 w-16 h-16 border-l border-t border-white/15 hidden lg:block" />
      <div className="absolute top-8 right-8 w-16 h-16 border-r border-t border-white/15 hidden lg:block" />
      <div className="absolute bottom-8 left-8 w-16 h-16 border-l border-b border-white/15 hidden lg:block" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r border-b border-white/15 hidden lg:block" />

      <div className="relative z-10 flex flex-col items-center gap-10 px-6 w-full max-w-sm py-16">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex items-center gap-2 border border-white/10 bg-white/3 px-4 py-1.5 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] tracking-[0.35em] uppercase font-mono text-white/50">
              One Last Step
            </span>
          </div>
          <h1 className="font-mono font-black text-2xl md:text-4xl tracking-tight uppercase">
            Choose Username
          </h1>
          {displayName && (
            <p className="font-mono text-xs tracking-[0.25em] uppercase text-white/40">
              Signed in via{" "}
              <span className="text-white/70 uppercase">{provider}</span>
              {" — "}
              <span className="text-white/50">{displayName}</span>
            </p>
          )}
        </div>

        <form
          onSubmit={handleSubmit(onSubmit, handleInvalid)}
          className="flex flex-col gap-4 w-full"
        >
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
              Username
            </label>
            <input
              {...register("username")}
              placeholder="johndoe"
              autoComplete="username"
              autoFocus
              className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/25 focus:outline-none focus:border-white/50 transition-colors duration-200"
            />
          </div>

          <div id="clerk-captcha" />

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative flex items-center justify-center w-full px-10 py-3.5 bg-white text-black font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100 active:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-emerald-400 transition-opacity opacity-0 group-hover:opacity-100" />
              {isSubmitting ? "Finishing..." : "Complete Sign-Up"}
            </button>
          </div>
        </form>
      </div>

      <footer className="absolute bottom-8 left-0 right-0 flex justify-center">
        <p className="font-mono text-[9px] tracking-[0.5em] uppercase text-white/20">
          NEXTWAVE — Elevated Blogging
        </p>
      </footer>
    </main>
  );
}
