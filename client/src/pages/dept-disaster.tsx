import { useIncidents } from "@/hooks/use-incidents";
import { SeverityBadge } from "@/components/severity-badge";
import { Link } from "wouter";
import { AlertCircle, MapPin, Clock, CloudLightning, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

export default function DisasterManagementDashboard() {
  const { data: allIncidents, isLoading } = useIncidents();

  // Filter for disaster management incidents only
  const disasterIncidents = allIncidents?.filter(i => i.serviceType === 'disaster') || [];
  const openIncidents = disasterIncidents.filter(i => i.status === 'open' || i.status === 'assigned');
  const inProgressIncidents = disasterIncidents.filter(i => i.status === 'in_progress');
  const resolvedToday = disasterIncidents.filter(i => {
    if (!i.resolvedAt) return false;
    const today = new Date();
    const resolved = new Date(i.resolvedAt);
    return resolved.toDateString() === today.toDateString();
  });

  const highPriorityIncidents = disasterIncidents
    .filter(i => i.status !== 'resolved' && i.status !== 'closed')
    .filter(i => i.severity === 'critical' || i.severity === 'high')
    .sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return (severityOrder[b.severity as keyof typeof severityOrder] || 0) - 
             (severityOrder[a.severity as keyof typeof severityOrder] || 0);
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center">
            <CloudLightning className="w-8 h-8 mr-3 text-purple-500" />
            Disaster Management Dashboard
          </h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">Emergency: 1070 | Natural Disaster Response & Coordination</p>
        </div>

      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active Disasters", value: openIncidents.length, icon: AlertCircle, color: "text-amber-500", bg: "bg-amber-500/10" },
          { label: "Response Teams", value: inProgressIncidents.length, icon: Clock, color: "text-purple-500", bg: "bg-purple-500/10" },
          { label: "Resolved Today", value: resolvedToday.length, icon: CloudLightning, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { label: "Critical Zones", value: highPriorityIncidents.length, icon: AlertCircle, color: "text-destructive", bg: "bg-destructive/10" },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`glass-panel rounded-xl p-5 relative overflow-hidden group ${stat.bg}`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-muted-foreground">{stat.label}</span>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div className="text-3xl font-display font-bold">{stat.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Critical Disaster Zones */}
      {highPriorityIncidents.length > 0 && (
        <div className="glass-panel rounded-xl p-5 border-l-4 border-purple-500">
          <h2 className="text-xl font-display font-semibold text-purple-500 flex items-center mb-4">
            <AlertCircle className="w-5 h-5 mr-2 animate-pulse" />
            Critical Disaster Zones ({highPriorityIncidents.length})
          </h2>
          <div className="space-y-3">
            {highPriorityIncidents.slice(0, 3).map((incident) => (
              <Link 
                key={incident.id}
                href={`/incidents/${incident.id}`}
                className="block p-4 rounded-lg bg-background border border-purple-500/30 hover:border-purple-500 hover:bg-purple-500/5 transition-all"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <SeverityBadge severity={incident.severity || 'medium'} />
                      <span className="text-xs font-mono text-muted-foreground">#{incident.id}</span>
                    </div>
                    <h3 className="font-semibold text-foreground">{incident.title}</h3>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {incident.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {formatDistanceToNow(new Date(incident.createdAt!), { addSuffix: true })}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* All Disaster Incidents */}
      <div className="glass-panel rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-display font-semibold">All Disaster Incidents</h2>
          <span className="text-sm text-muted-foreground font-mono">Total: {disasterIncidents.length}</span>
        </div>
        
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground font-mono text-sm animate-pulse">Loading disaster reports...</div>
        ) : disasterIncidents.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground font-mono text-sm">No disaster incidents reported yet.</div>
        ) : (
          <div className="space-y-3">
            {disasterIncidents.map((incident, idx) => (
              <motion.div
                key={incident.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link 
                  href={`/incidents/${incident.id}`}
                  className="block p-4 rounded-lg bg-background border border-border/50 hover:border-border hover:bg-white/5 transition-all group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <SeverityBadge severity={incident.severity || 'medium'} />
                        <span className={`px-2 py-1 rounded text-xs font-mono ${
                          incident.status === 'open' ? 'bg-amber-500/20 text-amber-500' :
                          incident.status === 'assigned' ? 'bg-blue-500/20 text-blue-500' :
                          incident.status === 'in_progress' ? 'bg-purple-500/20 text-purple-500' :
                          incident.status === 'resolved' ? 'bg-emerald-500/20 text-emerald-500' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {incident.status?.toUpperCase()}
                        </span>
                        <span className="text-xs font-mono text-muted-foreground">#{incident.id}</span>
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">{incident.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-1">{incident.description}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {incident.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatDistanceToNow(new Date(incident.createdAt!), { addSuffix: true })}
                    </span>
                    {incident.lat && incident.lng && (
                      <span className="text-xs font-mono">
                        📍 {incident.lat.toFixed(4)}, {incident.lng.toFixed(4)}
                      </span>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
