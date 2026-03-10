import { AlertCircle, Clock } from "lucide-react";
import { useIncidents, useDispatchAssignment } from "@/hooks/use-incidents";

export function SidebarMyRequest() {
  const { data: incidents } = useIncidents();
  const sorted = (incidents || [])
    .slice()
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  const latest = sorted[0];

  const { data, isLoading } = useDispatchAssignment(latest?.id || 0);
  const etaMinutes = data?.assignment?.etaMinutes;
  const status = data?.incident?.status || latest?.status || "open";

  if (!latest) {
    return (
      <div className="mt-4 rounded-lg border border-border/50 bg-background/40 p-3">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">My Request</p>
        <p className="text-sm font-semibold">No active request</p>
        <p className="text-xs text-muted-foreground mt-1">Submit a request to see ETA.</p>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-lg border border-border/50 bg-background/40 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">My Request</p>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary">
          {status.replace("_", " ")}
        </span>
      </div>
      <p className="text-sm font-semibold truncate">{latest.title}</p>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Clock className="w-3 h-3 text-primary" />
        <span>
          {isLoading ? "Checking ETA..." : etaMinutes ? `${etaMinutes} mins ETA` : "ETA pending"}
        </span>
      </div>
      {!etaMinutes && !isLoading && (
        <div className="flex items-center gap-2 text-[11px] text-amber-300">
          <AlertCircle className="w-3 h-3" />
          Assigning nearest station
        </div>
      )}
    </div>
  );
}
