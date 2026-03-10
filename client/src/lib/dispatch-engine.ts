/**
 * Intelligent Dispatch Engine
 * Automatically detects nearest service station and assigns incident
 */

import {
  getNearestStation,
  calculateETA,
  calculateDistance,
  formatStationInfo,
  type ServiceStation,
  type ServiceStationType,
} from './service-stations';

export interface DispatchResult {
  success: boolean;
  station: ServiceStation | null;
  eta_minutes: number;
  distance_km: number;
  assigned_at: string;
  message: string;
  error?: string;
}

/**
 * Intelligent Dispatch Engine
 * Automatically detects and assigns nearest available service station
 */
export async function intelligentDispatch(
  incidentId: number,
  serviceType: ServiceStationType,
  incidentLat: number,
  incidentLng: number,
  severity: string
): Promise<DispatchResult> {
  const result: DispatchResult = {
    success: false,
    station: null,
    eta_minutes: 0,
    distance_km: 0,
    assigned_at: new Date().toISOString(),
    message: '',
  };

  try {
    // Step 1: Find nearest available station
    const station = getNearestStation(incidentLat, incidentLng, serviceType);

    if (!station) {
      result.error =
        'No nearby station available. Escalating to regional control center.';
      result.message =
        'No station available for this service type. Notifying regional dispatcher.';
      return result;
    }

    // Step 2: Calculate distance and ETA
    const distance = calculateDistance(
      incidentLat,
      incidentLng,
      station.latitude,
      station.longitude
    );

    const eta = calculateETA(incidentLat, incidentLng, serviceType, station);

    // Step 3: Prepare dispatch result
    result.success = true;
    result.station = station;
    result.distance_km = parseFloat(distance.toFixed(2));
    result.eta_minutes = eta;
    result.assigned_at = new Date().toISOString();

    // Step 4: Generate notification message
    result.message = `Nearest ${formatServiceType(serviceType)} station located at ${station.name} (${
      station.location_name
    }) has been notified. Response team is being dispatched. ETA: ${eta} minutes.`;

    // Step 5: Log dispatch event (would be saved to database)
    console.log(`[DISPATCH] Incident #${incidentId} assigned to station ${station.id}`, {
      station_name: station.name,
      distance_km: result.distance_km,
      eta_minutes: result.eta_minutes,
      timestamp: result.assigned_at,
    });

    return result;
  } catch (error) {
    result.error = error instanceof Error ? error.message : 'Dispatch failed';
    result.message = 'An error occurred during dispatch. Manual intervention required.';
    console.error('Dispatch engine error:', error);
    return result;
  }
}

/**
 * Format service type for display
 */
export function formatServiceType(serviceType: ServiceStationType): string {
  const typeMap: Record<ServiceStationType, string> = {
    police: 'Police',
    ambulance: 'Ambulance',
    fire: 'Fire & Rescue',
    women_helpline: 'Women Helpline',
    child_helpline: 'Child Helpline',
    disaster: 'Disaster Management',
  };
  return typeMap[serviceType] || serviceType;
}

/**
 * Get status progression steps
 */
export const DISPATCH_STATUS_FLOW = [
  { status: 'open', label: 'Incident Created', icon: 'AlertCircle' },
  { status: 'assigned', label: 'Station Assigned', icon: 'MapPin' },
  { status: 'en_route', label: 'En Route', icon: 'Truck' },
  { status: 'arrived', label: 'Arrived', icon: 'CheckCircle' },
  { status: 'resolved', label: 'Resolved', icon: 'CheckCircle2' },
] as const;

/**
 * Get current status index for progress tracking
 */
export function getStatusIndex(status: string): number {
  return DISPATCH_STATUS_FLOW.findIndex(s => s.status === status);
}

/**
 * Get next status in flow
 */
export function getNextStatus(currentStatus: string): string | null {
  const currentIndex = getStatusIndex(currentStatus);
  if (currentIndex === -1 || currentIndex >= DISPATCH_STATUS_FLOW.length - 1) {
    return null;
  }
  return DISPATCH_STATUS_FLOW[currentIndex + 1].status;
}
