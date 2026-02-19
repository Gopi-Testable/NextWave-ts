import { api } from "@/convex/_generated/api";
import { useMutation } from "convex/react";
import { useEffect } from "react";

export function useViewTracking(
  targetId: string | undefined,
  type: "blog" | "profile",
) {
  const recordView = useMutation(api.views.record);

  useEffect(() => {
    if (!targetId) return;

    let fingerprint = localStorage.getItem("nw_fingerprint");
    if (!fingerprint) {
      fingerprint =
        Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem("nw_fingerprint", fingerprint);
    }

    recordView({
      targetId,
      type,
      fingerprint,
    });
  }, [targetId, type, recordView]);
}
