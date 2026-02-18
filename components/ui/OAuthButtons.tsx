"use client";

import { useToast } from "@/components/providers/ToastProvider";
import { useSignIn, useSignUp } from "@clerk/nextjs";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import type { OAuthStrategy } from "@clerk/types";

interface OAuthButtonsProps {
  mode: "sign-in" | "sign-up";
}

const providers: {
  strategy: OAuthStrategy;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    strategy: "oauth_google",
    label: "Google",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        className="shrink-0"
      >
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          fill="currentColor"
          opacity="0.9"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="currentColor"
          opacity="0.7"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
          fill="currentColor"
          opacity="0.5"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="currentColor"
          opacity="0.6"
        />
      </svg>
    ),
  },
  {
    strategy: "oauth_github",
    label: "GitHub",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="shrink-0"
      >
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
      </svg>
    ),
  },
];

export default function OAuthButtons({ mode }: OAuthButtonsProps) {
  const { error: toastError } = useToast();
  const { signIn, isLoaded: signInLoaded } = useSignIn();
  const { signUp, isLoaded: signUpLoaded } = useSignUp();

  const isLoaded = mode === "sign-in" ? signInLoaded : signUpLoaded;

  const handleOAuth = async (strategy: OAuthStrategy) => {
    if (!isLoaded) return;

    const origin = window.location.origin;

    try {
      if (mode === "sign-in" && signIn) {
        await signIn.authenticateWithRedirect({
          strategy,
          redirectUrl: `${origin}/auth/sso-callback`,
          redirectUrlComplete: `${origin}/dashboard`,
        });
      } else if (mode === "sign-up" && signUp) {
        await signUp.authenticateWithRedirect({
          strategy,
          redirectUrl: `${origin}/auth/sso-callback`,
          redirectUrlComplete: `${origin}/dashboard`,
        });
      }
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        toastError(
          err.errors[0]?.longMessage ??
            err.errors[0]?.message ??
            "OAuth failed",
        );
      } else {
        toastError("OAuth sign-in failed. Please try again.");
      }
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full">
      {providers.map(({ strategy, label, icon }) => (
        <button
          key={strategy}
          type="button"
          onClick={() => handleOAuth(strategy)}
          disabled={!isLoaded}
          className="group relative flex items-center justify-center gap-2.5 w-full px-10 py-3.5 border border-white/20 text-white font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:border-white/60 hover:bg-white/5 active:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/20 transition-colors group-hover:bg-white/60" />
          {icon}
          {label}
        </button>
      ))}
    </div>
  );
}
