import { useIncidents } from "@/hooks/use-incidents";
import { SeverityBadge } from "@/components/severity-badge";
import { Link } from "wouter";
import { AlertCircle, CheckCircle2, Lock, TrendingUp, Users, Clock, ChevronRight, BarChart3 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

export default function DispatcherDashboard() {
  const { data: incidents } = useIncidents();

  // Categorize incidents by status
  const activeOperations = incidents?.filter(i => ['open', 'assigned', 'in_progress', 'dispatched'].includes(i.status)) || [];
  const completedByDispatcher = incidents?.filter(i => i.status === 'resolved') || [];
  const fullyClosed = incidents?.filter(i => i.status === 'closed') || [];

  const stats = [
    { label: "Active Operations", value: activeOperations.length, icon: AlertCircle, color: "text-amber-500", bgColor: "bg-amber-500/10" },
    { label: "Completed (Pending Approval)", value: completedByDispatcher.length, icon: CheckCircle2, color: "text-emerald-500", bgColor: "bg-emerald-500/10" },
    { label: "Fully Closed", value: fullyClosed.length, icon: Lock, color: "text-slate-500", bgColor: "bg-slate-500/10" },
  ];

  const getStatusBadgeColor = (status: string) => {
    switch(status) {
      case 'open': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'assigned': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'in_progress': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'dispatched': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'resolved': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'closed': return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Dispatcher Portal</h1>
        <p className="text-muted-foreground font-mono text-sm mt-1">Manage incident dispatch and field operations</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel rounded-xl p-5 relative overflow-hidden group"
          >
            <div className={`absolute -right-6 -top-6 w-24 h-24 bg-current opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500 ${stat.color}`} />
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-muted-foreground">{stat.label}</span>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div className="text-3xl font-display font-bold">{stat.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Active Operations */}
      <div className="glass-panel rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-display font-semibold flex items-center">
            <AlertCircle className="w-5 h-5 mr-2 text-amber-500" />
            Active Operations
          </h2>
          <span className="text-sm text-amber-500 font-mono bg-amber-500/10 px-3 py-1 rounded-full">{activeOperations.length} ongoing</span>
        </div>

        <div className="space-y-3">
          {activeOperations.length > 0 ? (
            activeOperations.map((incident) => (
              <Link key={incident.id} href={`/incidents/${incident.id}`} className="block">
                <motion.div 
                  whileHover={{ x: 4 }}
                  className="p-4 bg-background/50 hover:bg-background/80 border border-border/30 hover:border-amber-500/50 rounded-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3 flex-1">
                      <SeverityBadge severity={incident.severity} />
                      <div>
                        <h3 className="font-semibold text-sm">{incident.title}</h3>
                        <p className="text-xs text-muted-foreground">{incident.location}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-mono px-2 py-1 rounded border ${getStatusBadgeColor(incident.status)}`}>
                      {incident.status.charAt(0).toUpperCase() + incident.status.slice(1).replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
                    <span>Urgency: {incident.urgencyLevel}/5</span>
                    <span>{formatDistanceToNow(new Date(incident.createdAt!), { addSuffix: true })}</span>
                  </div>
                </motion.div>
              </Link>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground font-mono">
              No active operations. All caught up!
            </div>
          )}
        </div>
      </div>

      {/* Completed by Dispatcher (Awaiting Approval) */}
      <div className="glass-panel rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-display font-semibold flex items-center">
            <CheckCircle2 className="w-5 h-5 mr-2 text-emerald-500" />
            Completed (Awaiting Supervisor Approval)
          </h2>
          <span className="text-sm text-emerald-500 font-mono bg-emerald-500/10 px-3 py-1 rounded-full">{completedByDispatcher.length} pending</span>
        </div>

        <div className="space-y-3">
          {completedByDispatcher.length > 0 ? (
            completedByDispatcher.map((incident) => (
              <Link key={incident.id} href={`/incidents/${incident.id}`} className="block">
                <motion.div 
                  whileHover={{ x: 4 }}
                  className="p-4 bg-background/50 hover:bg-background/80 border border-border/30 hover:border-emerald-500/50 rounded-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3 flex-1">
                      <SeverityBadge severity={incident.severity} />
                      <div>
                        <h3 className="font-semibold text-sm">{incident.title}</h3>
                        <p className="text-xs text-muted-foreground">{incident.location}</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono px-2 py-1 rounded border bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                      Resolved
                    </span>
                  </div>
                  {incident.resolutionNotes && (
                    <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{incident.resolutionNotes}</p>
                  )}
                  <div className="text-xs text-muted-foreground font-mono">{formatDistanceToNow(new Date(incident.createdAt!), { addSuffix: true })}</div>
                </motion.div>
              </Link>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground font-mono">
              No completed operations awaiting approval.
            </div>
          )}
        </div>
      </div>

      {/* Fully Closed */}
      <div className="glass-panel rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-display font-semibold flex items-center">
            <Lock className="w-5 h-5 mr-2 text-slate-500" />
            Fully Closed
          </h2>
          <span className="text-sm text-slate-500 font-mono bg-slate-500/10 px-3 py-1 rounded-full">{fullyClosed.length} closed</span>
        </div>

        <div className="space-y-3">
          {fullyClosed.length > 0 ? (
            fullyClosed.map((incident) => (
              <Link key={incident.id} href={`/incidents/${incident.id}`} className="block">
                <motion.div 
                  whileHover={{ x: 4 }}
                  className="p-4 bg-background/50 hover:bg-background/80 border border-border/30 hover:border-slate-500/50 rounded-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3 flex-1">
                      <SeverityBadge severity={incident.severity} />
                      <div>
                        <h3 className="font-semibold text-sm">{incident.title}</h3>
                        <p className="text-xs text-muted-foreground">{incident.location}</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono px-2 py-1 rounded border bg-slate-500/20 text-slate-400 border-slate-500/30">
                      Closed
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground font-mono">{formatDistanceToNow(new Date(incident.createdAt!), { addSuffix: true })}</div>
                </motion.div>
              </Link>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground font-mono">
              No closed incidents yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
