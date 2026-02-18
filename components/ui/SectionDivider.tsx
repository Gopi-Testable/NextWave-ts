interface SectionDividerProps {
  label: string;
}

export function SectionDivider({ label }: SectionDividerProps) {
  return (
    <div className="flex items-center gap-4 w-full max-w-xs">
      <div className="flex-1 h-px bg-white/10" />
      <span className="text-[9px] tracking-[0.4em] uppercase font-mono text-white/30">
        {label}
      </span>
      <div className="flex-1 h-px bg-white/10" />
    </div>
  );
}
