import { storage } from "../storage";
import { findNearestStation } from "./nearest-station";
import { estimateEtaMinutes } from "./eta";
import { geocodeAddress } from "./geocode";
import type { Incident, ServiceStation } from "@shared/schema";

export interface DispatchAssignmentResult {
  success: boolean;
  incidentId: number;
  station: ServiceStation | null;
  etaMinutes: number;
  distanceKm: number;
  assignedAt: string;
  status: string;
  message: string;
  requiresEscalation: boolean;
}

export async function assignIncidentToNearestStation(
  incident: Incident
): Promise<DispatchAssignmentResult> {
  const assignedAt = new Date();
  let incidentLat = incident.lat || 0;
  let incidentLng = incident.lng || 0;

  console.log(`[Dispatch] Starting assignment for incident ${incident.id}: lat=${incidentLat}, lng=${incidentLng}, location="${incident.location}"`);

  const result: DispatchAssignmentResult = {
    success: false,
    incidentId: incident.id,
    station: null,
    etaMinutes: 0,
    distanceKm: 0,
    assignedAt: assignedAt.toISOString(),
    status: "open",
    message: "",
    requiresEscalation: false,
  };

  const existingAssignment = await storage.getIncidentAssignment(incident.id);
  if (existingAssignment) {
    console.log(`[Dispatch] Found existing assignment for incident ${incident.id}`);
    const station = await storage.getStation(existingAssignment.stationId);
    result.success = true;
    result.station = station || null;
    result.etaMinutes = existingAssignment.etaMinutes;
    result.distanceKm = existingAssignment.distanceKm;
    result.assignedAt = existingAssignment.assignedAt
      ? new Date(existingAssignment.assignedAt).toISOString()
      : assignedAt.toISOString();
    result.status = existingAssignment.status;
    result.message = existingAssignment.message;
    result.requiresEscalation = false;
    return result;
  }

  if ((!incidentLat || !incidentLng) && incident.location) {
    console.log(`[Dispatch] Attempting to geocode location: "${incident.location}"`);
    const geocoded = await geocodeAddress(incident.location);
    if (geocoded) {
      incidentLat = geocoded.lat;
      incidentLng = geocoded.lng;
      await storage.updateIncident(incident.id, {
        lat: geocoded.lat,
        lng: geocoded.lng,
        location: geocoded.formattedAddress || incident.location,
      });
      await storage.createDispatchAudit({
        incidentId: incident.id,
        action: "dispatch_geocoded",
        details: {
          source: "manual_address",
          formattedAddress: geocoded.formattedAddress,
        },
      });
      console.log(`[Dispatch] Geocoded successfully: lat=${incidentLat}, lng=${incidentLng}`);
    } else {
      console.error(`[Dispatch] Geocoding failed for location: "${incident.location}"`);
    }
  }

  if (!incident.serviceType || !incidentLat || !incidentLng) {
    result.message = "Missing incident location or service type. Manual dispatch required.";
    result.requiresEscalation = true;
    await storage.createDispatchAudit({
      incidentId: incident.id,
      action: "dispatch_failed",
      details: { reason: "missing_location_or_service" },
    });
    return result;
  }

  const availableStations = await storage.listStationsByService(incident.serviceType, true);
  let nearest = findNearestStation(incidentLat, incidentLng, availableStations);

  let requiresEscalation = false;
  if (!nearest) {
    const allStations = await storage.listStationsByService(incident.serviceType, false);
    nearest = findNearestStation(incidentLat, incidentLng, allStations);
    requiresEscalation = true;
  }

  if (!nearest) {
    result.message = "No nearby station available. Escalating to regional control.";
    result.requiresEscalation = true;
    await storage.createDispatchAudit({
      incidentId: incident.id,
      action: "dispatch_failed",
      details: { reason: "no_station_found" },
    });
    return result;
  }

  const etaMinutes = estimateEtaMinutes(nearest.distanceKm, incident.serviceType);
  const status = "assigned";
  const serviceLabel = formatServiceLabel(incident.serviceType);
  const baseMessage = `Nearest ${serviceLabel} station located at ${nearest.station.stationName} has been notified. Response team is being dispatched.`;
  const message = requiresEscalation
    ? `${baseMessage} No nearby station was available, escalation to regional control has been initiated.`
    : baseMessage;

  await storage.createIncidentAssignment({
    incidentId: incident.id,
    stationId: nearest.station.id,
    etaMinutes,
    distanceKm: nearest.distanceKm,
    status,
    message,
  });

  await storage.updateIncident(incident.id, {
    status,
    assignedStationId: nearest.station.id,
    assignedAt,
    estimatedArrivalMinutes: etaMinutes,
    estimatedArrivalTime: new Date(assignedAt.getTime() + etaMinutes * 60000),
    dispatchMessage: message,
  });

  await storage.createDispatchAudit({
    incidentId: incident.id,
    action: requiresEscalation ? "dispatch_escalated" : "dispatch_assigned",
    details: {
      stationId: nearest.station.stationId,
      stationName: nearest.station.stationName,
      distanceKm: nearest.distanceKm,
      etaMinutes,
      availabilityStatus: nearest.station.availabilityStatus,
    },
  });

  result.success = true;
  result.station = nearest.station;
  result.etaMinutes = etaMinutes;
  result.distanceKm = nearest.distanceKm;
  result.assignedAt = assignedAt.toISOString();
  result.status = status;
  result.message = message;
  result.requiresEscalation = requiresEscalation;

  return result;
}

function formatServiceLabel(serviceType?: string | null): string {
  const map: Record<string, string> = {
    police: "Police",
    ambulance: "Ambulance",
    fire: "Fire & Rescue",
  };
  if (!serviceType) return "Emergency";
  return map[serviceType] || serviceType;
}
