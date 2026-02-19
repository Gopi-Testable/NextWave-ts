"use client";

import { useToast } from "@/components/providers/ToastProvider";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validators/reset-password";
import { useSignIn } from "@clerk/nextjs";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const { isLoaded, signIn, setActive } = useSignIn();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isLoaded && !signIn?.id) {
      router.push("/auth/forgot-password");
    }
  }, [isLoaded, signIn, router]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const handleDigitChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    setValue("code", next.join(""), { shouldValidate: true });
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    const next = [...digits];
    pasted.split("").forEach((char, i) => {
      if (i < 6) next[i] = char;
    });
    setDigits(next);
    setValue("code", next.join(""), { shouldValidate: true });
    const lastFilled = Math.min(pasted.length, 5);
    inputRefs.current[lastFilled]?.focus();
  };

  const onSubmit = async (data: ResetPasswordInput) => {
    if (!isLoaded) return;
    setIsSubmitting(true);

    try {
      const result = await signIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code: data.code,
        password: data.password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        success("Password reset successfully.");
        router.push("/dashboard");
      } else if (result.status === "needs_second_factor") {
        toastError("2FA required. Please contact support.");
      } else {
        toastError("Reset incomplete. Please try again.");
      }
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        toastError(
          err.errors[0]?.longMessage ??
            err.errors[0]?.message ??
            "Reset failed",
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
              New Password
            </span>
          </div>
          <h1 className="font-mono font-black text-2xl md:text-4xl tracking-tight uppercase">
            Reset Password
          </h1>
          <p className="font-mono text-xs tracking-[0.25em] uppercase text-white/40 max-w-xs">
            Enter the code from your email and set a new password
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-6 w-full"
        >
          <div className="flex flex-col gap-3">
            <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30 text-center">
              Reset Code
            </label>
            <div
              className="flex gap-3 w-full justify-center"
              onPaste={handlePaste}
            >
              {digits.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputRefs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(i, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(i, e)}
                  className="w-12 h-14 text-center bg-transparent border border-white/15 font-mono font-black text-lg text-white focus:outline-none focus:border-white/50 transition-colors duration-200 caret-white"
                />
              ))}
            </div>
            <input type="hidden" {...register("code")} />
            {errors.code && (
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/50 text-center">
                {errors.code.message}
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 w-full">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-[9px] tracking-[0.4em] uppercase font-mono text-white/30">
              New Password
            </span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
                Password
              </label>
              <input
                {...register("password")}
                type="password"
                placeholder="••••••••"
                autoComplete="new-password"
                className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/25 focus:outline-none focus:border-white/50 transition-colors duration-200"
              />
              {errors.password && (
                <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/50">
                  {errors.password.message}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
                Confirm Password
              </label>
              <input
                {...register("confirmPassword")}
                type="password"
                placeholder="••••••••"
                autoComplete="new-password"
                className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/25 focus:outline-none focus:border-white/50 transition-colors duration-200"
              />
              {errors.confirmPassword && (
                <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/50">
                  {errors.confirmPassword.message}
                </span>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="group relative flex items-center justify-center w-full px-10 py-3.5 bg-white text-black font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100 active:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-emerald-400 transition-opacity opacity-0 group-hover:opacity-100" />
            {isSubmitting ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-white/30 text-center">
          Need a new code?{" "}
          <a
            href="/auth/forgot-password"
            className="text-white/60 hover:text-white transition-colors duration-200"
          >
            Go Back
          </a>
        </p>
      </div>

      <footer className="absolute bottom-8 left-0 right-0 flex justify-center">
        <p className="font-mono text-[9px] tracking-[0.5em] uppercase text-white/20">
          NEXTWAVE — Elevated Blogging
        </p>
      </footer>
    </main>
  );
}
