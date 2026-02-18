"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastItemProps {
  toast: Toast;
  onDismiss: (id: string) => void;
}

const typeConfig: Record<
  ToastType,
  { label: string; bar: string; text: string }
> = {
  success: { label: "OK", bar: "bg-emerald-400", text: "text-emerald-400" },
  error: { label: "ERR", bar: "bg-red-500", text: "text-red-500" },
  info: { label: "INF", bar: "bg-white", text: "text-white" },
};

export function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const { label, bar, text } = typeConfig[toast.type];
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => onDismiss(toast.id), 5000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [toast.id, onDismiss]);

  return (
    <div className="relative group flex items-stretch border border-white/10 bg-[#080808] w-[320px] shadow-2xl animate-in slide-in-from-left-8 duration-300">
      <div className={`w-1 shrink-0 ${bar}`} />

      <div className="flex flex-col flex-1 min-w-0 p-4 gap-2">
        <div className="flex items-center justify-between">
          <span
            className={`font-mono text-[10px] tracking-[0.2em] font-bold ${text}`}
          >
            [{label}]
          </span>
          <button
            onClick={() => onDismiss(toast.id)}
            className="text-white/20 hover:text-white transition-colors p-1 -mr-2 -mt-2"
          >
            <X size={14} />
          </button>
        </div>

        <p className="font-mono text-xs tracking-wide text-white/90 leading-relaxed uppercase">
          {toast.message}
        </p>
      </div>

      <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white/20" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white/20" />

      <div className="absolute bottom-0 left-0 w-full h-px bg-white/5">
        <div
          className={`h-full ${bar} origin-left animate-[shrink_5s_linear_forwards]`}
        />
      </div>
    </div>
  );
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div className="fixed top-1/2 left-8 -translate-y-1/2 z-9999 flex flex-col gap-3 items-start pointer-events-none w-auto max-w-[420px]">
      <div className="pointer-events-auto flex flex-col gap-3 w-full">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
        ))}
      </div>
    </div>
  );
}
