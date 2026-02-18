import { cn } from "@/lib/utils";

interface SecondaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

export function SecondaryButton({
  label,
  className,
  ...props
}: SecondaryButtonProps) {
  return (
    <button
      {...props}
      className={cn(
        "group relative flex items-center justify-center px-10 py-3.5 border border-white/20 text-white font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:border-white/60 hover:bg-white/5 active:bg-white/10 cursor-pointer",
        className,
      )}
    >
      <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/20 transition-colors group-hover:bg-white/60" />
      {label}
    </button>
  );
}
