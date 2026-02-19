"use client";

import { api } from "@/convex/_generated/api";
import { useViewTracking } from "@/lib/hooks/useViewTracking";
import { useQuery } from "convex/react";
import { ArrowLeft, Compass, Eye, User } from "lucide-react";
import Link from "next/link";
import ExploreCard from "../explore/ExploreCard";

export default function ProfileClient({ username }: { username: string }) {
  const user = useQuery(api.users.getByUsername, { username });
  const blogs = useQuery(
    api.blogs.listPublicByAuthorId,
    user ? { authorId: user._id } : "skip",
  );

  useViewTracking(user?._id, "profile");

  const viewCount = useQuery(
    api.views.getProfileViews,
    user ? { userId: user._id } : "skip",
  );

  if (user === undefined) {
    return <ProfileSkeleton />;
  }

  if (user === null) {
    return <ProfileNotFound />;
  }

  const displayName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.username ||
    "Anonymous";

  const exploreBlogs =
    blogs?.map((b) => ({
      ...b,
      authorName: displayName,
      authorUsername: user.username || null,
      tags: b.tags || [],
      readingTimeMinutes: b.readingTimeMinutes || 0,
      content: b.content || "",
      _id: b._id,
    })) || [];

  return (
    <main className="relative min-h-screen bg-[#080808] text-white selection:bg-white selection:text-black">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-white/2.5 blur-[120px]" />
        <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 lg:px-8 pt-12 pb-24">
        <div className="flex items-center gap-4 mb-16">
          <Link
            href="/"
            className="flex items-center gap-2 text-white/35 hover:text-white/70 transition-colors duration-200"
          >
            <ArrowLeft size={12} />
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase">
              Home
            </span>
          </Link>
        </div>

        <div className="flex flex-col md:flex-row items-start justify-between gap-12 mb-20 border-b border-white/6 pb-12">
          <div className="flex items-start gap-8">
            <div className="w-24 h-24 border border-white/10 overflow-hidden bg-white/3">
              {user.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.imageUrl}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User size={32} className="text-white/20" />
                </div>
              )}
            </div>
            <div className="flex flex-col gap-3 pt-1">
              <h1 className="font-mono font-black text-3xl uppercase tracking-tight leading-none">
                {displayName}
              </h1>
              {user.username && (
                <p className="font-mono text-xs tracking-[0.2em] text-white/40 uppercase">
                  @{user.username}
                </p>
              )}
              <div className="flex items-center gap-6 mt-2">
                <div className="flex items-center gap-2">
                  <Eye size={12} className="text-white/30" />
                  <span className="font-mono text-[10px] tracking-[0.2em] text-white/30 uppercase">
                    {viewCount ?? 0} Profile Views
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-4">
            <div className="h-px bg-white/10 flex-1" />
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/30">
              Published Dispatches
            </span>
            <div className="h-px bg-white/10 flex-1" />
          </div>

          {blogs === undefined ? (
            <div className="text-center py-20 font-mono text-[10px] uppercase text-white/20 tracking-widest">
              Loading dispatches...
            </div>
          ) : blogs.length === 0 ? (
            <div className="text-center py-20 flex flex-col items-center gap-4">
              <Compass size={24} className="text-white/10" strokeWidth={1} />
              <p className="font-mono text-[10px] uppercase text-white/20 tracking-widest">
                No signals detected
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5 border border-white/5">
              {exploreBlogs.map((blog, i) => (
                <ExploreCard key={blog._id} blog={blog} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-16 h-16 bg-white/5 rounded-full" />
        <div className="h-4 w-32 bg-white/5" />
      </div>
    </div>
  );
}

function ProfileNotFound() {
  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col items-center justify-center gap-6">
      <div className="w-16 h-16 border border-white/8 flex items-center justify-center">
        <User size={20} className="text-white/15" strokeWidth={1.5} />
      </div>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="font-mono font-black text-sm tracking-[0.2em] uppercase text-white/30">
          User Not Found
        </h1>
        <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-white/18">
          This identity does not exist on the network.
        </p>
      </div>
      <Link
        href="/"
        className="group relative flex items-center gap-2 px-5 py-3 border border-white/12 text-white/30 hover:border-white/30 hover:text-white/60 font-mono text-[9px] tracking-[0.25em] uppercase transition-all duration-200"
      >
        <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/12 group-hover:bg-white/35 transition-colors" />
        <ArrowLeft size={11} />
        Back to Home
      </Link>
    </div>
  );
}
