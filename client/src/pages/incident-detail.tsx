import { useState } from "react";
import { useRoute } from "wouter";
import { useIncident, useDispatchIncident, useUpdateIncident } from "@/hooks/use-incidents";
import { SeverityBadge } from "@/components/severity-badge";
import { format } from "date-fns";
import { MapPin, Clock, User, ShieldAlert, Radio, Loader2, Send } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function IncidentDetail() {
  const [, params] = useRoute("/incidents/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  
  const { data: incident, isLoading } = useIncident(id);
  const dispatchMutation = useDispatchIncident();
  const updateMutation = useUpdateIncident();
  const { user } = useAuth();

  const [dispatchData, setDispatchData] = useState({
    responderDetails: "",
    estimatedArrival: 15,
  });

  if (isLoading) return <div className="p-12 text-center text-primary font-mono animate-pulse">Accessing incident core...</div>;
  if (!incident) return <div className="p-12 text-center text-destructive font-mono">Incident not found in grid.</div>;

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    await dispatchMutation.mutateAsync({
      incidentId: id,
      responderDetails: dispatchData.responderDetails,
      estimatedArrival: dispatchData.estimatedArrival,
    });
  };

  const markResolved = async () => {
    await updateMutation.mutateAsync({
      id,
      updates: { status: "resolved" }
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <span className="px-2 py-1 bg-secondary rounded text-xs font-mono text-muted-foreground border border-border">INC-{incident.id}</span>
            <SeverityBadge status={incident.status} />
            <SeverityBadge severity={incident.severity} />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">{incident.title}</h1>
          <p className="text-muted-foreground font-mono text-sm mt-2 flex items-center">
            <MapPin className="w-4 h-4 mr-1" /> {incident.location}
          </p>
        </div>

        {incident.status === 'dispatched' && (
          <button
            onClick={markResolved}
            disabled={updateMutation.isPending}
            className="px-6 py-2.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 rounded-lg font-medium transition-all flex items-center"
          >
            {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <ShieldAlert className="w-4 h-4 mr-2"/>}
            Mark Resolved
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col - Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-xl p-6 space-y-6">
            <div>
              <h3 className="text-sm font-mono text-muted-foreground uppercase tracking-wider mb-2">Description</h3>
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">{incident.description}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-border/50">
              <div>
                <h3 className="text-sm font-mono text-muted-foreground uppercase tracking-wider mb-2 flex items-center">
                  <User className="w-4 h-4 mr-2" /> Reporter
                </h3>
                <p className="font-medium">{incident.reporterInfo || 'Unknown / Anonymous'}</p>
                <p className="text-xs text-muted-foreground mt-1 capitalize">{incident.source} Source</p>
              </div>
              <div>
                <h3 className="text-sm font-mono text-muted-foreground uppercase tracking-wider mb-2 flex items-center">
                  <Clock className="w-4 h-4 mr-2" /> Timeline
                </h3>
                <p className="font-medium">{format(new Date(incident.createdAt!), "MMM dd, yyyy")}</p>
                <p className="text-xs text-muted-foreground font-mono mt-1">{format(new Date(incident.createdAt!), "HH:mm:ss")}</p>
              </div>
            </div>
          </div>

          {incident.explanation && (
            <div className="glass-panel rounded-xl p-6 border-l-4 border-l-indigo-500">
              <h3 className="text-sm font-mono text-indigo-400 uppercase tracking-wider mb-2 flex items-center">
                AI Triage Assessment
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {incident.explanation}
              </p>
              <div className="mt-4 flex items-center space-x-4 text-xs font-mono">
                <span className="text-muted-foreground">Confidence: <span className="text-foreground">{incident.confidence || 0}%</span></span>
                <span className="text-muted-foreground">Urgency: <span className="text-foreground">{incident.urgencyLevel}/5</span></span>
              </div>
            </div>
          )}
        </div>

        {/* Right Col - Dispatch Action */}
        <div className="space-y-6">
          <div className="glass-panel rounded-xl p-6 relative overflow-hidden">
            {incident.status === 'open' ? (
              <>
                <div className="flex items-center mb-6">
                  <Radio className="w-5 h-5 text-primary mr-2" />
                  <h3 className="font-display font-semibold text-lg">Dispatch Units</h3>
                </div>
                
                <form onSubmit={handleDispatch} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Assign Responders</label>
                    <input
                      required
                      value={dispatchData.responderDetails}
                      onChange={e => setDispatchData({...dispatchData, responderDetails: e.target.value})}
                      className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-sm"
                      placeholder="e.g. Unit 42, Medic 7"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">ETA (Minutes)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={dispatchData.estimatedArrival}
                      onChange={e => setDispatchData({...dispatchData, estimatedArrival: parseInt(e.target.value)})}
                      className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-sm font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={dispatchMutation.isPending || user?.role === 'viewer'}
                    className="w-full py-3 mt-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold flex items-center justify-center transition-all shadow-[0_0_15px_-3px_hsl(var(--primary))] disabled:opacity-50"
                  >
                    {dispatchMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                    Confirm Dispatch
                  </button>
                  {user?.role === 'viewer' && <p className="text-xs text-center text-destructive mt-2">Insufficient privileges to dispatch.</p>}
                </form>
              </>
            ) : (
              <div className="text-center py-6">
                <ShieldAlert className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="font-display font-medium text-lg mb-1">Dispatch Locked</h3>
                <p className="text-sm text-muted-foreground">This incident has already been actioned.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
