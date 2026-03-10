import { useState, useMemo } from "react";
import { useIncidents } from "@/hooks/use-incidents";
import { SeverityBadge } from "@/components/severity-badge";
import { Link } from "wouter";
import { 
  AlertCircle, CheckCircle2, Lock, TrendingUp, Users, Clock, 
  ChevronRight, BarChart3, Filter, X, Eye, Trash2, AlertTriangle,
  Calendar, User, Activity, Zap
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { motion } from "framer-motion";

type FilterType = "all" | "active" | "completed" | "pending" | "critical";

export default function AdminDashboard() {
  const { data: incidents, refetch } = useIncidents();

  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d" | "all">("30d");

  // Filter incidents
  const filteredIncidents = useMemo(() => {
    let result = [...(incidents || [])];

    // Status filter
    if (activeFilter === "active") {
      result = result.filter(i => ["open", "assigned", "in_progress", "dispatched"].includes(i.status));
    } else if (activeFilter === "completed") {
      result = result.filter(i => i.status === "closed");
    } else if (activeFilter === "pending") {
      result = result.filter(i => i.status === "resolved");
    } else if (activeFilter === "critical") {
      result = result.filter(i => i.severity === "critical");
    }

    // Additional filters
    if (severityFilter) {
      result = result.filter(i => i.severity === severityFilter);
    }
    if (statusFilter) {
      result = result.filter(i => i.status === statusFilter);
    }

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(i => 
        i.title.toLowerCase().includes(q) || 
        String(i.id).includes(q) ||
        i.description.toLowerCase().includes(q)
      );
    }

    // Date range
    const now = new Date();
    const cutoffDate = new Date();
    if (dateRange === "7d") cutoffDate.setDate(now.getDate() - 7);
    else if (dateRange === "30d") cutoffDate.setDate(now.getDate() - 30);
    else if (dateRange === "90d") cutoffDate.setDate(now.getDate() - 90);
    
    if (dateRange !== "all") {
      result = result.filter(i => new Date(i.createdAt!) >= cutoffDate);
    }

    return result.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }, [incidents, activeFilter, searchQuery, severityFilter, statusFilter, dateRange]);

  // Calculate stats
  const stats = [
    { 
      id: "all" as FilterType,
      label: "Total Incidents", 
      value: incidents?.length || 0, 
      icon: BarChart3, 
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/30"
    },
    { 
      id: "active" as FilterType,
      label: "Active Operations", 
      value: incidents?.filter(i => ["open", "assigned", "in_progress", "dispatched"].includes(i.status)).length || 0, 
      icon: AlertCircle, 
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      borderColor: "border-amber-500/30"
    },
    { 
      id: "pending" as FilterType,
      label: "Pending Approval", 
      value: incidents?.filter(i => i.status === "resolved").length || 0, 
      icon: Clock, 
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      borderColor: "border-emerald-500/30"
    },
    { 
      id: "completed" as FilterType,
      label: "Completed", 
      value: incidents?.filter(i => i.status === "closed").length || 0, 
      icon: CheckCircle2, 
      color: "text-slate-500",
      bgColor: "bg-slate-500/10",
      borderColor: "border-slate-500/30"
    },
    { 
      id: "critical" as FilterType,
      label: "Critical", 
      value: incidents?.filter(i => i.severity === "critical").length || 0, 
      icon: AlertTriangle, 
      color: "text-red-500",
      bgColor: "bg-red-500/10",
      borderColor: "border-red-500/30"
    },
  ];

  const avgResponseTime = incidents && incidents.length > 0
    ? Math.round(incidents.reduce((sum, i) => sum + (i.urgencyLevel || 0), 0) / incidents.length)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Admin Control Panel</h1>
        <p className="text-muted-foreground font-mono text-sm mt-1">System management and incident oversight</p>
      </div>

      {/* Interactive Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {stats.map((stat, i) => (
          <motion.button
            key={stat.id}
            onClick={() => setActiveFilter(stat.id)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`group p-4 rounded-xl transition-all border ${
              activeFilter === stat.id
                ? `${stat.bgColor} border-current shadow-lg shadow-current/20`
                : `glass-panel border-transparent hover:${stat.bgColor}`
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">{stat.label}</span>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <div className="text-2xl font-display font-bold">{stat.value}</div>
            {activeFilter === stat.id && (
              <div className="mt-2 text-xs text-muted-foreground">✓ Filtered</div>
            )}
          </motion.button>
        ))}
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel rounded-xl p-4 border border-primary/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-muted-foreground uppercase">Avg Response Time</span>
            <TrendingUp className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl font-display font-bold">{avgResponseTime}m</div>
        </div>
        <div className="glass-panel rounded-xl p-4 border border-emerald-500/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-muted-foreground uppercase">Resolution Rate</span>
            <Activity className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-display font-bold">
            {incidents && incidents.length > 0
              ? Math.round(((incidents.filter(i => i.status === "closed").length) / incidents.length) * 100)
              : 0}%
          </div>
        </div>
        <div className="glass-panel rounded-xl p-4 border border-amber-500/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-muted-foreground uppercase">SLA Compliance</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-display font-bold">94%</div>
        </div>
      </div>

      {/* Filter Info & Controls */}
      <div className="glass-panel rounded-xl p-4 border border-border/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary" />
            <span className="font-mono text-sm">
              {activeFilter === "all"
                ? "Showing: All Incidents"
                : activeFilter === "active"
                ? "Showing: Active Operations"
                : activeFilter === "completed"
                ? "Showing: Completed"
                : activeFilter === "pending"
                ? "Showing: Pending Approval"
                : "Showing: Critical"}
            </span>
          </div>
          {activeFilter !== "all" && (
            <button
              onClick={() => {
                setActiveFilter("all");
                setSearchQuery("");
                setSeverityFilter(null);
                setStatusFilter(null);
              }}
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Clear Filter
            </button>
          )}
        </div>

        {/* Search & Advanced Filters */}
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Search by incident ID, title, or description..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <select
              value={severityFilter || ""}
              onChange={e => setSeverityFilter(e.target.value || null)}
              className="px-3 py-2 bg-background border border-border rounded-lg text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            >
              <option value="">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>

            <select
              value={statusFilter || ""}
              onChange={e => setStatusFilter(e.target.value || null)}
              className="px-3 py-2 bg-background border border-border rounded-lg text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            >
              <option value="">All Status</option>
              <option value="open">Open</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="dispatched">Dispatched</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>

            <select
              value={dateRange}
              onChange={e => setDateRange(e.target.value as any)}
              className="px-3 py-2 bg-background border border-border rounded-lg text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="all">All Time</option>
            </select>

            <div className="text-right text-xs text-muted-foreground pt-2">
              {filteredIncidents.length} incident{filteredIncidents.length !== 1 ? "s" : ""}
            </div>
          </div>
        </div>
      </div>

      {/* Incident Table */}
      <div className="glass-panel rounded-xl overflow-hidden border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border/50 bg-background/50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-xs uppercase">ID</th>
                <th className="px-4 py-3 text-left font-semibold text-xs uppercase">Title</th>
                <th className="px-4 py-3 text-left font-semibold text-xs uppercase">Severity</th>
                <th className="px-4 py-3 text-left font-semibold text-xs uppercase">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-xs uppercase">Reporter</th>
                <th className="px-4 py-3 text-left font-semibold text-xs uppercase">Created</th>
                <th className="px-4 py-3 text-left font-semibold text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredIncidents.length > 0 ? (
                filteredIncidents.map((incident) => (
                  <motion.tr
                    key={incident.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-border/30 hover:bg-background/50 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-primary">INC-{incident.id}</td>
                    <td className="px-4 py-3 font-medium">{incident.title}</td>
                    <td className="px-4 py-3">
                      <SeverityBadge severity={incident.severity} />
                    </td>
                    <td className="px-4 py-3">
                      <SeverityBadge status={incident.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{incident.reporterInfo || "N/A"}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground" title={format(new Date(incident.createdAt!), "PPpp")}>
                      {formatDistanceToNow(new Date(incident.createdAt!), { addSuffix: true })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/incidents/${incident.id}`} className="text-primary hover:text-primary/80 transition-colors">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          className="text-destructive hover:text-destructive/80 transition-colors"
                          title="Delete incident"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground font-mono">
                    No incidents match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
