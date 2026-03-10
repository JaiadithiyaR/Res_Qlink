import { haversineDistanceKm } from "./distance";
import type { ServiceStation } from "@shared/schema";

export function findNearestStation(
  incidentLat: number,
  incidentLng: number,
  stations: ServiceStation[]
): { station: ServiceStation; distanceKm: number } | null {
  if (stations.length === 0) return null;

  let nearest = stations[0];
  let nearestDistance = haversineDistanceKm(
    incidentLat,
    incidentLng,
    nearest.latitude,
    nearest.longitude
  );

  for (let i = 1; i < stations.length; i++) {
    const station = stations[i];
    const distance = haversineDistanceKm(
      incidentLat,
      incidentLng,
      station.latitude,
      station.longitude
    );

    if (distance < nearestDistance) {
      nearest = station;
      nearestDistance = distance;
    }
  }

  return { station: nearest, distanceKm: Number(nearestDistance.toFixed(2)) };
}
