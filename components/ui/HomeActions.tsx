"use client";

import { useConvexAuth } from "convex/react";
import { useRouter } from "next/navigation";
import { PrimaryButton } from "./PrimaryButton";
import { SecondaryButton } from "./SecondaryButton";

export function HomeActions() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const router = useRouter();

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">
      {isLoading ? (
        <PrimaryButton
          label="Loading..."
          className="w-full sm:w-[240px] whitespace-nowrap opacity-50 cursor-not-allowed"
          disabled
        />
      ) : isAuthenticated ? (
        <PrimaryButton
          label="Dashboard"
          className="w-full sm:w-[240px] whitespace-nowrap"
          onClick={() => router.push("/dashboard")}
        />
      ) : (
        <PrimaryButton
          label="Get Started"
          className="w-full sm:w-[240px] whitespace-nowrap"
          onClick={() => router.push("/auth/login")}
        />
      )}
      <SecondaryButton
        label="View Blogs"
        className="w-full sm:w-[240px] whitespace-nowrap"
        onClick={() => router.push("/explore")}
      />
    </div>
  );
}
