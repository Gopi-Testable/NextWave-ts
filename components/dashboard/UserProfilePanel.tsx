"use client";

import ReverificationModal from "@/components/dashboard/ReverificationModal";
import { useToast } from "@/components/providers/ToastProvider";
import { api } from "@/convex/_generated/api";
import { useClerk, useReverification, useUser } from "@clerk/nextjs";
import {
  isClerkAPIResponseError,
  isReverificationCancelledError,
} from "@clerk/nextjs/errors";
import { SessionVerificationLevel } from "@clerk/types";
import { useMutation } from "convex/react";
import { Check, Share2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type VerificationState = {
  complete: () => void;
  cancel: () => void;
  level: SessionVerificationLevel | undefined;
};

export default function UserProfilePanel() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const updateUser = useMutation(api.users.updateUser);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [verification, setVerification] = useState<VerificationState | null>(
    null,
  );
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
  });

  const updateProfile = useReverification(
    (data: { firstName: string; lastName: string; username: string }) =>
      user?.update(data),
    {
      onNeedsReverification: ({ complete, cancel, level }) => {
        setVerification({ complete, cancel, level });
      },
    },
  );

  const setProfileImage = useReverification(
    (file: File) => user?.setProfileImage({ file }),
    {
      onNeedsReverification: ({ complete, cancel, level }) => {
        setVerification({ complete, cancel, level });
      },
    },
  );

  const startEditing = () => {
    setForm({
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      username: user?.username ?? "",
    });
    setEditing(true);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateProfile({
        firstName: form.firstName,
        lastName: form.lastName,
        username: form.username,
      });
      await updateUser({
        clerkId: user.id,
        firstName: form.firstName || undefined,
        lastName: form.lastName || undefined,
        username: form.username || undefined,
      });
      success("Profile updated.");
      setEditing(false);
    } catch (err) {
      if (isReverificationCancelledError(err)) return;
      if (isClerkAPIResponseError(err)) {
        toastError(
          err.errors[0]?.longMessage ??
            err.errors[0]?.message ??
            "Update failed",
        );
      } else {
        toastError("Failed to update profile.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingImage(true);
    try {
      const img = await setProfileImage(file);
      await updateUser({
        clerkId: user.id,
        imageUrl: img?.publicUrl ?? undefined,
      });
      success("Profile image updated.");
    } catch (err) {
      if (isReverificationCancelledError(err)) return;
      if (isClerkAPIResponseError(err)) {
        toastError(
          err.errors[0]?.longMessage ??
            err.errors[0]?.message ??
            "Image upload failed",
        );
      } else {
        toastError("Failed to upload image.");
      }
    } finally {
      setUploadingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    success("Successfully signed out.");
    await signOut();
    router.push("/auth/login");
  };

  const handleShare = () => {
    if (typeof window === "undefined" || !user?.username) return;
    const url = `${window.location.origin}/u/${user.username}`;
    navigator.clipboard.writeText(url);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  };

  if (!isLoaded) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="w-28 h-28 bg-white/5" />
        <div className="h-3 w-36 bg-white/5" />
        <div className="h-3 w-52 bg-white/5" />
        <div className="h-3 w-44 bg-white/5" />
      </div>
    );
  }

  if (!user) return null;

  const email = user.primaryEmailAddress?.emailAddress ?? "";
  const displayName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.username ||
    "Operator";

  return (
    <>
      {verification && (
        <ReverificationModal
          level={verification.level}
          onComplete={() => {
            verification.complete();
            setVerification(null);
          }}
          onCancel={() => {
            verification.cancel();
            setVerification(null);
          }}
        />
      )}

      <div className="flex flex-col gap-8 w-full">
        <div className="flex items-center gap-2 border border-white/10 bg-white/3 px-4 py-1.5 backdrop-blur-sm self-start">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] tracking-[0.35em] uppercase font-mono text-white/50">
            Operator Profile
          </span>
        </div>

        <div className="flex items-start gap-6">
          <div
            className={`relative shrink-0 ${editing && !uploadingImage ? "group cursor-pointer" : "cursor-default"}`}
            onClick={() =>
              editing && !uploadingImage && imageInputRef.current?.click()
            }
          >
            <div className="w-28 h-28 border border-white/15 overflow-hidden relative">
              {user.imageUrl ? (
                <Image
                  src={user.imageUrl}
                  alt={displayName}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-white/5 flex items-center justify-center font-mono font-black text-4xl text-white/30">
                  {displayName[0]?.toUpperCase()}
                </div>
              )}
            </div>

            {uploadingImage ? (
              <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-1">
                <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-emerald-400">
                  Uploading
                </span>
                <span className="w-6 h-px bg-emerald-400/50 animate-pulse" />
              </div>
            ) : (
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/65 transition-all duration-200 flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M7 1v8M3 5l4-4 4 4M1 11h12"
                    stroke="white"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="font-mono text-[8px] tracking-[0.25em] uppercase text-white/80">
                  Change
                </span>
              </div>
            )}

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <div className="flex flex-col gap-1.5 pt-1 min-w-0">
            <p className="font-mono font-black text-xl uppercase tracking-tight text-white leading-tight">
              {displayName}
            </p>
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/35 truncate">
              {email}
            </p>
            {user.username && (
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/20">
                @{user.username}
              </p>
            )}
          </div>
        </div>

        {editing ? (
          <div className="flex flex-col gap-4 w-full">
            {(["firstName", "lastName", "username"] as const).map((key) => (
              <div key={key} className="flex flex-col gap-1.5">
                <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
                  {key === "firstName"
                    ? "First Name"
                    : key === "lastName"
                      ? "Last Name"
                      : "Username"}
                </label>
                <input
                  value={form[key]}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, [key]: e.target.value }))
                  }
                  className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/25 focus:outline-none focus:border-white/50 transition-colors duration-200"
                />
              </div>
            ))}

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/30">
                Email
              </label>
              <input
                value={email}
                disabled
                className="w-full bg-transparent border border-white/6 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white/20 cursor-not-allowed"
              />
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/15">
                Email cannot be changed
              </span>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="group relative flex items-center justify-center flex-1 py-3 bg-white text-black font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100 disabled:opacity-40"
              >
                <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                onClick={() => setEditing(false)}
                disabled={saving}
                className="group relative flex items-center justify-center flex-1 py-3 border border-white/20 text-white font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:border-white/60 hover:bg-white/5 disabled:opacity-40"
              >
                <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/20 group-hover:bg-white/60 transition-colors" />
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 w-full">
            <div className="grid grid-cols-2 gap-5">
              {[
                { label: "First Name", value: user.firstName },
                { label: "Last Name", value: user.lastName },
                { label: "Username", value: user.username },
                { label: "Email", value: email },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-1">
                  <span className="font-mono text-[9px] tracking-[0.4em] uppercase text-white/25">
                    {label}
                  </span>
                  <span className="font-mono text-xs tracking-widest text-white/65 truncate">
                    {value || "—"}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <button
                onClick={startEditing}
                className="group relative flex items-center justify-center w-full py-3 border border-white/20 text-white font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:border-white/60 hover:bg-white/5"
              >
                <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/20 group-hover:bg-white/60 transition-colors" />
                Edit Profile
              </button>
              <button
                onClick={handleShare}
                className="group relative flex items-center justify-center w-full py-3 border border-white/20 text-white font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:border-white/60 hover:bg-white/5"
              >
                <span className="absolute bottom-0 left-0 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 bg-white/20 group-hover:bg-white/60 transition-colors" />
                <div className="flex items-center gap-2">
                  {hasCopied ? <Check size={12} /> : <Share2 size={12} />}
                  {hasCopied ? "Copied Link" : "Share Profile"}
                </div>
              </button>
              <button
                onClick={handleSignOut}
                disabled={signingOut}
                className="group relative flex items-center justify-center w-full py-3 border border-red-900/40 text-red-400/60 font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:border-red-500/60 hover:text-red-400 hover:bg-red-950/20 disabled:opacity-40"
              >
                <span className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-red-900/40 group-hover:bg-red-500/60 transition-colors" />
                {signingOut ? "Signing Out..." : "Sign Out"}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
