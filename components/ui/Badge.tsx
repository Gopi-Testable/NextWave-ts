interface BadgeProps {
  label: string;
}

export function Badge({ label }: BadgeProps) {
  return (
    <div className="flex items-center gap-2 border border-white/10 bg-white/[0.03] px-4 py-1.5 backdrop-blur-sm">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
      <span className="text-[10px] tracking-[0.35em] uppercase font-mono text-white/50">
        {label}
      </span>
    </div>
  );
}
