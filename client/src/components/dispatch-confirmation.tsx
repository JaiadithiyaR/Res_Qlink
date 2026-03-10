import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight, Home } from 'lucide-react';
import { useLocation } from 'wouter';
import { DispatchTracker } from '@/components/dispatch-tracker';
import { type DispatchResult } from '@/lib/dispatch-engine';

interface DispatchConfirmationProps {
  incidentId: number;
  dispatchResult: DispatchResult;
  serviceName: string;
  serviceNumber: string;
}

export function DispatchConfirmation({
  incidentId,
  dispatchResult,
  serviceName,
  serviceNumber,
}: DispatchConfirmationProps) {
  const [, setLocation] = useLocation();

  const handleViewIncident = () => {
    setLocation(`/incidents/${incidentId}`);
  };

  const handleBackHome = () => {
    setLocation('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/50 p-4">
      <div className="max-w-2xl mx-auto space-y-6 py-8">
        {/* Success Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-4"
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-16 h-16 mx-auto"
          >
            <div className="w-full h-full rounded-full bg-green-500/20 border-2 border-green-500/50 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
            </div>
          </motion.div>

          <div>
            <h1 className="font-display text-3xl font-bold mb-2">Emergency Request Submitted</h1>
            <p className="text-muted-foreground">
              Your incident #<span className="font-mono font-semibold text-foreground">{incidentId}</span> has been
              registered and automatically dispatched.
            </p>
          </div>
        </motion.div>

        {/* Service Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-4 rounded-lg bg-background/50 border border-border/50 space-y-3"
        >
          <h3 className="font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            Service Information
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Service Type</p>
              <p className="font-semibold">{serviceName}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Emergency Number</p>
              <p className="font-mono font-bold text-lg">{serviceNumber}</p>
            </div>
          </div>
        </motion.div>

        {/* Dispatch Tracker */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <DispatchTracker
            dispatchResult={dispatchResult}
            incidentStatus="assigned"
            onStatusUpdate={() => {}}
          />
        </motion.div>

        {/* Important Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20"
        >
          <h4 className="font-semibold text-blue-300 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-blue-400" />
            Important Information
          </h4>
          <ul className="space-y-2 text-sm text-blue-200/80">
            <li className="flex items-start gap-2">
              <span className="text-blue-400 mt-1">•</span>
              <span>Keep your phone available for responses from the emergency team</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400 mt-1">•</span>
              <span>
                If the situation worsens, call the emergency number directly: <span className="font-bold">{serviceNumber}</span>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400 mt-1">•</span>
              <span>The estimated arrival time assumes current traffic conditions</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400 mt-1">•</span>
              <span>Follow operator instructions for your safety</span>
            </li>
          </ul>
        </motion.div>

        {/* Real-Time Updates */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-3 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20"
        >
          <h4 className="font-semibold text-amber-300 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-amber-400" />
            Real-Time Tracking
          </h4>
          <p className="text-sm text-amber-200/80">
            You can track the emergency team's location and view live updates. Check your incident details below.
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4"
        >
          <button
            onClick={handleViewIncident}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 font-semibold transition-all shadow-lg"
          >
            View Incident Details
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={handleBackHome}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-background hover:bg-background/80 text-foreground border border-border font-semibold transition-all"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </button>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center text-xs text-muted-foreground pt-4 border-t border-border/50"
        >
          Incident ID: <span className="font-mono">{incidentId}</span> • Timestamp:{' '}
          <span className="font-mono">{new Date().toLocaleTimeString()}</span>
        </motion.p>
      </div>
    </div>
  );
}
