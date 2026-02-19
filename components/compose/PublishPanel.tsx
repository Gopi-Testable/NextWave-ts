"use client";

import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { Calendar, CheckCircle, Clock, Send, Trash2, X } from "lucide-react";
import { useState } from "react";

interface PublishPanelProps {
  blogId: Id<"blogs">;
  currentStatus: "draft" | "published" | "scheduled";
  scheduledAt?: number;
  onClose: () => void;
  onAction: () => void;
}

const STATUS_LABELS = {
  draft: "Draft",
  published: "Published",
  scheduled: "Scheduled",
};

const STATUS_COLORS = {
  draft: "text-white/40",
  published: "text-emerald-400",
  scheduled: "text-white/70",
};

export default function PublishPanel({
  blogId,
  currentStatus,
  scheduledAt,
  onClose,
  onAction,
}: PublishPanelProps) {
  const publish = useMutation(api.blogs.publish);
  const schedule = useMutation(api.blogs.schedule);
  const unschedule = useMutation(api.blogs.unschedule);
  const remove = useMutation(api.blogs.remove);

  const [mode, setMode] = useState<"publish" | "schedule">("publish");
  const [scheduleDatetime, setScheduleDatetime] = useState(() => {
    if (scheduledAt) {
      const d = new Date(scheduledAt);
      return d.toISOString().slice(0, 16);
    }
    const d = new Date(Date.now() + 60 * 60 * 1000);
    return d.toISOString().slice(0, 16);
  });
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handlePublish = async () => {
    setLoading(true);
    try {
      await publish({ id: blogId });
      onAction();
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async () => {
    const ts = new Date(scheduleDatetime).getTime();
    if (isNaN(ts) || ts <= Date.now()) return;
    setLoading(true);
    try {
      await schedule({ id: blogId, scheduledAt: ts });
      onAction();
    } finally {
      setLoading(false);
    }
  };

  const handleUnschedule = async () => {
    setLoading(true);
    try {
      await unschedule({ id: blogId });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await remove({ id: blogId });
      onAction();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-72 border-l border-white/10 bg-white/1 flex flex-col shrink-0">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0">
        <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/50">
          Publish
        </span>
        <button
          onClick={onClose}
          className="text-white/30 hover:text-white/70 transition-colors duration-200"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex flex-col gap-6 p-5 flex-1">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[9px] tracking-[0.35em] uppercase text-white/30">
            Current Status
          </span>
          <div className="flex items-center gap-2 border border-white/10 bg-white/3 px-3 py-2">
            <span
              className={`w-1.5 h-1.5 rounded-full ${currentStatus === "published" ? "bg-emerald-400 animate-pulse" : "bg-white/20"}`}
            />
            <span
              className={`font-mono text-[10px] tracking-[0.25em] uppercase font-bold ${STATUS_COLORS[currentStatus]}`}
            >
              {STATUS_LABELS[currentStatus]}
            </span>
            {currentStatus === "scheduled" && scheduledAt && (
              <span className="font-mono text-[8px] tracking-[0.15em] text-white/25 ml-auto">
                {new Date(scheduledAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        {currentStatus !== "published" && (
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[9px] tracking-[0.35em] uppercase text-white/30">
              Action
            </span>
            <div className="flex border border-white/10">
              <button
                onClick={() => setMode("publish")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 font-mono text-[9px] tracking-[0.2em] uppercase transition-all duration-200 ${
                  mode === "publish"
                    ? "bg-white/10 text-white/80"
                    : "text-white/30 hover:bg-white/5"
                }`}
              >
                <Send size={11} />
                Now
              </button>
              <div className="w-px bg-white/10" />
              <button
                onClick={() => setMode("schedule")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 font-mono text-[9px] tracking-[0.2em] uppercase transition-all duration-200 ${
                  mode === "schedule"
                    ? "bg-white/10 text-white/80"
                    : "text-white/30 hover:bg-white/5"
                }`}
              >
                <Clock size={11} />
                Schedule
              </button>
            </div>

            {mode === "schedule" && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 border border-white/10 px-3 py-2">
                  <Calendar size={11} className="text-white/30 shrink-0" />
                  <input
                    type="datetime-local"
                    value={scheduleDatetime}
                    onChange={(e) => setScheduleDatetime(e.target.value)}
                    min={new Date(Date.now() + 60000)
                      .toISOString()
                      .slice(0, 16)}
                    className="flex-1 bg-transparent font-mono text-[10px] tracking-widest text-white/60 focus:outline-none scheme-dark"
                  />
                </div>
              </div>
            )}

            {mode === "publish" ? (
              <button
                onClick={handlePublish}
                disabled={loading}
                className="group relative flex items-center justify-center gap-2 py-3 bg-white text-black font-mono font-bold text-[10px] tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100 disabled:opacity-50"
              >
                <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-emerald-400 transition-opacity opacity-0 group-hover:opacity-100" />
                <CheckCircle size={12} />
                Publish Now
              </button>
            ) : (
              <button
                onClick={handleSchedule}
                disabled={loading}
                className="group relative flex items-center justify-center gap-2 py-3 border border-white/20 text-white font-mono font-bold text-[10px] tracking-[0.2em] uppercase transition-all duration-200 hover:border-white/60 hover:bg-white/5 disabled:opacity-50"
              >
                <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/20 transition-colors group-hover:bg-white/60" />
                <Clock size={12} />
                Schedule Post
              </button>
            )}
          </div>
        )}

        {currentStatus === "scheduled" && (
          <button
            onClick={handleUnschedule}
            disabled={loading}
            className="flex items-center justify-center gap-2 py-2.5 border border-white/15 text-white/40 hover:border-white/30 hover:text-white/60 font-mono text-[9px] tracking-[0.2em] uppercase transition-all duration-200 disabled:opacity-50"
          >
            <X size={11} />
            Cancel Schedule
          </button>
        )}

        <div className="mt-auto pt-4 border-t border-white/6">
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 text-white/20 hover:text-red-400/70 font-mono text-[9px] tracking-[0.25em] uppercase transition-colors duration-200"
            >
              <Trash2 size={11} />
              Delete Dispatch
            </button>
          ) : (
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/30">
                This will delete all content and images. Confirm?
              </span>
              <div className="flex gap-2">
                <button
                  onClick={handleDelete}
                  disabled={loading}
                  className="flex-1 py-2 bg-red-500/20 border border-red-500/30 text-red-400/80 font-mono text-[9px] tracking-[0.2em] uppercase hover:bg-red-500/30 transition-all duration-200 disabled:opacity-50"
                >
                  Delete
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-2 border border-white/10 text-white/30 font-mono text-[9px] tracking-[0.2em] uppercase hover:border-white/20 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
