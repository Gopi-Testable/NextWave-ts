"use client";

import { useToast } from "@/components/providers/ToastProvider";
import { useSignUp } from "@clerk/nextjs";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function VerifyPage() {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const { isLoaded, signUp, setActive } = useSignUp();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isLoaded && !signUp?.id) {
      router.push("/auth/register");
    }
  }, [isLoaded, signUp, router]);

  const handleChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[index] = digit;
    setCode(next);
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    const next = [...code];
    pasted.split("").forEach((char, i) => {
      if (i < 6) next[i] = char;
    });
    setCode(next);
    const lastFilled = Math.min(pasted.length, 5);
    inputRefs.current[lastFilled]?.focus();
  };

  const handleVerify = async () => {
    if (!isLoaded) return;
    const fullCode = code.join("");
    if (fullCode.length < 6) {
      toastError("Please enter the complete 6-digit code");
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await signUp.attemptEmailAddressVerification({
        code: fullCode,
      });
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        success("Account verified.");
        router.push("/dashboard?verified=true");
      } else {
        toastError("Verification incomplete. Please try again.");
      }
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        toastError(
          err.errors[0]?.longMessage ??
            err.errors[0]?.message ??
            "Invalid code",
        );
      } else {
        toastError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!isLoaded || isResending) return;
    setIsResending(true);
    try {
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      success("New verification code sent to your email");
      setCode(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        toastError(err.errors[0]?.longMessage ?? "Failed to resend code");
      } else {
        toastError("Failed to resend. Please try again.");
      }
    } finally {
      setIsResending(false);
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

      <div className="absolute top-8 left-8 w-16 h-16 border-l border-t border-white/15 hidden md:block" />
      <div className="absolute top-8 right-8 w-16 h-16 border-r border-t border-white/15 hidden md:block" />
      <div className="absolute bottom-8 left-8 w-16 h-16 border-l border-b border-white/15 hidden md:block" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r border-b border-white/15 hidden md:block" />

      <div className="relative z-10 flex flex-col items-center gap-10 px-6 w-full max-w-sm text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 border border-white/10 bg-white/3 px-4 py-1.5 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] tracking-[0.35em] uppercase font-mono text-white/50">
              Verification
            </span>
          </div>
          <h1 className="font-mono font-black text-2xl md:text-4xl tracking-tight uppercase">
            Check Email
          </h1>
          <p className="font-mono text-xs tracking-[0.25em] uppercase text-white/40 max-w-xs">
            Enter the 6-digit code sent to your inbox
          </p>
        </div>

        <div className="flex gap-3 w-full justify-center" onPaste={handlePaste}>
          {code.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="w-12 h-14 text-center bg-transparent border border-white/15 font-mono font-black text-lg text-white focus:outline-none focus:border-white/50 transition-colors duration-200 caret-white"
            />
          ))}
        </div>

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={handleVerify}
            disabled={isSubmitting || code.join("").length < 6}
            className="group relative flex items-center justify-center w-full px-10 py-3.5 bg-white text-black font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100 active:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-emerald-400 transition-opacity opacity-0 group-hover:opacity-100" />
            {isSubmitting ? "Verifying..." : "Verify Account"}
          </button>

          <button
            onClick={handleResend}
            disabled={isResending}
            className="group relative flex items-center justify-center w-full px-10 py-3.5 border border-white/20 text-white font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:border-white/60 hover:bg-white/5 active:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/20 transition-colors group-hover:bg-white/60" />
            {isResending ? "Sending..." : "Resend Code"}
          </button>
        </div>

        <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-white/30">
          Wrong account?{" "}
          <a
            href="/auth/register"
            className="text-white/60 hover:text-white transition-colors duration-200"
          >
            Start Over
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
