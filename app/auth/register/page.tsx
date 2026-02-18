"use client";

import { useToast } from "@/components/providers/ToastProvider";
import OAuthButtons from "@/components/ui/OAuthButtons";
import { registerSchema, type RegisterInput } from "@/lib/validators/register";
import { useSignUp } from "@clerk/nextjs";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

export default function RegisterPage() {
  const router = useRouter();
  const { toast, error: toastError } = useToast();
  const { isLoaded, signUp } = useSignUp();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    if (!isLoaded) return;
    setIsSubmitting(true);
    try {
      await signUp.create({
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.username,
        emailAddress: data.email,
        password: data.password,
      });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      toast("Verification code sent to your email", "info");
      router.push("/auth/verify");
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        toastError(
          err.errors[0]?.longMessage ??
            err.errors[0]?.message ??
            "Registration failed",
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

      <div className="absolute top-8 left-8 w-16 h-16 border-l border-t border-white/15 hidden md:block" />
      <div className="absolute top-8 right-8 w-16 h-16 border-r border-t border-white/15 hidden md:block" />
      <div className="absolute bottom-8 left-8 w-16 h-16 border-l border-b border-white/15 hidden md:block" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r border-b border-white/15 hidden md:block" />

      <div className="relative z-10 flex flex-col items-center gap-8 px-6 w-full max-w-md py-16">
        <div className="flex items-center justify-between w-full">
          <Link
            href="/"
            className="font-mono font-black text-xl tracking-tight uppercase text-white hover:text-white/70 transition-colors duration-200"
          >
            NextWave
          </Link>
          <Link
            href="/auth/login"
            className="font-mono font-black text-xl tracking-tight uppercase text-white/30 hover:text-white/60 transition-colors duration-200"
          >
            Sign In
          </Link>
        </div>
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 border border-white/10 bg-white/3 px-4 py-1.5 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] tracking-[0.35em] uppercase font-mono text-white/50">
              New Account
            </span>
          </div>
          <h1 className="font-mono font-black text-2xl md:text-4xl tracking-tight uppercase text-center">
            Create Account
          </h1>
          <p className="font-mono text-xs tracking-[0.25em] uppercase text-white/40 text-center">
            Join the terminal
          </p>
        </div>

        <OAuthButtons mode="sign-up" />

        <div className="flex items-center gap-4 w-full">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-[9px] tracking-[0.4em] uppercase font-mono text-white/30">
            Or continue with email
          </span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 w-full"
        >
          <div className="flex gap-4">
            <div className="flex flex-col gap-1.5 flex-1">
              <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
                First Name
              </label>
              <input
                {...register("firstName")}
                placeholder="John"
                className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/25 focus:outline-none focus:border-white/50 transition-colors duration-200"
              />
              {errors.firstName && (
                <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/50">
                  {errors.firstName.message}
                </span>
              )}
            </div>
            <div className="flex flex-col gap-1.5 flex-1">
              <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
                Last Name
              </label>
              <input
                {...register("lastName")}
                placeholder="Doe"
                className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/25 focus:outline-none focus:border-white/50 transition-colors duration-200"
              />
              {errors.lastName && (
                <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/50">
                  {errors.lastName.message}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
              Username
            </label>
            <input
              {...register("username")}
              placeholder="johndoe"
              className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/25 focus:outline-none focus:border-white/50 transition-colors duration-200"
            />
            {errors.username && (
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/50">
                {errors.username.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
              Email
            </label>
            <input
              {...register("email")}
              type="email"
              placeholder="john@example.com"
              className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/25 focus:outline-none focus:border-white/50 transition-colors duration-200"
            />
            {errors.email && (
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/50">
                {errors.email.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
              Password
            </label>
            <input
              {...register("password")}
              type="password"
              placeholder="••••••••"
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
              className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/25 focus:outline-none focus:border-white/50 transition-colors duration-200"
            />
            {errors.confirmPassword && (
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/50">
                {errors.confirmPassword.message}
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
              {isSubmitting ? "Creating..." : "Create Account"}
            </button>
          </div>
        </form>

        <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-white/30">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="text-white/60 hover:text-white transition-colors duration-200"
          >
            Sign In
          </Link>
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
