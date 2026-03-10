/**
 * Service Stations Database
 * Mock data for emergency service stations in Tamil Nadu
 */

export type ServiceStationType = 'police' | 'ambulance' | 'fire' | 'women_helpline' | 'child_helpline' | 'disaster';

export interface ServiceStation {
  id: string;
  name: string;
  serviceType: ServiceStationType;
  latitude: number;
  longitude: number;
  location_name: string;
  phone: string;
  availability_status: 'available' | 'busy' | 'offline';
  units_available: number;
  average_response_time: number; // minutes
}

/**
 * Mock service stations database for Tamil Nadu
 * Real implementation would fetch from database
 */
export const SERVICE_STATIONS: ServiceStation[] = [
  // POLICE STATIONS
  {
    id: 'PS_CHN_01',
    name: 'Anna Nagar Police Station',
    serviceType: 'police',
    latitude: 13.1672,
    longitude: 80.2081,
    location_name: 'Anna Nagar, Chennai',
    phone: '04444282100',
    availability_status: 'available',
    units_available: 5,
    average_response_time: 12,
  },
  {
    id: 'PS_CHN_02',
    name: 'T. Nagar Police Station',
    serviceType: 'police',
    latitude: 13.0288,
    longitude: 80.2489,
    location_name: 'T. Nagar, Chennai',
    phone: '04435221111',
    availability_status: 'available',
    units_available: 4,
    average_response_time: 14,
  },
  {
    id: 'PS_CHN_03',
    name: 'Egmore Police Station',
    serviceType: 'police',
    latitude: 13.0563,
    longitude: 80.2667,
    location_name: 'Egmore, Chennai',
    phone: '04444281234',
    availability_status: 'available',
    units_available: 3,
    average_response_time: 15,
  },

  // AMBULANCE STATIONS
  {
    id: 'AMB_CHN_01',
    name: 'Apollo Ambulance - Nungambakkam',
    serviceType: 'ambulance',
    latitude: 13.0489,
    longitude: 80.2414,
    location_name: 'Nungambakkam, Chennai',
    phone: '04440288888',
    availability_status: 'available',
    units_available: 8,
    average_response_time: 8,
  },
  {
    id: 'AMB_CHN_02',
    name: '108 Emergency Ambulance - Mylapore',
    serviceType: 'ambulance',
    latitude: 13.0336,
    longitude: 80.2719,
    location_name: 'Mylapore, Chennai',
    phone: '108',
    availability_status: 'available',
    units_available: 6,
    average_response_time: 10,
  },
  {
    id: 'AMB_CHN_03',
    name: 'Fortis Ambulance - Velachery',
    serviceType: 'ambulance',
    latitude: 12.9689,
    longitude: 80.2231,
    location_name: 'Velachery, Chennai',
    phone: '04433332222',
    availability_status: 'available',
    units_available: 7,
    average_response_time: 11,
  },

  // FIRE STATIONS
  {
    id: 'FIRE_CHN_01',
    name: 'Chennai Fire Station - Central',
    serviceType: 'fire',
    latitude: 13.0627,
    longitude: 80.2592,
    location_name: 'Central Chennai',
    phone: '101',
    availability_status: 'available',
    units_available: 4,
    average_response_time: 12,
  },
  {
    id: 'FIRE_CHN_02',
    name: 'Fire & Rescue - Koyambedu',
    serviceType: 'fire',
    latitude: 13.0411,
    longitude: 80.2036,
    location_name: 'Koyambedu, Chennai',
    phone: '04435332101',
    availability_status: 'available',
    units_available: 3,
    average_response_time: 14,
  },
  {
    id: 'FIRE_CHN_03',
    name: 'Fire Station - Guindy',
    serviceType: 'fire',
    latitude: 13.0011,
    longitude: 80.2167,
    location_name: 'Guindy, Chennai',
    phone: '04424915555',
    availability_status: 'available',
    units_available: 2,
    average_response_time: 16,
  },

  // WOMEN HELPLINE
  {
    id: 'WHS_CHN_01',
    name: 'Women Helpline - Central Office',
    serviceType: 'women_helpline',
    latitude: 13.0627,
    longitude: 80.2592,
    location_name: 'Central Chennai',
    phone: '181',
    availability_status: 'available',
    units_available: 10,
    average_response_time: 5,
  },

  // CHILD HELPLINE
  {
    id: 'CHS_CHN_01',
    name: 'Child Helpline - Emergency Response',
    serviceType: 'child_helpline',
    latitude: 13.0627,
    longitude: 80.2592,
    location_name: 'Central Chennai',
    phone: '1098',
    availability_status: 'available',
    units_available: 8,
    average_response_time: 5,
  },
];

/**
 * Get all stations by service type
 */
export function getStationsByServiceType(serviceType: ServiceStationType): ServiceStation[] {
  return SERVICE_STATIONS.filter(
    station =>
      station.serviceType === serviceType && station.availability_status !== 'offline'
  ).sort((a, b) => a.average_response_time - b.average_response_time);
}

/**
 * Get nearest station to coordinates
 */
export function getNearestStation(
  incidentLat: number,
  incidentLng: number,
  serviceType: ServiceStationType
): ServiceStation | null {
  const availableStations = getStationsByServiceType(serviceType);

  if (availableStations.length === 0) return null;

  let nearestStation = availableStations[0];
  let minDistance = calculateDistance(
    incidentLat,
    incidentLng,
    nearestStation.latitude,
    nearestStation.longitude
  );

  for (let i = 1; i < availableStations.length; i++) {
    const station = availableStations[i];
    const distance = calculateDistance(
      incidentLat,
      incidentLng,
      station.latitude,
      station.longitude
    );

    if (distance < minDistance) {
      minDistance = distance;
      nearestStation = station;
    }
  }

  return nearestStation;
}

/**
 * Haversine formula to calculate distance between two coordinates
 * Returns distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance;
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculate ETA based on distance and service type
 */
export function calculateETA(
  incidentLat: number,
  incidentLng: number,
  serviceType: ServiceStationType,
  station?: ServiceStation
): number {
  const targetStation = station || getNearestStation(incidentLat, incidentLng, serviceType);

  if (!targetStation) {
    return 0; // No station available
  }

  const distance = calculateDistance(
    incidentLat,
    incidentLng,
    targetStation.latitude,
    targetStation.longitude
  );

  // Average urban response speeds in Tamil Nadu (km/h)
  const averageSpeedMap: Record<ServiceStationType, number> = {
    police: 45, // Police patrol speed
    ambulance: 50, // Ambulance emergency speed
    fire: 40, // Fire truck speed
    women_helpline: 35, // Support vehicle
    child_helpline: 35, // Support vehicle
    disaster: 30, // Rescue vehicle
  };

  const averageSpeed = averageSpeedMap[serviceType] || 40;

  // Time = Distance / Speed
  // Add 2 minutes for dispatch and preparation
  const travelTime = (distance / averageSpeed) * 60; // convert hours to minutes
  const eta = Math.round(travelTime + 2);

  return Math.max(eta, 3); // Minimum 3 minutes
}

/**
 * Format station info for display
 */
export function formatStationInfo(station: ServiceStation): string {
  return `${station.name} (${station.location_name})`;
}
