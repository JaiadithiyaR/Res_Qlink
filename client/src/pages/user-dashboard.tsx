import { useIncidents } from "@/hooks/use-incidents";
import { SeverityBadge } from "@/components/severity-badge";
import { Link } from "wouter";
import { FileText, Clock, CheckCircle2, AlertCircle, ChevronRight, Plus } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function UserDashboard() {
  const { data: incidents } = useIncidents();

  // Users only see their own requests (in a real app, would be filtered by user ID)
  const sortedIncidents = (incidents || [])
    .slice()
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  const userIncidents = sortedIncidents.slice(0, 5);
  const latestIncident = userIncidents[0];

  const serviceLabelMap: Record<string, string> = {
    police: "Police",
    ambulance: "Ambulance",
    fire: "Fire & Rescue",
    women_helpline: "Women Helpline",
    child_helpline: "Child Helpline",
    disaster: "Disaster Management",
  };
  
  const stats = [
    { label: "My Requests", value: userIncidents.length, icon: FileText, color: "text-blue-500" },
    { label: "Pending", value: userIncidents.filter(i => i.status === "open").length, icon: AlertCircle, color: "text-amber-500" },
    { label: "In Progress", value: userIncidents.filter(i => i.status === "dispatched").length, icon: Clock, color: "text-primary" },
    { label: "Completed", value: userIncidents.filter(i => i.status === "resolved").length, icon: CheckCircle2, color: "text-emerald-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">My Requests</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">Track and manage your requests</p>
        </div>
        <Link 
          href="/incidents/new"
          className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> New Request
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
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

      {/* Recent Requests */}
      <div className="glass-panel rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-display font-semibold flex items-center">
            <FileText className="w-5 h-5 mr-2 text-primary" />
            Recent Requests
          </h2>
          <Link href="/incidents" className="text-sm text-primary hover:underline flex items-center">
            View All <ChevronRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        <div className="space-y-3">
          {userIncidents.length > 0 ? (
            userIncidents.map((incident) => (
              <Link key={incident.id} href={`/incidents/${incident.id}`} className="block">
                <div className="p-4 bg-background/50 hover:bg-background/80 border border-border/30 hover:border-primary/50 rounded-lg transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3 flex-1">
                      <SeverityBadge severity={incident.severity} />
                      <div>
                        <h3 className="font-semibold text-sm">{incident.title}</h3>
                        <p className="text-xs text-muted-foreground">{incident.description}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-mono px-2 py-1 rounded ${
                      incident.status === "open" ? "bg-amber-500/20 text-amber-500" :
                      incident.status === "dispatched" ? "bg-blue-500/20 text-blue-500" :
                      "bg-emerald-500/20 text-emerald-500"
                    }`}>
                      {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
                    <span>{incident.location}</span>
                    <span>{formatDistanceToNow(new Date(incident.createdAt!), { addSuffix: true })}</span>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground font-mono">
              No requests yet.
            </div>
          )}
        </div>
      </div>

      {/* Help Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-xl p-6 border border-primary/20 bg-primary/5">
          <h3 className="font-semibold text-primary mb-3">How to Create a Request</h3>
          <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
            <li>Click the "New Request" button</li>
            <li>Describe your request in detail</li>
            <li>Provide location information</li>
            <li>Submit and track progress</li>
          </ol>
        </div>

        <div className="glass-panel rounded-xl p-6">
          <h3 className="font-semibold mb-3">Status Guide</h3>
          <div className="text-sm text-muted-foreground space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-amber-500 font-mono">● Pending:</span>
              <span>Your request is received and waiting</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-500 font-mono">● In Progress:</span>
              <span>Dispatcher is handling your request</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-emerald-500 font-mono">● Completed:</span>
              <span>Request has been resolved</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
