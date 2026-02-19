"use client";

import { useToast } from "@/components/providers/ToastProvider";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validators/forgot-password";
import { useSignIn } from "@clerk/nextjs";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { info, error: toastError } = useToast();
  const { isLoaded, signIn } = useSignIn();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    if (!isLoaded) return;
    setIsSubmitting(true);

    try {
      await signIn.create({
        strategy: "reset_password_email_code",
        identifier: data.email,
      });

      info("Reset code sent to your email");
      router.push("/auth/reset-password");
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        toastError(
          err.errors[0]?.longMessage ??
            err.errors[0]?.message ??
            "Failed to send reset code",
        );
      } else {
        toastError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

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
              Account Recovery
            </span>
          </div>
          <h1 className="font-mono font-black text-2xl md:text-4xl tracking-tight uppercase">
            Forgot Password
          </h1>
          <p className="font-mono text-xs tracking-[0.25em] uppercase text-white/40 max-w-xs">
            Enter your email and we will send a reset code
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 w-full"
        >
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
              Email Address
            </label>
            <input
              {...register("email")}
              type="email"
              placeholder="john@example.com"
              autoComplete="email"
              className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/25 focus:outline-none focus:border-white/50 transition-colors duration-200"
            />
            {errors.email && (
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/50">
                {errors.email.message}
              </span>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative flex items-center justify-center w-full px-10 py-3.5 bg-white text-black font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100 active:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-emerald-400 transition-opacity opacity-0 group-hover:opacity-100" />
              {isSubmitting ? "Sending..." : "Send Reset Code"}
            </button>
          </div>
        </form>

        <div className="flex items-center gap-4 w-full">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-[9px] tracking-[0.4em] uppercase font-mono text-white/30">
            Or
          </span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full">
          <Link
            href="/auth/login"
            className="group relative flex items-center justify-center w-full px-10 py-3.5 border border-white/20 text-white font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:border-white/60 hover:bg-white/5 active:bg-white/10"
          >
            <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/20 transition-colors group-hover:bg-white/60" />
            Back to Login
          </Link>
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
