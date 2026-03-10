import { useIncidents } from "@/hooks/use-incidents";
import { useAnalyticsMetrics } from "@/hooks/use-analytics";
import { SeverityBadge } from "@/components/severity-badge";
import { Link } from "wouter";
import { AlertCircle, TrendingUp, Users, CheckCircle2, ChevronRight, Eye } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function SupervisorDashboard() {
  const { data: incidents } = useIncidents();
  const { data: metrics } = useAnalyticsMetrics();

  const supervisorStats = [
    { label: "Active Operations", value: (metrics?.openIncidents || 0) + (metrics?.dispatchedIncidents || 0), icon: AlertCircle, color: "text-amber-500" },
    { label: "Team Performance", value: `${metrics?.avgResponseTime ? Math.round(metrics.avgResponseTime) : 0}m`, icon: TrendingUp, color: "text-emerald-500" },
    { label: "Dispatchers", value: 3, icon: Users, color: "text-blue-500" },
    { label: "Resolved", value: metrics?.resolvedIncidents || 0, icon: CheckCircle2, color: "text-primary" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Supervisor Dashboard</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">Team overview and operations monitoring</p>
        </div>
        <Link 
          href="/incidents"
          className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium flex items-center gap-2"
        >
          <Eye className="w-4 h-4" /> View All
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {supervisorStats.map((stat, i) => (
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

      {/* Active Operations & Severity Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Critical & High Priority */}
        <div className="glass-panel rounded-xl p-6">
          <h2 className="text-xl font-display font-semibold mb-4 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2 text-destructive" />
            High Priority Items
          </h2>
          <div className="space-y-3">
            {incidents?.filter(i => i.severity === "critical" || i.severity === "high").slice(0, 4).map((incident) => (
              <Link key={incident.id} href={`/incidents/${incident.id}`} className="block p-3 bg-background/50 hover:bg-background/80 rounded-lg transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <SeverityBadge severity={incident.severity} />
                  <span className="text-xs text-muted-foreground font-mono">{incident.status}</span>
                </div>
                <p className="text-sm font-medium line-clamp-1">{incident.title}</p>
              </Link>
            )) || <p className="text-muted-foreground text-sm">All clear.</p>}
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="glass-panel rounded-xl p-6">
          <h2 className="text-xl font-display font-semibold mb-4">Incident Distribution</h2>
          <div className="space-y-3">
            {metrics?.severityDistribution && Object.entries(metrics.severityDistribution).map(([severity, count]) => (
              <div key={severity} className="flex items-center justify-between">
                <span className="capitalize text-sm text-muted-foreground">{severity}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-background rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all ${
                        severity === "critical" ? "bg-destructive" :
                        severity === "high" ? "bg-amber-500" :
                        severity === "medium" ? "bg-blue-500" :
                        "bg-emerald-500"
                      }`}
                      style={{ width: `${(count as number / (metrics.totalIncidents)) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-mono text-right w-8">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team Activity */}
      <div className="glass-panel rounded-xl p-6">
        <h2 className="text-xl font-display font-semibold mb-4 flex items-center">
          <Users className="w-5 h-5 mr-2" />
          Team Activity
        </h2>
        <div className="text-sm text-muted-foreground font-mono space-y-2">
          <p>✓ Dispatcher Team: 3 active operatives</p>
          <p>✓ Last incident updated: 5 minutes ago</p>
          <p>✓ Average response time: {metrics?.avgResponseTime ? Math.round(metrics.avgResponseTime) : 0} minutes</p>
        </div>
      </div>
    </div>
  );
}
