import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  EmergencyServiceSelector,
  EmergencyService,
} from "@/components/emergency-service-selector";
import { ServiceAwareIncidentForm } from "@/components/service-aware-incident-form";

export default function CreateIncident() {
  const [, setLocation] = useLocation();
  const [selectedService, setSelectedService] = useState<EmergencyService | null>(null);
  const [detectedLocation, setDetectedLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);

  const handleSelectService = (service: EmergencyService, location?: { lat: number; lng: number; address: string }) => {
    setSelectedService(service);
    if (location) {
      setDetectedLocation(location);
    }
  };

  const handleLocationDetected = (location: { lat: number; lng: number; address: string }) => {
    setDetectedLocation(location);
  };

  const handleIncidentSubmitted = (incidentId: number) => {
    setLocation("/user/dashboard");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen space-y-8"
    >
      {!selectedService ? (
        <>
          <div>
            <h1 className="text-3xl font-display font-bold">Emergency Assistance Request</h1>
            <p className="text-muted-foreground font-mono text-sm mt-1">
              Select the appropriate service to get help quickly
            </p>
          </div>
          <EmergencyServiceSelector 
            onSelectService={handleSelectService}
            selectedService={selectedService?.id}
            onLocationDetected={handleLocationDetected}
          />
        </>
      ) : (
        <ServiceAwareIncidentForm 
          selectedService={selectedService}
          onChangeService={() => setSelectedService(null)}
          detectedLocation={detectedLocation}
          onIncidentSubmitted={handleIncidentSubmitted}
        />
      )}
    </motion.div>
  );
}
