"use client";

import { useToast } from "@/components/providers/ToastProvider";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

export function DashboardWelcomer() {
  const { success } = useToast();
  const searchParams = useSearchParams();
  const hasShown = useRef(false);

  useEffect(() => {
    if (!hasShown.current && !searchParams.get("verified")) {
      success("WELCOME BACK TO NEXTWAVE");
      hasShown.current = true;
    }
  }, [success, searchParams]);

  return null;
}
