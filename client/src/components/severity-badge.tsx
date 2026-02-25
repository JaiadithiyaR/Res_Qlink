import { clsx } from "clsx";

interface SeverityBadgeProps {
  severity?: string | null;
  status?: string;
  className?: string;
}

export function SeverityBadge({ severity, status, className }: SeverityBadgeProps) {
  if (status && !severity) {
    const statusConfig: Record<string, string> = {
      open: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      dispatched: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      resolved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    };
    
    return (
      <span className={clsx(
        "px-2.5 py-0.5 rounded-full text-xs font-medium border uppercase tracking-wider font-mono",
        statusConfig[status] || "bg-gray-500/10 text-gray-400 border-gray-500/20",
        className
      )}>
        {status}
      </span>
    );
  }

  const config: Record<string, { class: string, glow: string }> = {
    critical: { class: "bg-destructive/10 text-destructive border-destructive/30", glow: "glow-critical" },
    high: { class: "bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/30", glow: "glow-high" },
    medium: { class: "bg-[#eab308]/10 text-[#eab308] border-[#eab308]/30", glow: "" },
    low: { class: "bg-primary/10 text-primary border-primary/30", glow: "" },
  };

  const normalized = severity?.toLowerCase() || 'low';
  const style = config[normalized] || config.low;

  return (
    <span className={clsx(
      "px-2.5 py-0.5 rounded-full text-xs font-medium border uppercase tracking-wider font-mono shadow-sm",
      style.class,
      style.glow,
      className
    )}>
      {severity || 'UNKNOWN'}
    </span>
  );
}
