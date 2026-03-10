import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  MapPin,
  Truck,
  CheckCircle,
  CheckCircle2,
  Clock,
  Shield,
  Phone,
} from "lucide-react";
import { useDispatchAssignment } from "@/hooks/use-incidents";

interface IntelligentDispatchProps {
  incidentId: number;
  serviceName: string;
  serviceNumber: string;
}

const STATUS_FLOW = [
  { status: "open", label: "Open" },
  { status: "assigned", label: "Assigned" },
  { status: "en_route", label: "En Route" },
  { status: "arrived", label: "Arrived" },
  { status: "resolved", label: "Resolved" },
] as const;

const STATUS_ICONS: Record<string, React.ReactNode> = {
  open: <AlertCircle className="w-5 h-5" />,
  assigned: <MapPin className="w-5 h-5" />,
  en_route: <Truck className="w-5 h-5" />,
  arrived: <CheckCircle className="w-5 h-5" />,
  resolved: <CheckCircle2 className="w-5 h-5" />,
};

export function IntelligentDispatch({
  incidentId,
  serviceName,
  serviceNumber,
}: IntelligentDispatchProps) {
  const { data, isLoading, error } = useDispatchAssignment(incidentId);

  const incidentStatus = data?.incident?.status || "open";
  const assignment = data?.assignment || null;
  const station = data?.station || null;

  const currentIndex = useMemo(() => {
    const idx = STATUS_FLOW.findIndex(item => item.status === incidentStatus);
    return idx >= 0 ? idx : 0;
  }, [incidentStatus]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl p-6 bg-background/50 border border-border/50 space-y-4"
      >
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold">Intelligent Dispatch Active</h2>
            <p className="text-muted-foreground text-sm">
              Nearest response unit is being assigned automatically based on your location.
            </p>
          </div>
        </div>

        {isLoading && (
          <p className="text-sm text-muted-foreground">Calculating nearest station and ETA...</p>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
            Dispatch error. Escalating to regional control.
          </div>
        )}

        {!isLoading && !error && station && assignment && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-background border border-border/50 space-y-2">
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Assigned Station</p>
              <p className="font-semibold text-foreground">{station.stationName}</p>
              <p className="text-xs text-muted-foreground">Station ID: {station.stationId}</p>
            </div>

            <div className="p-4 rounded-lg bg-background border border-border/50 space-y-2">
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">ETA</p>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-lg font-bold text-foreground">{assignment.etaMinutes} mins</span>
              </div>
              <p className="text-xs text-muted-foreground italic">
                Actual arrival time may vary due to traffic conditions.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-background border border-border/50 space-y-2">
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Distance</p>
              <p className="text-lg font-bold text-foreground">{assignment.distanceKm} km away</p>
            </div>

            <div className="p-4 rounded-lg bg-background border border-border/50 space-y-2">
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Contact</p>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                <span className="font-mono font-semibold">{serviceNumber}</span>
              </div>
            </div>
          </div>
        )}

        {!isLoading && !error && !station && (
          <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
            No nearby station available. Escalating to regional control.
          </div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl p-6 bg-background/50 border border-border/50 space-y-4"
      >
        <h3 className="font-semibold text-lg">Current Status</h3>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 text-primary">
            {STATUS_ICONS[incidentStatus] || STATUS_ICONS.open}
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Service Type</p>
            <p className="font-semibold">{serviceName}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-sm text-muted-foreground">Status</p>
            <p className="font-semibold text-primary">{incidentStatus.replace("_", " ")}</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            {STATUS_FLOW.map((step, idx) => (
              <div key={step.status} className="flex-1 flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                    idx <= currentIndex
                      ? "border-primary text-primary bg-primary/10"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {idx + 1}
                </div>
                <span className="text-xs text-muted-foreground mt-2">
                  {step.label}
                </span>
              </div>
            ))}
          </div>
          <div className="w-full h-2 rounded-full bg-border/50 overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${((currentIndex + 1) / STATUS_FLOW.length) * 100}%` }}
            />
          </div>
        </div>

        {assignment?.message && (
          <div className="p-3 rounded-lg bg-background border border-border/50 text-sm text-muted-foreground">
            {assignment.message}
          </div>
        )}
      </motion.div>
    </div>
  );
}
