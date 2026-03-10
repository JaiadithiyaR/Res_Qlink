import { useIncidents } from "@/hooks/use-incidents";
import { MockRadarMap } from "@/components/mock-radar-map";
import { SeverityBadge } from "@/components/severity-badge";
import { Link } from "wouter";
import { MapPin, AlertCircle, ChevronRight, Maximize2 } from "lucide-react";
import { useState } from "react";

export default function MapPage() {
  const { data: incidents } = useIncidents();
  const [selectedIncident, setSelectedIncident] = useState<number | null>(null);

  const selectedData = incidents?.find(i => i.id === selectedIncident);

  return (
    <div className="h-full w-full flex flex-col bg-background overflow-hidden">
      <div className="flex-1 flex gap-6 p-6">
        {/* Map Section */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-display font-bold text-foreground flex items-center">
                <MapPin className="w-6 h-6 mr-2 text-primary" />
                Live Sector Map
              </h1>
              <p className="text-muted-foreground font-mono text-sm">Real-time incident locations</p>
            </div>
            <button className="px-3 py-2 border border-border/50 hover:bg-white/5 rounded-lg flex items-center gap-2 text-sm">
              <Maximize2 className="w-4 h-4" /> Fullscreen
            </button>
          </div>
          
          <div className="flex-1 glass-panel rounded-xl p-4 min-h-[400px]">
            <MockRadarMap />
          </div>
        </div>

        {/* Incidents List & Details */}
        <div className="w-80 flex flex-col gap-4">
          {/* Incidents List */}
          <div className="glass-panel rounded-xl p-4 flex-1 overflow-hidden flex flex-col">
            <h2 className="text-lg font-display font-semibold mb-3 flex items-center">
              <AlertCircle className="w-5 h-5 mr-2 text-destructive" />
              Incidents
            </h2>
            
            <div className="flex-1 overflow-y-auto space-y-2">
              {incidents && incidents.length > 0 ? (
                incidents.map((incident) => (
                  <button
                    key={incident.id}
                    onClick={() => setSelectedIncident(incident.id)}
                    className={`w-full text-left p-3 rounded-lg transition-all border ${
                      selectedIncident === incident.id
                        ? 'bg-primary/10 border-primary/50'
                        : 'bg-background/50 border-border/30 hover:border-border hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <SeverityBadge severity={incident.severity} />
                      <span className="text-xs font-mono text-muted-foreground">#{incident.id}</span>
                    </div>
                    <h3 className="text-sm font-medium line-clamp-1">{incident.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-1">{incident.location}</p>
                  </button>
                ))
              ) : (
                <p className="text-muted-foreground text-sm font-mono text-center py-8">No incidents</p>
              )}
            </div>
          </div>

          {/* Incident Details */}
          {selectedData ? (
            <div className="glass-panel rounded-xl p-4 border border-primary/20 bg-primary/5">
              <h3 className="font-semibold mb-3 text-primary">{selectedData.title}</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Status:</span>
                  <span className="ml-2 font-mono capitalize">{selectedData.status}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Location:</span>
                  <span className="ml-2 font-mono text-xs">{selectedData.location}</span>
                </div>
                {selectedData.lat && selectedData.lng && (
                  <div>
                    <span className="text-muted-foreground">Coords:</span>
                    <span className="ml-2 font-mono text-xs">{selectedData.lat.toFixed(4)}, {selectedData.lng.toFixed(4)}</span>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground">Severity:</span>
                  <span className="ml-2"><SeverityBadge severity={selectedData.severity} /></span>
                </div>
                <div className="pt-2">
                  <p className="text-muted-foreground text-xs mb-2">Description:</p>
                  <p className="text-xs line-clamp-3">{selectedData.description}</p>
                </div>
                <Link 
                  href={`/incidents/${selectedData.id}`}
                  className="w-full mt-3 px-3 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded text-sm font-medium text-center flex items-center justify-center"
                >
                  View Details <ChevronRight className="w-3 h-3 ml-1" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-xl p-4 text-center text-muted-foreground text-sm font-mono">
              Select an incident to view details
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
