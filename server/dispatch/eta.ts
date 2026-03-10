const AVERAGE_SPEED_KMH: Record<string, number> = {
  police: 45,
  ambulance: 50,
  fire: 40,
};

export function estimateEtaMinutes(distanceKm: number, serviceType: string): number {
  const speed = AVERAGE_SPEED_KMH[serviceType] || 40;
  const travelMinutes = (distanceKm / speed) * 60;
  const dispatchBuffer = 2;
  const eta = Math.round(travelMinutes + dispatchBuffer);
  return Math.max(eta, 3);
}
