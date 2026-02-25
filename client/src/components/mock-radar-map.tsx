import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin } from "lucide-react";
import { useIncidents } from "@/hooks/use-incidents";
import { useLocation } from "wouter";

export function MockRadarMap() {
  const { data: incidents } = useIncidents();
  const [, setLocation] = useLocation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const openIncidents = incidents?.filter(i => i.status === 'open' || i.status === 'dispatched') || [];

  return (
    <div className="relative w-full h-full min-h-[400px] bg-[#030305] rounded-2xl border border-border/50 overflow-hidden shadow-2xl">
      {/* Grid Background */}
      <div className="absolute inset-0 radar-grid opacity-30" />
      
      {/* Radar Sweep */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-full aspect-square max-w-[800px] rounded-full border border-primary/10">
          <div className="absolute inset-4 rounded-full border border-primary/5" />
          <div className="absolute inset-1/4 rounded-full border border-primary/10" />
          <div className="absolute inset-1/2 rounded-full border border-primary/20" />
          
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-primary/20" />
          <div className="absolute top-0 left-1/2 w-[1px] h-full bg-primary/20" />
          
          <div className="radar-sweep" />
        </div>
      </div>

      {/* Incident Markers */}
      <AnimatePresence>
        {mounted && openIncidents.map((incident) => {
          // Generate deterministic pseudo-random positions based on ID
          const top = 20 + ((incident.id * 17) % 60) + "%";
          const left = 20 + ((incident.id * 23) % 60) + "%";
          
          const isCritical = incident.severity === 'critical' || incident.severity === 'high';
          const color = isCritical ? 'text-destructive' : 'text-primary';
          
          return (
            <motion.div
              key={incident.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute group cursor-pointer"
              style={{ top, left }}
              onClick={() => setLocation(`/incidents/${incident.id}`)}
            >
              <div className={`relative ${color} ${isCritical ? 'animate-pulse-ring' : ''}`}>
                <MapPin className="w-6 h-6 -ml-3 -mt-6 drop-shadow-[0_0_8px_currentColor] fill-current opacity-20" />
                
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-card border border-border rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                  <div className="text-xs font-mono text-muted-foreground mb-1">INC-{incident.id}</div>
                  <div className="text-sm font-semibold truncate text-foreground">{incident.title}</div>
                  <div className="text-xs text-muted-foreground truncate">{incident.location}</div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      <div className="absolute top-4 left-4 flex gap-2">
        <div className="flex items-center px-3 py-1.5 rounded-full bg-background/80 backdrop-blur border border-border text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-destructive animate-pulse mr-2" />
          Critical/High
        </div>
        <div className="flex items-center px-3 py-1.5 rounded-full bg-background/80 backdrop-blur border border-border text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-primary mr-2" />
          Normal
        </div>
      </div>
    </div>
  );
}
