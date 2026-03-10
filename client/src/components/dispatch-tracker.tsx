import { motion } from 'framer-motion';
import {
  AlertCircle,
  MapPin,
  Truck,
  CheckCircle,
  CheckCircle2,
  Clock,
  Phone,
  Navigation2,
  ArrowRight,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DISPATCH_STATUS_FLOW, getStatusIndex, type DispatchResult } from '@/lib/dispatch-engine';

interface DispatchTrackerProps {
  dispatchResult: DispatchResult;
  incidentStatus: string;
  onStatusUpdate?: (newStatus: string) => void;
}

const statusIcons: Record<string, React.ReactNode> = {
  open: <AlertCircle className="w-5 h-5" />,
  assigned: <MapPin className="w-5 h-5" />,
  en_route: <Truck className="w-5 h-5" />,
  arrived: <CheckCircle className="w-5 h-5" />,
  resolved: <CheckCircle2 className="w-5 h-5" />,
};

const statusColors: Record<string, string> = {
  open: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  assigned: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  en_route: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  arrived: 'text-green-400 bg-green-500/10 border-green-500/20',
  resolved: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
};

const statusColorsFull: Record<string, string> = {
  open: 'bg-yellow-500/20 border-yellow-500/50',
  assigned: 'bg-blue-500/20 border-blue-500/50',
  en_route: 'bg-orange-500/20 border-orange-500/50',
  arrived: 'bg-green-500/20 border-green-500/50',
  resolved: 'bg-emerald-500/20 border-emerald-500/50',
};

export function DispatchTracker({
  dispatchResult,
  incidentStatus,
  onStatusUpdate,
}: DispatchTrackerProps) {
  const [displayedStatus, setDisplayedStatus] = useState(incidentStatus);
  const currentStatusIndex = getStatusIndex(displayedStatus);
  const progress = ((currentStatusIndex + 1) / DISPATCH_STATUS_FLOW.length) * 100;

  useEffect(() => {
    setDisplayedStatus(incidentStatus);
  }, [incidentStatus]);

  if (!dispatchResult.success || !dispatchResult.station) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl p-6 bg-red-500/10 border border-red-500/20 space-y-3"
      >
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <h3 className="font-semibold text-red-300">Dispatch Status</h3>
        </div>
        <p className="text-sm text-red-200/80">{dispatchResult.error || dispatchResult.message}</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl p-6 border space-y-6 ${statusColorsFull[displayedStatus]}`}
    >
      {/* Header */}
      <div>
        <h3 className="font-display font-bold text-lg mb-2">Response Team Dispatched</h3>
        <p className="text-sm text-muted-foreground">{dispatchResult.message}</p>
      </div>

      {/* Station Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-lg bg-background/50 border border-border/50">
        <div className="space-y-1">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            Assigned Station
          </p>
          <p className="font-semibold text-foreground">{dispatchResult.station.name}</p>
          <p className="text-xs text-muted-foreground">{dispatchResult.station.location_name}</p>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            Contact
          </p>
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-primary" />
            <p className="font-mono font-semibold">{dispatchResult.station.phone}</p>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            Distance
          </p>
          <div className="flex items-center gap-2">
            <Navigation2 className="w-4 h-4 text-primary" />
            <p className="font-semibold">{dispatchResult.distance_km} km away</p>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            Estimated Arrival
          </p>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <p className="font-bold text-lg">{dispatchResult.eta_minutes} mins</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground italic">
        ℹ️ Actual arrival time may vary due to traffic conditions and real-time route optimization.
      </p>

      {/* Progress Tracker */}
      <div className="space-y-4">
        <h4 className="font-semibold text-sm">Incident Progress</h4>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            {DISPATCH_STATUS_FLOW.map((item, idx) => (
              <div
                key={item.status}
                className="relative flex flex-col items-center flex-1"
              >
                {/* Connector line */}
                {idx < DISPATCH_STATUS_FLOW.length - 1 && (
                  <div
                    className={`absolute left-1/2 top-5 w-1/2 h-1 ${
                      idx < currentStatusIndex
                        ? 'bg-green-500'
                        : idx === currentStatusIndex
                        ? 'bg-primary'
                        : 'bg-border'
                    }`}
                    style={{ transform: 'translateX(0)' }}
                  />
                )}

                {/* Status indicator */}
                <motion.div
                  animate={{
                    scale: idx === currentStatusIndex ? 1.2 : 1,
                  }}
                  className={`relative z-10 p-3 rounded-full border-2 ${
                    idx < currentStatusIndex
                      ? 'bg-green-500/20 border-green-500 text-green-400'
                      : idx === currentStatusIndex
                      ? 'bg-primary/20 border-primary text-primary'
                      : 'bg-background border-border text-muted-foreground'
                  }`}
                >
                  {statusIcons[item.status]}
                </motion.div>

                {/* Label */}
                <p
                  className={`text-xs font-mono mt-2 text-center ${
                    idx <= currentStatusIndex ? 'text-foreground font-semibold' : 'text-muted-foreground'
                  }`}
                >
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Status Info */}
        <div className="p-3 rounded-lg bg-background/50 border border-border/50 space-y-2">
          <div className="flex items-center gap-2">
            <div className={`px-2 py-1 rounded text-xs font-mono font-semibold ${statusColors[displayedStatus]}`}>
              {displayedStatus.toUpperCase().replace('_', ' ')}
            </div>
            <p className="text-xs text-muted-foreground">Current status</p>
          </div>

          {displayedStatus === 'assigned' && (
            <p className="text-xs text-blue-300">
              ✓ Station notified and preparing for dispatch
            </p>
          )}
          {displayedStatus === 'en_route' && (
            <motion.p
              animate={{ opacity: [0.5, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="text-xs text-orange-300 font-semibold"
            >
              ▪ Response team is currently on the way
            </motion.p>
          )}
          {displayedStatus === 'arrived' && (
            <p className="text-xs text-green-300">
              ✓ Emergency team has arrived at location
            </p>
          )}
          {displayedStatus === 'resolved' && (
            <p className="text-xs text-emerald-300">
              ✓ Incident has been resolved
            </p>
          )}
        </div>
      </div>

      {/* Available Units */}
      <div className="p-3 rounded-lg bg-background/50 border border-border/50">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">
          Resources Deployed
        </p>
        <div className="flex items-center gap-2">
          {Array.from({ length: Math.min(dispatchResult.station.units_available, 3) }).map(
            (_, i) => (
              <motion.div
                key={i}
                animate={{ y: [0, -3, 0] }}
                transition={{ delay: i * 0.1, duration: 1.5, repeat: Infinity }}
                className="p-2 rounded-lg bg-primary/10 border border-primary/30"
              >
                <Truck className="w-4 h-4 text-primary" />
              </motion.div>
            )
          )}
          {dispatchResult.station.units_available > 3 && (
            <p className="text-xs text-muted-foreground font-semibold">
              +{dispatchResult.station.units_available - 3} units available
            </p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border/50">
        <button className="px-4 py-2 rounded-lg bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 transition-all text-sm font-medium flex items-center justify-center gap-2">
          <Phone className="w-4 h-4" />
          Call Station
        </button>
        <button className="px-4 py-2 rounded-lg bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 transition-all text-sm font-medium flex items-center justify-center gap-2">
          <Navigation2 className="w-4 h-4" />
          Track Team
        </button>
      </div>
    </motion.div>
  );
}
