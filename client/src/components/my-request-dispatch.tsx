import { useMemo } from "react";
import { Clock, MapPin, AlertCircle } from "lucide-react";
import { useDispatchAssignment } from "@/hooks/use-incidents";

interface MyRequestDispatchProps {
  incidentId?: number;
  serviceLabel?: string;
}

export function MyRequestDispatch({ incidentId, serviceLabel }: MyRequestDispatchProps) {
  const { data, isLoading, error } = useDispatchAssignment(incidentId || 0);

  const stationName = data?.station?.stationName;
  const etaMinutes = data?.assignment?.etaMinutes;
  const status = data?.incident?.status || "open";
  const message = data?.assignment?.message || data?.incident?.dispatchMessage;
  const isEscalated = status === "escalated" || (!data?.assignment && data?.incident);

  const statusLabel = useMemo(() => {
    return status.replace("_", " ");
  }, [status]);

  if (!incidentId) {
    return (
      <div className="rounded-xl border border-border/50 bg-background/50 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">My Request</p>
            <p className="text-lg font-semibold">No active request</p>
          </div>
          <span className="text-xs font-mono px-2 py-1 rounded bg-muted/30 text-muted-foreground">
            Idle
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Submit a new request to see dispatch status and ETA here.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/50 bg-background/50 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">My Request</p>
          <p className="text-lg font-semibold">{serviceLabel || "Emergency"}</p>
        </div>
        <span className="text-xs font-mono px-2 py-1 rounded bg-primary/10 text-primary">
          {statusLabel}
        </span>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Checking nearest station and ETA...</p>
      )}

      {error && (
        <div className="text-sm text-amber-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          Dispatch data is loading. Please check again in a moment.
        </div>
      )}

      {!isLoading && !error && (
        <>
          {isEscalated && !stationName ? (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm">
              <p>Request requires regional coordination. Your request has been escalated to the regional control center for better response coordination.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">Station:</span>
                <span className="font-medium text-foreground">
                  {stationName || "Assigning..."}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">ETA:</span>
                <span className="font-medium text-foreground">
                  {etaMinutes ? `${etaMinutes} mins` : "Calculating..."}
                </span>
              </div>
            </div>
          )}
        </>
      )}

      {message && (
        <p className="text-xs text-muted-foreground border-t border-border/50 pt-2">
          {message}
        </p>
      )}
    </div>
  );
}
