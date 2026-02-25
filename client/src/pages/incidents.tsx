import { useIncidents } from "@/hooks/use-incidents";
import { SeverityBadge } from "@/components/severity-badge";
import { Link } from "wouter";
import { format } from "date-fns";
import { Search, Filter, ArrowUpRight } from "lucide-react";
import { useState } from "react";

export default function Incidents() {
  const { data: incidents, isLoading } = useIncidents();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = incidents?.filter(inc => {
    const matchesSearch = inc.title.toLowerCase().includes(search.toLowerCase()) || 
                          inc.id.toString().includes(search) ||
                          inc.location.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || inc.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()) || [];

  return (
    <div className="space-y-6 h-full flex flex-col max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Incident Log</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">Comprehensive record of all reported events</p>
        </div>
        <Link 
          href="/incidents/new"
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium shadow-[0_0_15px_-3px_hsl(var(--primary))] hover:bg-primary/90 transition-all text-center"
        >
          Create Log
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search logs by ID, title, or location..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-card border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-mono text-sm"
          />
        </div>
        <div className="relative w-full md:w-48">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <select 
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 rounded-lg bg-card border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all appearance-none font-mono text-sm"
          >
            <option value="all">ALL STATUSES</option>
            <option value="open">OPEN</option>
            <option value="dispatched">DISPATCHED</option>
            <option value="resolved">RESOLVED</option>
          </select>
        </div>
      </div>

      <div className="glass-panel rounded-xl flex-1 overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-secondary/50 font-mono tracking-wider border-b border-border/50">
              <tr>
                <th className="px-6 py-4 font-medium">ID</th>
                <th className="px-6 py-4 font-medium">Title & Location</th>
                <th className="px-6 py-4 font-medium">Severity</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Logged Time</th>
                <th className="px-6 py-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground font-mono animate-pulse">
                    Accessing database...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground font-mono">
                    No records found matching criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((incident) => (
                  <tr key={incident.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 font-mono text-muted-foreground">INC-{incident.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-foreground">{incident.title}</div>
                      <div className="text-xs text-muted-foreground mt-1 truncate max-w-xs">{incident.location}</div>
                    </td>
                    <td className="px-6 py-4">
                      <SeverityBadge severity={incident.severity} />
                    </td>
                    <td className="px-6 py-4">
                      <SeverityBadge status={incident.status} />
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-muted-foreground">
                      {format(new Date(incident.createdAt!), "MMM dd, HH:mm:ss")}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link 
                        href={`/incidents/${incident.id}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-secondary text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
