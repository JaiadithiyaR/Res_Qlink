import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { useIncident, useDispatchIncident, useUpdateIncident, useDispatchAssignment } from "@/hooks/use-incidents";
import { SeverityBadge } from "@/components/severity-badge";
import { format } from "date-fns";
import { MapPin, Clock, User, ShieldAlert, Radio, Loader2, Send, CheckCircle2, AlertCircle, Map } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function IncidentDetail() {
  const [, params] = useRoute("/incidents/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  
  const { data: incident, isLoading, error, refetch } = useIncident(id);
  const { data: dispatchAssignment } = useDispatchAssignment(id);
  const dispatchMutation = useDispatchIncident();
  const updateMutation = useUpdateIncident();
  const { user } = useAuth();
  const { toast } = useToast();

  const [dispatchData, setDispatchData] = useState({
    responderDetails: "",
    estimatedArrival: 15,
  });

  const [resolutionNotes, setResolutionNotes] = useState("");

  if (isLoading) return (
    <div className="p-12 text-center">
      <div className="inline-block">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
        <p className="text-primary font-mono animate-pulse">Accessing incident core...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="p-12 text-center">
      <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-4" />
      <p className="text-destructive font-mono">Error loading incident</p>
    </div>
  );
  
  if (!incident) return (
    <div className="p-12 text-center">
      <ShieldAlert className="w-8 h-8 text-muted-foreground mx-auto mb-4" />
      <p className="text-destructive font-mono">Incident not found in grid.</p>
    </div>
  );

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    await dispatchMutation.mutateAsync({
      incidentId: id,
      responderDetails: dispatchData.responderDetails,
      estimatedArrival: dispatchData.estimatedArrival,
    });
    toast({
      title: "Dispatch Confirmed",
      description: "Responders have been notified and are en route.",
    });
  };

  const markOperationCompleted = async () => {
    try {
      await updateMutation.mutateAsync({
        id,
        updates: { 
          status: "resolved",
          resolutionNotes: resolutionNotes
        }
      });
      
      // Refetch to ensure immediate UI update
      setTimeout(() => refetch(), 300);
      
      toast({
        title: "Operation Completed",
        description: "Incident marked as resolved across all dashboards.",
      });
    } catch (err) {
      toast({
        title: "Update Failed",
        description: err instanceof Error ? err.message : "Could not mark as completed",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="glass-panel rounded-xl p-6 border-l-4 border-l-primary">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <span className="px-3 py-1 bg-secondary rounded-lg text-xs font-mono text-muted-foreground border border-border">
                INC-{incident.id}
              </span>
              <SeverityBadge severity={incident.severity} />
              <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                incident.status === 'open' ? 'bg-amber-500/20 text-amber-500' :
                incident.status === 'assigned' ? 'bg-blue-500/20 text-blue-500' :
                incident.status === 'in_progress' ? 'bg-purple-500/20 text-purple-500' :
                incident.status === 'resolved' ? 'bg-emerald-500/20 text-emerald-500' :
                'bg-slate-500/20 text-slate-500'
              }`}>
                {incident.status?.toUpperCase()}
              </span>
            </div>
            <h1 className="text-4xl font-display font-bold text-foreground mb-2">{incident.title}</h1>
            <p className="text-muted-foreground font-mono text-sm">{incident.description}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Location Information */}
          <div className="glass-panel rounded-xl p-6">
            <h2 className="text-xl font-display font-semibold mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-primary" />
              Location Details
            </h2>
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-sm text-muted-foreground mb-1">Address</p>
                <p className="text-lg font-medium text-foreground">{incident.location}</p>
              </div>
              {incident.lat && incident.lng && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                    <p className="text-xs text-muted-foreground mb-1">Latitude</p>
                    <p className="font-mono text-foreground">{incident.lat.toFixed(6)}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                    <p className="text-xs text-muted-foreground mb-1">Longitude</p>
                    <p className="font-mono text-foreground">{incident.lng.toFixed(6)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Incident Details */}
          <div className="glass-panel rounded-xl p-6">
            <h2 className="text-xl font-display font-semibold mb-4">Incident Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Service Type</p>
                <p className="text-lg font-medium capitalize text-foreground">{incident.serviceType || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Emergency Number</p>
                <p className="text-lg font-medium text-foreground">{incident.emergencyNumber || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Category</p>
                <p className="text-lg font-medium capitalize text-foreground">{incident.category || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Severity</p>
                <p className="text-lg font-medium capitalize text-foreground">{incident.severity || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Reporter</p>
                <p className="text-foreground">{incident.reporterInfo || 'Anonymous'}</p>
              </div>
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Report Source</p>
                <p className="text-foreground capitalize">{incident.source || 'Manual'}</p>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="glass-panel rounded-xl p-6">
            <h2 className="text-xl font-display font-semibold mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-primary" />
              Timeline
            </h2>
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Reported</p>
                <p className="text-foreground font-mono">{format(new Date(incident.createdAt!), "PPpp")}</p>
              </div>
              {incident.assignedAt && (
                <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                  <p className="text-xs text-muted-foreground mb-1">Assigned</p>
                  <p className="text-foreground font-mono">{format(new Date(incident.assignedAt), "PPpp")}</p>
                </div>
              )}
              {incident.resolvedAt && (
                <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                  <p className="text-xs text-muted-foreground mb-1">Resolved</p>
                  <p className="text-foreground font-mono">{format(new Date(incident.resolvedAt), "PPpp")}</p>
                </div>
              )}
            </div>
          </div>

          {/* AI Triage Assessment */}
          {incident.explanation && (
            <div className="glass-panel rounded-xl p-6 border-l-4 border-l-indigo-500">
              <h2 className="text-xl font-display font-semibold mb-4 text-indigo-400">AI Triage Assessment</h2>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">{incident.explanation}</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4 border-t border-border/50">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Confidence</p>
                    <p className="text-lg font-medium text-foreground">{incident.confidence || 0}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Urgency Level</p>
                    <p className="text-lg font-medium text-foreground">{incident.urgencyLevel}/5</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Resolution Notes */}
          {incident.resolutionNotes && (
            <div className="glass-panel rounded-xl p-6 border-l-4 border-l-emerald-500">
              <h2 className="text-xl font-display font-semibold mb-4 text-emerald-400">Resolution Notes</h2>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{incident.resolutionNotes}</p>
            </div>
          )}
        </div>

        {/* Right Column - Status & Actions */}
        <div className="space-y-6">
          {/* Google Map */}
          {incident.lat && incident.lng && (
            <div className="glass-panel rounded-xl p-6 overflow-hidden">
              <h3 className="font-display font-semibold text-lg mb-4 flex items-center">
                <Map className="w-5 h-5 mr-2 text-primary" />
                Location Map
              </h3>
              <div className="w-full rounded-lg overflow-hidden border border-border h-80">
                <MapContainer 
                  center={[incident.lat, incident.lng]} 
                  zoom={15} 
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[incident.lat, incident.lng]}>
                    <Popup>
                      <div className="text-sm">
                        <p className="font-semibold">{incident.title}</p>
                        <p className="text-xs text-muted-foreground">{incident.location}</p>
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-3 p-2 bg-background/50 rounded">{incident.location}</p>
            </div>
          )}

          {/* Dispatch Status */}
          {dispatchAssignment?.assignment && (
            <div className="glass-panel rounded-xl p-6 border-l-4 border-l-emerald-500">
              <h3 className="font-display font-semibold text-lg mb-4 text-emerald-400 flex items-center">
                <CheckCircle2 className="w-5 h-5 mr-2" />
                Dispatch Status
              </h3>
              <div className="space-y-4">
                <div className="p-3 rounded-lg bg-background/50">
                  <p className="text-xs text-muted-foreground mb-1">Station</p>
                  <p className="font-medium text-foreground">{dispatchAssignment.station?.stationName || "—"}</p>
                </div>
                <div className="p-3 rounded-lg bg-background/50">
                  <p className="text-xs text-muted-foreground mb-1">ETA</p>
                  <p className="font-mono font-semibold text-foreground">{dispatchAssignment.assignment.etaMinutes} mins</p>
                </div>
                <div className="p-3 rounded-lg bg-background/50">
                  <p className="text-xs text-muted-foreground mb-1">Distance</p>
                  <p className="font-mono text-foreground">{dispatchAssignment.assignment.distanceKm?.toFixed(1)} km</p>
                </div>
                {dispatchAssignment.assignment.message && (
                  <div className="p-3 rounded-lg bg-background/50 border border-border/30">
                    <p className="text-xs text-muted-foreground">{dispatchAssignment.assignment.message}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Staff Actions */}
          {(user?.role === 'admin' || user?.role === 'supervisor' || user?.role === 'dispatcher') && (
            <>
              {incident.status === 'open' ? (
                <div className="glass-panel rounded-xl p-6">
                  <h3 className="font-display font-semibold text-lg mb-4 flex items-center">
                    <Radio className="w-5 h-5 mr-2 text-primary" />
                    Dispatch Units
                  </h3>
                  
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
                      disabled={dispatchMutation.isPending}
                      className="w-full py-3 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold flex items-center justify-center transition-all shadow-[0_0_15px_-3px_hsl(var(--primary))] disabled:opacity-50"
                    >
                      {dispatchMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                      Confirm Dispatch
                    </button>
                  </form>
                </div>
              ) : (
                <div className="glass-panel rounded-xl p-6 text-center">
                  <ShieldAlert className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="font-display font-medium text-lg mb-1">{incident.status === 'resolved' ? 'Awaiting Approval' : 'Dispatch Locked'}</p>
                  <p className="text-sm text-muted-foreground">
                    {incident.status === 'resolved' 
                      ? 'Waiting for supervisor approval to close incident' 
                      : 'This incident has already been actioned.'}
                  </p>
                </div>
              )}
            </>
          )}

          {/* Department Officer Actions */}
          {user?.role === 'department_officer' && (
            <div className="glass-panel rounded-xl p-6">
              <h3 className="font-display font-semibold text-lg mb-4 flex items-center">
                <CheckCircle2 className="w-5 h-5 mr-2 text-emerald-500" />
                Operation Status
              </h3>
              
              {incident.status !== 'resolved' ? (
                <div className="space-y-3">
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Completion Notes (Optional)</label>
                    <textarea
                      value={resolutionNotes}
                      onChange={e => setResolutionNotes(e.target.value)}
                      placeholder="Add notes about the service completion..."
                      className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all text-sm resize-none h-24"
                    />
                  </div>
                  <button
                    onClick={markOperationCompleted}
                    disabled={updateMutation.isPending}
                    className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center justify-center transition-all shadow-[0_0_15px_-3px_#10b981] disabled:opacity-50"
                  >
                    {updateMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                    Mark as Completed
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-center">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
                  <p className="text-sm font-medium text-emerald-400">Service Completed</p>
                  <p className="text-xs text-muted-foreground mt-1">Status: {incident.status.toUpperCase()}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
