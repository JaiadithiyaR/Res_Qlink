import { useIncidents } from "@/hooks/use-incidents";
import { useAnalyticsMetrics } from "@/hooks/use-analytics";
import { MockRadarMap } from "@/components/mock-radar-map";
import { SeverityBadge } from "@/components/severity-badge";
import { Link } from "wouter";
import { AlertCircle, Clock, CheckCircle2, ChevronRight, ShieldAlert } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: incidents, isLoading: incidentsLoading } = useIncidents();
  const { data: metrics } = useAnalyticsMetrics();

  const priorityQueue = incidents
    ?.filter(i => i.status === 'open')
    .sort((a, b) => {
      // Sort by urgency level (high to low), then by date
      if (a.urgencyLevel && b.urgencyLevel && a.urgencyLevel !== b.urgencyLevel) {
        return b.urgencyLevel - a.urgencyLevel;
      }
      return new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime();
    })
    .slice(0, 5) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Command Dashboard</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">Live grid overview and priority incidents</p>
        </div>
        <Link 
          href="/incidents/new"
          className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium shadow-[0_0_15px_-3px_hsl(var(--primary))] transition-all"
        >
          + Report Incident
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active Open", value: metrics?.openIncidents || 0, icon: AlertCircle, color: "text-destructive" },
          { label: "Dispatched", value: metrics?.dispatchedIncidents || 0, icon: Clock, color: "text-amber-500" },
          { label: "Resolved Today", value: metrics?.resolvedIncidents || 0, icon: CheckCircle2, color: "text-emerald-500" },
          { label: "Avg Response", value: `${metrics?.avgResponseTime ? Math.round(metrics.avgResponseTime) : 0}m`, icon: Clock, color: "text-primary" },
        ].map((stat, i) => (
          <div key={i} className="glass-panel rounded-xl p-5 relative overflow-hidden group">
            <div className={`absolute -right-6 -top-6 w-24 h-24 bg-current opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500 ${stat.color}`} />
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-muted-foreground">{stat.label}</span>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div className="text-3xl font-display font-bold">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Radar Map */}
        <div className="lg:col-span-2 flex flex-col space-y-4">
          <h2 className="text-xl font-display font-semibold flex items-center">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse mr-2" />
            Live Sector Map
          </h2>
          <div className="flex-1 min-h-[450px]">
            <MockRadarMap />
          </div>
        </div>

        {/* Priority Queue */}
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-semibold text-destructive flex items-center">
              <ShieldAlert className="w-5 h-5 mr-2" />
              Priority Triage
            </h2>
            <Link href="/incidents" className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center">
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          <div className="glass-panel rounded-xl flex-1 p-1 overflow-hidden flex flex-col">
            {incidentsLoading ? (
              <div className="p-8 text-center text-muted-foreground font-mono text-sm animate-pulse">Scanning frequencies...</div>
            ) : priorityQueue.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground font-mono text-sm">No critical incidents pending.</div>
            ) : (
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {priorityQueue.map((incident, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    key={incident.id} 
                  >
                    <Link 
                      href={`/incidents/${incident.id}`}
                      className="block p-4 rounded-lg bg-background border border-border/50 hover:border-border hover:bg-white/5 transition-all group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <SeverityBadge severity={incident.severity} />
                        <span className="text-xs font-mono text-muted-foreground">
                          {formatDistanceToNow(new Date(incident.createdAt!), { addSuffix: true })}
                        </span>
                      </div>
                      <h3 className="font-semibold text-sm mb-1 group-hover:text-primary transition-colors line-clamp-1">{incident.title}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-1 mb-2">{incident.location}</p>
                      
                      {incident.urgencyLevel && (
                        <div className="flex gap-1 mt-2">
                          {[1,2,3,4,5].map(level => (
                            <div 
                              key={level} 
                              className={`h-1 flex-1 rounded-full ${level <= incident.urgencyLevel! ? (incident.urgencyLevel! >= 4 ? 'bg-destructive' : 'bg-primary') : 'bg-secondary'}`} 
                            />
                          ))}
                        </div>
                      )}
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
