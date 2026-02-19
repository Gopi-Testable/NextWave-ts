"use client";

import { useToast } from "@/components/providers/ToastProvider";
import { useSession } from "@clerk/nextjs";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { SessionVerificationLevel } from "@clerk/types";
import { useEffect, useRef, useState } from "react";

interface Props {
  level: SessionVerificationLevel | undefined;
  onComplete: () => void;
  onCancel: () => void;
}

type Stage = "password" | "code" | "loading";

export default function ReverificationModal({
  level,
  onComplete,
  onCancel,
}: Props) {
  const { session } = useSession();
  const { error: toastError } = useToast();

  const [stage, setStage] = useState<Stage>("loading");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [codeErr, setCodeErr] = useState("");
  const [passErr, setPassErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasEmailFallback, setHasEmailFallback] = useState(false);

  const startedRef = useRef(false);
  const emailAddressIdRef = useRef<string>("");

  useEffect(() => {
    if (startedRef.current || !session) return;
    startedRef.current = true;

    session
      .startVerification({ level: level ?? "first_factor" })
      .then(async (res) => {
        const factors = res.supportedFirstFactors ?? [];
        const hasPassword = factors.some((f) => f.strategy === "password");
        const emailFactor = factors.find((f) => f.strategy === "email_code");

        if (emailFactor && "emailAddressId" in emailFactor) {
          emailAddressIdRef.current = emailFactor.emailAddressId as string;
          setHasEmailFallback(true);
        }

        if (hasPassword) {
          setStage("password");
        } else if (emailFactor && "emailAddressId" in emailFactor) {
          await session.prepareFirstFactorVerification({
            strategy: "email_code",
            emailAddressId: emailFactor.emailAddressId as string,
          });
          setStage("code");
        }
      })
      .catch((err) => {
        console.error("startVerification error", err);
        toastError("Could not start verification.");
      });
  }, [session, level, toastError]);

  const handlePasswordSubmit = async () => {
    if (!password.trim()) {
      setPassErr("Password is required.");
      return;
    }
    setPassErr("");
    setBusy(true);
    try {
      await session?.attemptFirstFactorVerification({
        strategy: "password",
        password,
      });
      onComplete();
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        setPassErr(
          err.errors[0]?.longMessage ??
            err.errors[0]?.message ??
            "Incorrect password.",
        );
      } else {
        setPassErr("Verification failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCodeSubmit = async () => {
    if (code.length < 6) {
      setCodeErr("Enter the 6-digit code.");
      return;
    }
    setCodeErr("");
    setBusy(true);
    try {
      await session?.attemptFirstFactorVerification({
        strategy: "email_code",
        code,
      });
      onComplete();
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        setCodeErr(
          err.errors[0]?.longMessage ??
            err.errors[0]?.message ??
            "Invalid code.",
        );
      } else {
        setCodeErr("Verification failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  const switchToEmailCode = async () => {
    if (!emailAddressIdRef.current) return;
    setBusy(true);
    try {
      await session?.prepareFirstFactorVerification({
        strategy: "email_code",
        emailAddressId: emailAddressIdRef.current,
      });
      setStage("code");
    } catch {
      toastError("Failed to send verification code.");
    } finally {
      setBusy(false);
    }
  };

  const subtitle =
    stage === "loading"
      ? "Preparing verification..."
      : stage === "password"
        ? "Confirm your password to proceed with this change."
        : "Enter the 6-digit code sent to your email address.";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onCancel}
      />

      <div className="relative z-10 w-full max-w-md mx-4 bg-[#0e0e0e] border border-white/10">
        <span className="absolute top-0 left-0 w-3 h-3 border-l border-t border-white/30" />
        <span className="absolute top-0 right-0 w-3 h-3 border-r border-t border-white/30" />
        <span className="absolute bottom-0 left-0 w-3 h-3 border-l border-b border-white/30" />
        <span className="absolute bottom-0 right-0 w-3 h-3 border-r border-b border-white/30" />

        <div className="p-8 flex flex-col gap-7">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/40">
                Identity Check
              </span>
            </div>
            <h2 className="font-mono font-black text-2xl uppercase tracking-tight text-white">
              Verify It&#39;s You
            </h2>
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/30 leading-relaxed">
              {subtitle}
            </p>
          </div>

          {stage === "loading" && (
            <div className="flex items-center justify-center py-6">
              <span className="w-8 h-px bg-emerald-400/50 animate-pulse" />
            </div>
          )}

          {stage === "password" && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setPassErr("");
                  }}
                  onKeyDown={(e) =>
                    e.key === "Enter" && !busy && handlePasswordSubmit()
                  }
                  autoFocus
                  placeholder="••••••••"
                  className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/20 focus:outline-none focus:border-white/50 transition-colors duration-200"
                />
                {passErr && (
                  <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-red-400">
                    {passErr}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={handlePasswordSubmit}
                  disabled={busy}
                  className="group relative flex items-center justify-center w-full py-3.5 bg-white text-black font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100 disabled:opacity-40"
                >
                  <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  {busy ? "Verifying..." : "Confirm"}
                </button>

                {hasEmailFallback && (
                  <button
                    onClick={switchToEmailCode}
                    disabled={busy}
                    className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/30 hover:text-white/60 transition-colors text-center py-1 disabled:opacity-40"
                  >
                    Use email code instead
                  </button>
                )}
              </div>
            </div>
          )}

          {stage === "code" && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
                  Verification Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.replace(/\D/g, ""));
                    setCodeErr("");
                  }}
                  onKeyDown={(e) =>
                    e.key === "Enter" && !busy && handleCodeSubmit()
                  }
                  autoFocus
                  placeholder="000000"
                  className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-sm tracking-[0.5em] text-white text-center placeholder:text-white/20 focus:outline-none focus:border-white/50 transition-colors duration-200"
                />
                {codeErr && (
                  <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-red-400">
                    {codeErr}
                  </span>
                )}
              </div>

              <button
                onClick={handleCodeSubmit}
                disabled={busy || code.length < 6}
                className="group relative flex items-center justify-center w-full py-3.5 bg-white text-black font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100 disabled:opacity-40"
              >
                <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                {busy ? "Verifying..." : "Confirm Code"}
              </button>
            </div>
          )}

          <button
            onClick={onCancel}
            className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/20 hover:text-white/50 transition-colors text-center"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
