interface StatItem {
  value: string;
  label: string;
}

interface StatsRowProps {
  stats: StatItem[];
}

export function StatsRow({ stats }: StatsRowProps) {
  return (
    <div className="flex items-center gap-8 border-t border-white/5 pt-8">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col items-center gap-1">
          <span className="font-mono font-black text-lg text-white/80">
            {stat.value}
          </span>
          <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/25">
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
}
